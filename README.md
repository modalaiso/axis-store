# AXIS STORE 2.0

Application Expo/React Native pour le catalogue, les commandes, les stocks et la rentabilité.

## Audit de la version actuelle

- Le dépôt historique contenait 4 pages HTML statiques et un fichier administrateur.
- Les pages chargeaient les produits depuis Firebase Realtime Database avec les clés publiques du projet `axis-store-829fb`.
- Le catalogue conservait le panier dans `localStorage` et envoyait les commandes par WhatsApp.
- L’ancien dashboard utilisait une UID Firebase codée en dur et sauvegardait directement les produits.
- Aucun stock, aucune variante robuste, aucun coût d’achat, aucune commande centralisée ou aucun calcul financier n’était enregistré.
- Les données Firebase n’étaient pas lisibles depuis cette machine: la base répondait `Permission denied`.
- Aucun produit réel n’a été supprimé: les anciens fichiers sont conservés dans `legacy/`.
- Le fichier admin contenait des marqueurs de fusion non résolus.

## Choix backend

Firebase reste la source historique à migrer. Supabase est retenu pour la nouvelle application grâce à PostgreSQL, RLS, Auth, Storage et les Edge Functions. Ces fonctions sont mieux adaptées aux stocks, commandes, snapshots financiers et statistiques. Ne pas mélanger Firebase et Supabase après la migration.

Sans configuration Supabase, l’application utilise AsyncStorage localement afin de rester testable. Cela ne remplace pas le backend sécurisé en production.

## Installation

```bash
npm install
cp .env.example .env
npm start
npm run web
npm run android
npm run ios
```

## Supabase

1. Créez un projet Supabase.
2. Configurez `EXPO_PUBLIC_SUPABASE_URL` et `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
3. Appliquez `supabase/migrations/202612100001_axis_store.sql`.
4. Créez le compte propriétaire puis définissez son rôle `admin` dans `profiles`.
5. Ne placez jamais la clé `service_role` dans l’application.

## Migration Firebase

1. Sauvegardez la base Firebase depuis un compte autorisé.
2. Exportez le nœud `products` en JSON.
3. Conservez les anciens fichiers HTML dans `legacy/`.
4. Mappez `name`, `image`, `badge`, `price`, `category` et les champs `supp*`.
5. Transformez les tailles, couleurs et options en variantes.
6. Faites un inventaire physique avant d’importer les stocks.
7. Ne devinez pas les coûts d’achat, d’approvisionnement ou de transport inconnus.

## Build EAS

```bash
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform ios --profile preview
```

## Formules

- Coût de revient = achat + approvisionnement + transport + autres coûts directs.
- Marge brute = prix de vente - coût de revient.
- Taux de marge = marge brute / prix de vente × 100.
- Contribution nette = revenu encaissé - marchandises vendues - emballage - livraison supportée - frais de paiement - réductions - autres coûts directs.
