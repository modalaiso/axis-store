import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useAppStore } from '../stores/app-store';
import { Product } from '../types/store';
import { costOfGoods, formatFCFA, grossMargin, grossMarginRate, recommendedPrice } from '../utils/finance';

export default function AdminScreen() {
  const products = useAppStore((state) => state.products);
  const orders = useAppStore((state) => state.orders);
  const expenses = useAppStore((state) => state.expenses);
  const upsertProduct = useAppStore((state) => state.upsertProduct);
  const addExpense = useAppStore((state) => state.addExpense);
  const updateOrderStatus = useAppStore((state) => state.updateOrderStatus);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<Product['category']>('Habits');
  const [purchase, setPurchase] = useState('');
  const [sourcing, setSourcing] = useState('');
  const [transport, setTransport] = useState('');
  const [other, setOther] = useState('');
  const [sale, setSale] = useState('');
  const [stock, setStock] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDescription, setExpenseDescription] = useState('');

  const purchaseNumber = Number(purchase) || 0;
  const cost = costOfGoods(purchaseNumber, Number(sourcing) || 0, Number(transport) || 0, Number(other) || 0);
  const saleNumber = Number(sale) || 0;
  const margin = grossMargin(saleNumber, cost);
  const marginRate = grossMarginRate(saleNumber, cost);
  const delivered = orders.filter((order) => order.orderStatus === 'delivered');
  const revenue = delivered.reduce((sum, order) => sum + order.total - order.deliveryFee, 0);
  const cogs = delivered.reduce((sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.unitCostSnapshot * item.quantity, 0), 0);
  const expensesTotal = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  const saveProduct = async () => {
    if (!name.trim() || saleNumber <= 0) {
      Alert.alert('Produit incomplet', 'Renseignez au moins le nom et le prix de vente.');
      return;
    }
    const now = new Date().toISOString();
    const product: Product = {
      id: `product_${Date.now()}`,
      name: name.trim(),
      description: '',
      category,
      images: [],
      purchasePrice: purchaseNumber,
      sourcingCost: Number(sourcing) || 0,
      transportCost: Number(transport) || 0,
      otherDirectCost: Number(other) || 0,
      salePrice: saleNumber,
      variants: [{ id: `variant_${Date.now()}`, label: 'Unique', stock: Number(stock) || 0 }],
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    await upsertProduct(product);
    setName('');
    setPurchase('');
    setSourcing('');
    setTransport('');
    setOther('');
    setSale('');
    setStock('');
    Alert.alert('Produit enregistré', product.name);
  };

  const saveExpense = async () => {
    const amount = Number(expenseAmount);
    if (!amount || amount <= 0) return;
    await addExpense({
      id: `expense_${Date.now()}`,
      type: 'other',
      amount,
      description: expenseDescription.trim() || 'Dépense',
      createdAt: new Date().toISOString(),
    });
    setExpenseAmount('');
    setExpenseDescription('');
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ paddingBottom: 40 }}>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>← Retour</Text></Pressable>
      <Text style={styles.title}>Administration</Text>
      <View style={styles.kpis}>
        <View style={styles.kpi}><Text style={styles.kpiLabel}>CA livré</Text><Text style={styles.kpiValue}>{formatFCFA(revenue)}</Text></View>
        <View style={styles.kpi}><Text style={styles.kpiLabel}>Marge brute</Text><Text style={styles.kpiValue}>{formatFCFA(revenue - cogs)}</Text></View>
        <View style={styles.kpi}><Text style={styles.kpiLabel}>Dépenses</Text><Text style={styles.kpiValue}>{formatFCFA(expensesTotal)}</Text></View>
        <View style={styles.kpi}><Text style={styles.kpiLabel}>Commandes livrées</Text><Text style={styles.kpiValue}>{delivered.length}</Text></View>
      </View>

      <Text style={styles.sectionTitle}>Ajouter un produit</Text>
      <View style={styles.form}>
        <TextInput value={name} onChangeText={setName} placeholder="Nom du produit" style={styles.input} />
        <View style={styles.categoryRow}>
          {(['Habits', 'Chaussures', 'Lunettes', 'Sacs', 'Montres'] as Product['category'][]).map((item) => (
            <Pressable key={item} style={[styles.category, category === item && styles.categoryActive]} onPress={() => setCategory(item)}>
              <Text style={[styles.categoryText, category === item && styles.categoryTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.inputRow}>
          <TextInput value={purchase} onChangeText={setPurchase} placeholder="Prix achat" keyboardType="numeric" style={[styles.input, styles.half]} />
          <TextInput value={sourcing} onChangeText={setSourcing} placeholder="Approvisionnement" keyboardType="numeric" style={[styles.input, styles.half]} />
        </View>
        <View style={styles.inputRow}>
          <TextInput value={transport} onChangeText={setTransport} placeholder="Transport" keyboardType="numeric" style={[styles.input, styles.half]} />
          <TextInput value={other} onChangeText={setOther} placeholder="Autres coûts" keyboardType="numeric" style={[styles.input, styles.half]} />
        </View>
        <View style={styles.inputRow}>
          <TextInput value={sale} onChangeText={setSale} placeholder="Prix vente" keyboardType="numeric" style={[styles.input, styles.half]} />
          <TextInput value={stock} onChangeText={setStock} placeholder="Stock" keyboardType="numeric" style={[styles.input, styles.half]} />
        </View>
        <View style={styles.financePreview}>
          <Text style={styles.previewText}>Coût de revient : {formatFCFA(cost)}</Text>
          <Text style={styles.previewText}>Marge brute : {formatFCFA(margin)}</Text>
          <Text style={styles.previewText}>Taux : {marginRate.toFixed(1)}%</Text>
          <Text style={styles.previewText}>Prix à 40% : {formatFCFA(recommendedPrice(cost, 40))}</Text>
        </View>
        <Pressable style={styles.button} onPress={saveProduct}><Text style={styles.buttonText}>Enregistrer le produit</Text></Pressable>
      </View>

      <Text style={styles.sectionTitle}>Produits</Text>
      {products.map((product) => (
        <View key={product.id} style={styles.listItem}>
          <Text style={styles.listName}>{product.name}</Text>
          <Text style={styles.listMeta}>{product.category} · {formatFCFA(product.salePrice)} · stock {product.variants.reduce((sum, variant) => sum + variant.stock, 0)}</Text>
        </View>
      ))}

      <Text style={styles.sectionTitle}>Commandes</Text>
      {orders.map((order) => (
        <View key={order.id} style={styles.listItem}>
          <Text style={styles.listName}>{order.reference}</Text>
          <Text style={styles.listMeta}>{order.customerName} · {formatFCFA(order.total)}</Text>
          <View style={styles.statusRow}>
            {(['confirmed', 'preparing', 'shipped', 'delivered', 'cancelled', 'refunded'] as const).map((status) => (
              <Pressable
                key={status}
                style={styles.statusButton}
                onPress={() => updateOrderStatus(order.id, status).catch((error: unknown) =>
                  Alert.alert('Statut non modifié', error instanceof Error ? error.message : 'Une erreur est survenue.'),
                )}
              >
                <Text style={styles.statusText}>{status}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}

      <Text style={styles.sectionTitle}>Dépense directe</Text>
      <View style={styles.form}>
        <TextInput value={expenseAmount} onChangeText={setExpenseAmount} placeholder="Montant" keyboardType="numeric" style={styles.input} />
        <TextInput value={expenseDescription} onChangeText={setExpenseDescription} placeholder="Description" style={styles.input} />
        <Pressable style={styles.button} onPress={saveExpense}><Text style={styles.buttonText}>Ajouter la dépense</Text></Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F5F4F0', padding: 16 },
  back: { color: '#101010', fontWeight: '700', marginBottom: 12 },
  title: { fontSize: 30, fontWeight: '900', color: '#101010', marginBottom: 16 },
  kpis: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kpi: { width: '48.5%', backgroundColor: '#101010', padding: 14, minHeight: 88 },
  kpiLabel: { color: '#858585', fontSize: 12 },
  kpiValue: { color: '#FFFFFF', fontSize: 18, fontWeight: '900', marginTop: 8 },
  sectionTitle: { color: '#101010', fontSize: 20, fontWeight: '900', marginTop: 24, marginBottom: 10 },
  form: { gap: 8 },
  input: { height: 48, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DAD8D2', paddingHorizontal: 12 },
  inputRow: { flexDirection: 'row', gap: 8 },
  half: { flex: 1 },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  category: { borderWidth: 1, borderColor: '#DAD8D2', paddingHorizontal: 8, height: 34, justifyContent: 'center' },
  categoryActive: { backgroundColor: '#101010', borderColor: '#101010' },
  categoryText: { color: '#101010', fontSize: 12 },
  categoryTextActive: { color: '#FFFFFF' },
  financePreview: { backgroundColor: '#E7E6E1', padding: 12, gap: 4 },
  previewText: { color: '#101010', fontWeight: '700' },
  button: { height: 52, backgroundColor: '#101010', alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#FFFFFF', fontWeight: '900' },
  listItem: { backgroundColor: '#FFFFFF', padding: 12, marginBottom: 8 },
  listName: { color: '#101010', fontWeight: '900' },
  listMeta: { color: '#858585', marginTop: 4 },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  statusButton: { borderWidth: 1, borderColor: '#DAD8D2', paddingHorizontal: 8, paddingVertical: 6 },
  statusText: { color: '#101010', fontSize: 11 },
});
