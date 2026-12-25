import type { Produit, Tri, LignePanier } from "./types";

const formateur = new Intl.NumberFormat("fr-SN", {
  style: "currency",
  currency: "XOF",
});

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}

export function estTri(valeur: string): valeur is Tri {
  return (
    valeur === "aucun" ||
    valeur === "prix-croissant" ||
    valeur === "prix-decroissant" ||
    valeur === "nom"
  );
}

export function trierProduits(produits: Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "aucun":
      return [...produits];
    case "prix-croissant":
      return [...produits].sort((a, b) => a.prix - b.prix);
    case "prix-decroissant":
      return [...produits].sort((a, b) => b.prix - a.prix);
    case "nom":
      return [...produits].sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  }
}

export function panierVersTexte(panier: LignePanier[]): string {
  const donneesMinimalistes = panier.map((ligne) => ({
    id: ligne.produit.id,
    quantite: ligne.quantite,
  }));
  return JSON.stringify(donneesMinimalistes);
}

export function texteVersPanier(
  texte: string | null,
  catalogue: Produit[]
): LignePanier[] {
  if (!texte) {
    return [];
  }

  let donnees: unknown;
  try {
    donnees = JSON.parse(texte);
  } catch {
    return [];
  }

  if (!Array.isArray(donnees)) {
    return [];
  }

  const panierRestaure: LignePanier[] = [];

  for (const element of donnees) {
    if (
      typeof element !== "object" ||
      element === null ||
      !("id" in element) ||
      !("quantite" in element)
    ) {
      continue;
    }

    const { id, quantite } = element;

    if (
      typeof id !== "number" ||
      typeof quantite !== "number" ||
      !Number.isInteger(quantite) ||
      quantite <= 0
    ) {
      continue;
    }

    const produit = catalogue.find((p) => p.id === id);
    if (!produit || produit.stock <= 0) {
      continue;
    }

    const quantiteValide = Math.min(quantite, produit.stock);
    panierRestaure.push({ produit, quantite: quantiteValide });
  }

  return panierRestaure;
}
