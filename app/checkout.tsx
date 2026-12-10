import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useAppStore } from '../stores/app-store';
import { Order } from '../types/store';
import { formatFCFA } from '../utils/finance';

export default function CheckoutScreen() {
  const cart = useAppStore((state) => state.cart);
  const addOrder = useAppStore((state) => state.addOrder);
  const products = useAppStore((state) => state.products);
  const persistCart = useAppStore((state) => state.persistCart);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [commune, setCommune] = useState('');
  const [city, setCity] = useState('');
  const [instructions, setInstructions] = useState('');
  const [payment, setPayment] = useState<'cash' | 'mobile_money'>('cash');
  const [submitting, setSubmitting] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = 0;
  const total = subtotal + deliveryFee;

  const submit = async () => {
    if (!name.trim() || !phone.trim() || !address.trim() || !commune.trim() || !city.trim()) {
      Alert.alert('Informations manquantes', 'Complétez vos coordonnées de livraison.');
      return;
    }
    if (cart.length === 0) {
      Alert.alert('Panier vide', 'Ajoutez un produit avant de commander.');
      return;
    }
    setSubmitting(true);
    try {
      const freshItems = cart.map((item) => {
        const product = products.find((candidate) => candidate.id === item.productId && candidate.active);
        const variant = product?.variants.find((candidate) => candidate.id === item.variantId);
        if (!product || !variant || variant.stock < item.quantity) {
          throw new Error(`Le stock de « ${item.name} » a changé. Modifiez le panier.`);
        }
        return {
          productId: product.id,
          variantId: variant.id,
          name: product.name,
          variantLabel: [variant.size, variant.color].filter(Boolean).join(' / ') || variant.label,
          quantity: item.quantity,
          unitPriceSnapshot: product.salePrice,
          unitCostSnapshot: product.purchasePrice + product.sourcingCost + product.transportCost + product.otherDirectCost,
        };
      });
      const currentSubtotal = freshItems.reduce((sum, item) => sum + item.unitPriceSnapshot * item.quantity, 0);
      const id = `order_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const createdAt = new Date().toISOString();
      const order: Order = {
        id,
        reference: `AX-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`,
        customerName: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        commune: commune.trim(),
        city: city.trim(),
        instructions: instructions.trim(),
        items: freshItems,
        subtotal: currentSubtotal,
        deliveryFee,
        deliveryCostSupported: 0,
        discount: 0,
        paymentFee: 0,
        total: currentSubtotal + deliveryFee,
        paymentMethod: payment,
        paymentStatus: 'pending',
        orderStatus: 'new',
        stockReserved: true,
        createdAt,
        statusHistory: [{ status: 'new', at: createdAt }],
      };
      await addOrder(order);
      await persistCart([]);
      Alert.alert('Commande enregistrée', `Référence ${order.reference}`, [
        { text: 'Voir mes commandes', onPress: () => router.replace('/orders') },
      ]);
    } catch (error) {
      Alert.alert('Commande non enregistrée', error instanceof Error ? error.message : 'Une erreur est survenue.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ paddingBottom: 32 }}>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>← Retour</Text></Pressable>
      <Text style={styles.title}>Finaliser la commande</Text>
      <View style={styles.form}>
        <TextInput value={name} onChangeText={setName} placeholder="Nom et prénom" style={styles.input} />
        <TextInput value={phone} onChangeText={setPhone} placeholder="Téléphone" keyboardType="phone-pad" style={styles.input} />
        <TextInput value={address} onChangeText={setAddress} placeholder="Adresse de livraison" style={styles.input} />
        <TextInput value={commune} onChangeText={setCommune} placeholder="Commune" style={styles.input} />
        <TextInput value={city} onChangeText={setCity} placeholder="Ville" style={styles.input} />
        <TextInput value={instructions} onChangeText={setInstructions} placeholder="Instructions de livraison" multiline style={[styles.input, styles.textarea]} />
      </View>
      <Text style={styles.sectionTitle}>Paiement</Text>
      <View style={styles.paymentRow}>
        <Pressable style={[styles.payment, payment === 'cash' && styles.paymentActive]} onPress={() => setPayment('cash')}>
          <Text style={[styles.paymentText, payment === 'cash' && styles.paymentTextActive]}>Espèces</Text>
        </Pressable>
        <Pressable style={[styles.payment, payment === 'mobile_money' && styles.paymentActive]} onPress={() => setPayment('mobile_money')}>
          <Text style={[styles.paymentText, payment === 'mobile_money' && styles.paymentTextActive]}>Mobile Money</Text>
        </Pressable>
      </View>
      {payment === 'mobile_money' && (
        <Text style={styles.notice}>Le paiement reste en attente de vérification jusqu’à confirmation du propriétaire.</Text>
      )}
      <View style={styles.summary}>
        <View style={styles.totalRow}><Text style={styles.label}>Sous-total</Text><Text>{formatFCFA(subtotal)}</Text></View>
        <View style={styles.totalRow}><Text style={styles.label}>Livraison</Text><Text>À confirmer</Text></View>
        <View style={styles.totalRow}><Text style={styles.totalLabel}>Total</Text><Text style={styles.total}>{formatFCFA(total)}</Text></View>
      </View>
      <Pressable style={[styles.submit, submitting && styles.submitDisabled]} disabled={submitting} onPress={submit}>
        <Text style={styles.submitText}>{submitting ? 'Enregistrement...' : 'Confirmer la commande'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F5F4F0', padding: 16 },
  back: { color: '#101010', fontWeight: '700', marginBottom: 12 },
  title: { fontSize: 28, fontWeight: '900', color: '#101010', marginBottom: 16 },
  form: { gap: 8 },
  input: { height: 48, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DAD8D2', paddingHorizontal: 12 },
  textarea: { height: 84, paddingTop: 12 },
  sectionTitle: { color: '#101010', fontSize: 18, fontWeight: '900', marginTop: 20, marginBottom: 8 },
  paymentRow: { flexDirection: 'row', gap: 8 },
  payment: { flex: 1, height: 48, borderWidth: 1, borderColor: '#DAD8D2', alignItems: 'center', justifyContent: 'center' },
  paymentActive: { backgroundColor: '#101010', borderColor: '#101010' },
  paymentText: { color: '#101010', fontWeight: '800' },
  paymentTextActive: { color: '#FFFFFF' },
  notice: { color: '#858585', lineHeight: 18, marginTop: 8 },
  summary: { backgroundColor: '#FFFFFF', padding: 16, marginTop: 16 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  label: { color: '#858585' },
  totalLabel: { color: '#101010', fontWeight: '900' },
  total: { color: '#101010', fontSize: 18, fontWeight: '900' },
  submit: { height: 52, backgroundColor: '#101010', alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  submitDisabled: { opacity: 0.6 },
  submitText: { color: '#FFFFFF', fontWeight: '900' },
});
