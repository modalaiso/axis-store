import { Image } from 'expo-image';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '../../stores/app-store';
import { formatFCFA } from '../../utils/finance';

export default function HomeScreen() {
  const products = useAppStore((state) => state.products).filter((product) => product.active);

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.logo}>AXIS STORE</Text>
        <Pressable onPress={() => router.push('/(shop)/catalogue')}>
          <Text style={styles.link}>Catalogue</Text>
        </Pressable>
      </View>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Nouvelle saison</Text>
        <Text style={styles.title}>Trouver son axe.</Text>
        <Text style={styles.subtitle}>Mode, accessoires et essentiels sélectionnés avec soin.</Text>
        <Pressable style={styles.primary} onPress={() => router.push('/(shop)/catalogue')}>
          <Text style={styles.primaryText}>Découvrir</Text>
        </Pressable>
      </View>
      <View style={styles.sectionTitleRow}>
        <Text style={styles.sectionTitle}>Sélection</Text>
        <Text style={styles.count}>{products.length} produit{products.length > 1 ? 's' : ''}</Text>
      </View>
      {products.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Votre catalogue est prêt</Text>
          <Text style={styles.emptyText}>Ajoutez votre premier produit depuis l’espace propriétaire.</Text>
          <Pressable onPress={() => router.push('/admin')}>
            <Text style={styles.adminLink}>Ouvrir l’administration</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={products}
          numColumns={2}
          keyExtractor={(item) => item.id}
          columnWrapperStyle={{ gap: 12 }}
          contentContainerStyle={{ gap: 12, paddingBottom: 32 }}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => router.push({ pathname: '/product/[id]', params: { id: item.id } })}>
              {item.images[0] ? (
                <Image source={{ uri: item.images[0] }} style={styles.image} contentFit="cover" />
              ) : (
                <View style={[styles.image, styles.imagePlaceholder]} />
              )}
              <Text style={styles.category}>{item.category}</Text>
              <Text numberOfLines={2} style={styles.productName}>{item.name}</Text>
              <Text style={styles.price}>{formatFCFA(item.salePrice)}</Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F5F4F0', paddingHorizontal: 16 },
  header: { height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  logo: { color: '#101010', fontSize: 18, fontWeight: '900', letterSpacing: 1 },
  link: { color: '#101010', fontWeight: '700' },
  hero: { backgroundColor: '#101010', minHeight: 260, justifyContent: 'center', padding: 24, marginBottom: 24 },
  kicker: { color: '#B7E36B', fontWeight: '800', textTransform: 'uppercase', marginBottom: 12 },
  title: { color: '#F5F4F0', fontSize: 42, lineHeight: 46, fontWeight: '900', maxWidth: 280 },
  subtitle: { color: '#BDBDB8', marginTop: 12, lineHeight: 22, maxWidth: 300 },
  primary: { backgroundColor: '#B7E36B', alignSelf: 'flex-start', paddingHorizontal: 18, paddingVertical: 12, marginTop: 20 },
  primaryText: { color: '#101010', fontWeight: '800' },
  sectionTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 },
  sectionTitle: { color: '#101010', fontSize: 24, fontWeight: '900' },
  count: { color: '#858585' },
  card: { flex: 1, maxWidth: '48.5%', backgroundColor: '#FFFFFF', paddingBottom: 12 },
  image: { width: '100%', height: 180, backgroundColor: '#E7E6E1' },
  imagePlaceholder: { backgroundColor: '#E7E6E1' },
  category: { color: '#858585', fontSize: 11, textTransform: 'uppercase', marginHorizontal: 10, marginTop: 10 },
  productName: { color: '#101010', fontWeight: '700', marginHorizontal: 10, marginTop: 4, minHeight: 38 },
  price: { color: '#101010', fontWeight: '900', marginHorizontal: 10, marginTop: 6 },
  empty: { borderWidth: 1, borderColor: '#DAD8D2', padding: 24 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: '#101010' },
  emptyText: { color: '#858585', marginTop: 8, lineHeight: 20 },
  adminLink: { color: '#101010', fontWeight: '800', marginTop: 16, textDecorationLine: 'underline' },
});
