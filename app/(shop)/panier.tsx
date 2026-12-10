import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '../../stores/app-store';
import { formatFCFA } from '../../utils/finance';

export default function CartScreen() {
  const cart = useAppStore((state) => state.cart);
  const products = useAppStore((state) => state.products);
  const persistCart = useAppStore((state) => state.persistCart);
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const changeQuantity = (index: number, delta: number) => {
    const item = cart[index];
    if (delta > 0) {
      const variant = products.find((product) => product.id === item.productId)?.variants.find((candidate) => candidate.id === item.variantId);
      if (!variant || item.quantity >= variant.stock) {
        Alert.alert('Stock limité', 'La quantité disponible est déjà dans votre panier.');
        return;
      }
    }
    const next = cart.map((item, itemIndex) =>
      itemIndex === index ? { ...item, quantity: item.quantity + delta } : item,
    ).filter((item) => item.quantity > 0);
    persistCart(next);
  };

  return (
    <View style={styles.page}>
      <Text style={styles.title}>Panier</Text>
      {cart.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Votre panier est vide.</Text>
          <Pressable onPress={() => router.push('/(shop)/catalogue')}><Text style={styles.link}>Voir le catalogue</Text></Pressable>
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={{ gap: 8 }}>
            {cart.map((item, index) => (
              <View key={`${item.productId}-${item.variantId}`} style={styles.item}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.variant}>{item.variantLabel}</Text>
                  <Text style={styles.itemPrice}>{formatFCFA(item.unitPrice * item.quantity)}</Text>
                </View>
                <View style={styles.qty}>
                  <Pressable onPress={() => changeQuantity(index, -1)} style={styles.qtyButton}><Text>-</Text></Pressable>
                  <Text style={styles.qtyText}>{item.quantity}</Text>
                  <Pressable onPress={() => changeQuantity(index, 1)} style={styles.qtyButton}><Text>+</Text></Pressable>
                </View>
              </View>
            ))}
          </ScrollView>
          <View style={styles.footer}>
            <View style={styles.totalRow}><Text style={styles.totalLabel}>Sous-total</Text><Text style={styles.total}>{formatFCFA(subtotal)}</Text></View>
            <Pressable style={styles.checkout} onPress={() => router.push('/checkout')}>
              <Text style={styles.checkoutText}>Commander</Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F5F4F0', padding: 16 },
  title: { fontSize: 30, fontWeight: '900', color: '#101010', marginBottom: 16 },
  empty: { borderWidth: 1, borderColor: '#DAD8D2', padding: 24 },
  emptyText: { color: '#858585' },
  link: { color: '#101010', fontWeight: '800', marginTop: 12, textDecorationLine: 'underline' },
  item: { backgroundColor: '#FFFFFF', padding: 14, flexDirection: 'row', alignItems: 'center' },
  itemName: { color: '#101010', fontWeight: '800' },
  variant: { color: '#858585', marginTop: 4 },
  itemPrice: { color: '#101010', fontWeight: '800', marginTop: 8 },
  qty: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qtyButton: { width: 34, height: 34, borderWidth: 1, borderColor: '#DAD8D2', alignItems: 'center', justifyContent: 'center' },
  qtyText: { minWidth: 20, textAlign: 'center', fontWeight: '800' },
  footer: { marginTop: 12, backgroundColor: '#FFFFFF', padding: 16 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  totalLabel: { color: '#858585' },
  total: { color: '#101010', fontSize: 18, fontWeight: '900' },
  checkout: { backgroundColor: '#101010', height: 52, alignItems: 'center', justifyContent: 'center' },
  checkoutText: { color: '#FFFFFF', fontWeight: '900' },
});
