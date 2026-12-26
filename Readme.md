# Mini-boutique TypeScript

Application web de e-commerce permettant de parcourir un catalogue de produits, de filtrer par catégorie ou recherche textuelle et de gérer un panier d'achat interactif.

## Installation et lancement

 Installer les dépendances :
   ```bash
   npm install
   ```

 Lancer le serveur de développement :
   ```bash
   npm run dev
   ```

## Partie 2 : Fonctionnalités avancées

Cette deuxième partie enrichit la mini-boutique avec une gestion complète du panier et du catalogue, tout en préparant la logique métier pure (`Panier.ts` et `Outils.ts`) pour une future migration vers React :

- **Gestion de l'état vide et réinitialisation** : affichage dynamique d'un message lorsque le panier est vide et bouton « Vider le panier » avec demande de confirmation.
- **Contrôle des stocks en temps réel** : impossible d'ajouter plus d'exemplaires que le stock disponible ; mise à jour dynamique du stock restant et désactivation automatique des boutons lorsque le stock est atteint ou épuisé.
- **Modification des quantités dans le panier** : boutons `-` et `+` sur chaque ligne du panier pour ajuster les quantités (suppression automatique de la ligne si la quantité tombe à `0`).
- **Tri du catalogue** : tri des produits par ordre du catalogue, prix croissant, prix décroissant ou ordre alphabétique (A à Z), cumulable avec la recherche et le filtre par catégorie.
- **Code promo et calcul des frais de livraison** :
  - Application d'une remise de **10 %** avec le code promo **`TERANGA10`** (insensible à la casse et aux espaces).
  - Calcul automatique du sous-total, de la remise, des frais de livraison (**2 000 F CFA**, ou **Offerte** dès **30 000 F CFA** d'achat après remise) et du total final.
- **Persistance locale sécurisée (`localStorage`)** : sauvegarde automatique des identifiants et quantités du panier sous la clé `boutique-panier`, avec validation stricte des données au chargement.

### Tester le code promo
Saisissez le code **`TERANGA10`** dans le champ « Code promo » du panier puis cliquez sur **Appliquer** pour bénéficier de 10 % de réduction.
