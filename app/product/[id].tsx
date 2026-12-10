import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '../../stores/app-store';
import { formatFCFA } from '../../utils/finance';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = useAppStore((state) => state.products.find((item) => item.id === id));
  const cart = useAppStore((state) => state.cart);
  const persistCart = useAppStore((state) => state.persistCart);
  const [variantId, setVariantId] = useState(product?.variants[0]?.id);

  if (!product) {
    return <View style={styles.page}><Text style={styles.title}>Produit introuvable</Text></View>;
  }

  const variant = product.variants.find((item) => item.id === variantId) || product.variants[0];

  const addToCart = () => {
    if (!variant || variant.stock < 1) return;
    const existing = cart.find((item) => item.productId === product.id && item.variantId === variant.id);
    if (existing && existing.quantity >= variant.stock) {
      Alert.alert('Stock limité', 'La quantité disponible est déjà dans votre panier.');
      return;
    }
    const cost = product.purchasePrice + product.sourcingCost + product.transportCost + product.otherDirectCost;
    const next = existing
      ? cart.map((item) => item === existing ? { ...item, quantity: item.quantity + 1 } : item)
      : [...cart, {
          productId: product.id,
          variantId: variant.id,
          name: product.name,
          variantLabel: [variant.size, variant.color].filter(Boolean).join(' / ') || variant.label,
          unitPrice: product.salePrice,
          unitCost: cost,
          quantity: 1,
        }];
    persistCart(next);
  };

  return (
    <ScrollView style={styles.page}>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>← Retour</Text></Pressable>
      <View style={styles.image} />
      <Text style={styles.category}>{product.category}</Text>
      <Text style={styles.title}>{product.name}</Text>
      <Text style={styles.price}>{formatFCFA(product.salePrice)}</Text>
      {product.compareAtPrice ? <Text style={styles.compare}>Au lieu de {formatFCFA(product.compareAtPrice)}</Text> : null}
      <Text style={styles.description}>{product.description}</Text>
      {product.variants.length > 0 && (
        <View style={styles.variantSection}>
          <Text style={styles.variantTitle}>Choisir une variante</Text>
          <View style={styles.variantRow}>
            {product.variants.map((item) => (
              <Pressable
                key={item.id}
                style={[styles.variant, variantId === item.id && styles.variantActive]}
                onPress={() => setVariantId(item.id)}
              >
                <Text style={[styles.variantText, variantId === item.id && styles.variantTextActive]}>
                  {item.label} · {item.stock} dispo
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}
      <Pressable
        style={[styles.add, (!variant || variant.stock < 1) && styles.addDisabled]}
        disabled={!variant || variant.stock < 1}
        onPress={addToCart}
      >
        <Text style={styles.addText}>{variant && variant.stock > 0 ? 'Ajouter au panier' : 'Épuisé'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F5F4F0', padding: 16 },
  back: { color: '#101010', fontWeight: '700', marginBottom: 12 },
  image: { height: 360, backgroundColor: '#E7E6E1', marginBottom: 16 },
  category: { color: '#858585', textTransform: 'uppercase', fontSize: 12, fontWeight: '700' },
  title: { color: '#101010', fontSize: 30, fontWeight: '900', marginTop: 6 },
  price: { color: '#101010', fontSize: 24, fontWeight: '900', marginTop: 10 },
  compare: { color: '#858585', textDecorationLine: 'line-through', marginTop: 4 },
  description: { color: '#4C4C4C', lineHeight: 22, marginTop: 16 },
  variantSection: { marginTop: 20 },
  variantTitle: { color: '#101010', fontWeight: '800', marginBottom: 8 },
  variantRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  variant: { borderWidth: 1, borderColor: '#DAD8D2', paddingHorizontal: 12, paddingVertical: 10 },
  variantActive: { backgroundColor: '#101010', borderColor: '#101010' },
  variantText: { color: '#101010' },
  variantTextActive: { color: '#FFFFFF' },
  add: { height: 52, backgroundColor: '#101010', alignItems: 'center', justifyContent: 'center', marginTop: 24, marginBottom: 32 },
  addDisabled: { backgroundColor: '#858585' },
  addText: { color: '#FFFFFF', fontWeight: '900' },
});
