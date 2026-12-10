import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useAppStore } from '../../stores/app-store';
import { formatFCFA } from '../../utils/finance';

export default function CatalogueScreen() {
  const products = useAppStore((state) => state.products);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Tous');

  const filtered = useMemo(() => {
    return products.filter((product) =>
      product.active &&
      (category === 'Tous' || product.category === category) &&
      `${product.name} ${product.description}`.toLowerCase().includes(query.toLowerCase()),
    );
  }, [products, query, category]);

  return (
    <View style={styles.page}>
      <Text style={styles.title}>Catalogue</Text>
      <TextInput value={query} onChangeText={setQuery} placeholder="Rechercher" style={styles.search} />
      <FlatList
        horizontal
        data={['Tous', 'Habits', 'Chaussures', 'Lunettes', 'Sacs', 'Montres']}
        keyExtractor={(item) => item}
        style={styles.filters}
        renderItem={({ item }) => (
          <Pressable style={[styles.filter, category === item && styles.filterActive]} onPress={() => setCategory(item)}>
            <Text style={[styles.filterText, category === item && styles.filterTextActive]}>{item}</Text>
          </Pressable>
        )}
      />
      {filtered.length === 0 ? (
        <View style={styles.empty}><Text style={styles.emptyText}>Aucun produit disponible.</Text></View>
      ) : (
        <FlatList
          data={filtered}
          numColumns={2}
          columnWrapperStyle={{ gap: 12 }}
          contentContainerStyle={{ gap: 12, paddingBottom: 32 }}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable
              style={styles.card}
              onPress={() => router.push({ pathname: '/product/[id]', params: { id: item.id } })}
            >
              <View style={styles.imagePlaceholder} />
              <Text style={styles.category}>{item.category}</Text>
              <Text numberOfLines={2} style={styles.name}>{item.name}</Text>
              <Text style={styles.price}>{formatFCFA(item.salePrice)}</Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F5F4F0', paddingHorizontal: 16, paddingTop: 16 },
  title: { fontSize: 30, fontWeight: '900', color: '#101010', marginBottom: 12 },
  search: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DAD8D2', paddingHorizontal: 14, height: 48 },
  filters: { maxHeight: 56, marginVertical: 10 },
  filter: { borderWidth: 1, borderColor: '#DAD8D2', paddingHorizontal: 14, height: 38, justifyContent: 'center', marginRight: 8 },
  filterActive: { backgroundColor: '#101010', borderColor: '#101010' },
  filterText: { color: '#101010', fontWeight: '700' },
  filterTextActive: { color: '#FFFFFF' },
  card: { flex: 1, maxWidth: '48.5%', backgroundColor: '#FFFFFF', paddingBottom: 12 },
  imagePlaceholder: { height: 180, backgroundColor: '#E7E6E1' },
  category: { color: '#858585', fontSize: 11, textTransform: 'uppercase', marginHorizontal: 10, marginTop: 10 },
  name: { color: '#101010', fontWeight: '700', marginHorizontal: 10, marginTop: 4, minHeight: 38 },
  price: { color: '#101010', fontWeight: '900', marginHorizontal: 10, marginTop: 6 },
  empty: { borderWidth: 1, borderColor: '#DAD8D2', padding: 24 },
  emptyText: { color: '#858585' },
});
