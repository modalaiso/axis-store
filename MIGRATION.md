# Migration des données et sauvegarde

Avant toute importation:

1. Exportez `products`, `orders` et toute table connue depuis Firebase.
2. Conservez une copie horodatée hors du dépôt.
3. Conservez les anciennes pages dans `legacy/`.
4. Utilisez uniquement les accès autorisés.

## Correspondance des champs

| Firebase | Supabase |
|---|---|
| `name` | `products.name` |
| `category` | `products.category` |
| `image` | `products.images[]` |
| `price` | `products.sale_price` |
| `sizes` | `variants.size` |
| `qualityType`, `suppCoton`, `suppNylon` | variantes ou coûts documentés |
| `suppSemelle`, `suppPolarise`, `suppCuir`, `suppAcier` | options de variante |

Les stocks réels n’étaient pas enregistrés dans l’ancien catalogue. Ils doivent être comptés physiquement puis intégrés avec des mouvements d’entrée datés.
