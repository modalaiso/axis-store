import { Tabs } from 'expo-router';

export default function ShopLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#101010',
        tabBarInactiveTintColor: '#858585',
        tabBarStyle: { borderTopColor: '#E6E4DE', backgroundColor: '#F5F4F0' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Boutique' }} />
      <Tabs.Screen name="catalogue" options={{ title: 'Catalogue' }} />
      <Tabs.Screen name="panier" options={{ title: 'Panier' }} />
    </Tabs>
  );
}
