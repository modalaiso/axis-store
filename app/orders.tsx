import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAppStore } from '../stores/app-store';
import { formatFCFA } from '../utils/finance';

const labels: Record<string, string> = {
  new: 'Nouvelle',
  pending_confirmation: 'En attente',
  confirmed: 'Confirmée',
  preparing: 'En préparation',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée',
  returned: 'Retournée',
  refunded: 'Remboursée',
};

export default function OrdersScreen() {
  const orders = useAppStore((state) => state.orders);

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ paddingBottom: 32 }}>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>← Retour</Text></Pressable>
      <Text style={styles.title}>Mes commandes</Text>
      {orders.length === 0 ? (
        <View style={styles.empty}><Text style={styles.emptyText}>Aucune commande enregistrée.</Text></View>
      ) : orders.map((order) => (
        <View key={order.id} style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.reference}>{order.reference}</Text>
            <Text style={styles.status}>{labels[order.orderStatus]}</Text>
          </View>
          <Text style={styles.customer}>{order.customerName} · {order.phone}</Text>
          <Text style={styles.total}>{formatFCFA(order.total)}</Text>
          <Text style={styles.date}>{new Date(order.createdAt).toLocaleString('fr-FR')}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F5F4F0', padding: 16 },
  back: { color: '#101010', fontWeight: '700', marginBottom: 12 },
  title: { fontSize: 30, fontWeight: '900', color: '#101010', marginBottom: 16 },
  empty: { borderWidth: 1, borderColor: '#DAD8D2', padding: 24 },
  emptyText: { color: '#858585' },
  card: { backgroundColor: '#FFFFFF', padding: 14, marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  reference: { color: '#101010', fontWeight: '900' },
  status: { color: '#101010', backgroundColor: '#B7E36B', paddingHorizontal: 8, paddingVertical: 4, overflow: 'hidden' },
  customer: { color: '#858585', marginTop: 8 },
  total: { color: '#101010', fontSize: 18, fontWeight: '900', marginTop: 10 },
  date: { color: '#858585', marginTop: 4, fontSize: 12 },
});
