import "./style.css";
import {
  formatPrix,
  estTri,
  trierProduits,
  panierVersTexte,
  texteVersPanier,
} from "./Outils";
import { catalogue } from "./catalogue";
import type { Produit, LignePanier, Tri } from "./types";
import {
  ajouterAuPanier,
  retirerDuPanier,
  nombreArticles,
  quantiteDans,
  changerQuantite,
  codeValide,
  resumeCommande,
  CODE_PROMO,
} from "./Panier";

const CLE_STORAGE = "boutique-panier";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneSousTotal = trouver<HTMLElement>("#sous-total");
const zoneRemise = trouver<HTMLElement>("#remise");
const zoneLivraison = trouver<HTMLElement>("#livraison");
const zoneTotal = trouver<HTMLElement>("#total");
const Compteur = trouver<HTMLSpanElement>("#Compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const choixTri = trouver<HTMLSelectElement>("#tri");
const panierVide = trouver<HTMLParagraphElement>("#panier-vide");
const btnVider = trouver<HTMLButtonElement>("#vider-panier");
const formPromo = trouver<HTMLFormElement>("#form-promo");
const inputPromo = trouver<HTMLInputElement>("#code-promo");
const messagePromo = trouver<HTMLParagraphElement>("#message-promo");

let panier: LignePanier[] = texteVersPanier(
  localStorage.getItem(CLE_STORAGE),
  catalogue
);
let triActuel: Tri = "aucun";
let codeActuel = "";

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const infoStock = document.createElement("p");
  infoStock.className = "stock";

  const bouton = document.createElement("button");
  bouton.type = "button";

  const qteDansPanier = quantiteDans(panier, produit.id);
  const reste = produit.stock - qteDansPanier;

  if (produit.stock === 0) {
    infoStock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    infoStock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    infoStock.textContent =
      reste <= 3
        ? `Plus que ${reste} disponible(s)`
        : `En stock : ${reste}`;
    bouton.textContent = "Ajouter au panier";
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
      afficherCatalogue();
    });
  }

  carte.append(titre, prix, infoStock, bouton);
  return carte;
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const li = document.createElement("li");

  const boutonMoins = document.createElement("button");
  boutonMoins.type = "button";
  boutonMoins.textContent = "-";
  boutonMoins.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
    afficherPanier();
    afficherCatalogue();
  });

  const qteTexte = document.createElement("span");
  qteTexte.textContent = ` ${ligne.quantite} `;

  const boutonPlus = document.createElement("button");
  boutonPlus.type = "button";
  boutonPlus.textContent = "+";
  boutonPlus.disabled = ligne.quantite >= ligne.produit.stock;
  boutonPlus.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, 1);
    afficherPanier();
    afficherCatalogue();
  });

  const texte = document.createElement("span");
  const sousTotal = ligne.produit.prix * ligne.quantite;
  texte.textContent = ` ${ligne.produit.nom} : ${formatPrix(sousTotal)} `;

  const boutonRetirer = document.createElement("button");
  boutonRetirer.type = "button";
  boutonRetirer.textContent = "Retirer";
  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
    afficherCatalogue();
  });

  li.append(boutonMoins, qteTexte, boutonPlus, texte, boutonRetirer);
  return li;
}

function afficherPanier(): void {
  localStorage.setItem(CLE_STORAGE, panierVersTexte(panier));

  listePanier.replaceChildren(...panier.map(creerLignePanier));
  Compteur.textContent = String(nombreArticles(panier));

  const resume = resumeCommande(panier, codeActuel);
  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent = formatPrix(resume.remise);
  zoneLivraison.textContent =
    resume.sousTotal > 0 && resume.livraison === 0
      ? "Offerte"
      : formatPrix(resume.livraison);
  zoneTotal.textContent = formatPrix(resume.total);

  const estVide = panier.length === 0;
  panierVide.hidden = !estVide;
  btnVider.disabled = estVide;
}

function produitsAffiches(): Produit[] {
  const categorieChoisie = filtreCategorie.value;
  const recherche = champRecherche.value.trim().toLowerCase();

  const filtres = catalogue.filter((produit) => {
    const correspondCategorie =
      categorieChoisie === "toutes" || produit.categorie === categorieChoisie;

    const correspondRecherche = produit.nom
      .toLowerCase()
      .includes(recherche);

    return correspondCategorie && correspondRecherche;
  });

  return trierProduits(filtres, triActuel);
}

function afficherCatalogue(): void {
  const produits = produitsAffiches();

  if (produits.length === 0) {
    const messageVide = document.createElement("p");
    messageVide.textContent = "Aucun produit ne correspond à votre recherche.";
    zoneCatalogue.replaceChildren(messageVide);
    return;
  }

  const cartes = produits.map(creerCarte);
  zoneCatalogue.replaceChildren(...cartes);
}

champRecherche.addEventListener("input", () => {
  afficherCatalogue();
});

filtreCategorie.addEventListener("change", () => {
  afficherCatalogue();
});

choixTri.addEventListener("change", () => {
  if (estTri(choixTri.value)) {
    triActuel = choixTri.value;
    afficherCatalogue();
  }
});

formPromo.addEventListener("submit", (event) => {
  event.preventDefault();
  const saisie = inputPromo.value.trim();

  if (codeValide(saisie)) {
    codeActuel = saisie;
    messagePromo.textContent = `Code ${CODE_PROMO} appliqué : 10% de remise.`;
  } else {
    codeActuel = "";
    messagePromo.textContent = "Code inconnu.";
  }

  afficherPanier();
});

btnVider.addEventListener("click", () => {
  if (confirm("Voulez-vous vraiment vider le panier ?")) {
    panier = [];
    codeActuel = "";
    inputPromo.value = "";
    messagePromo.textContent = "";
    afficherPanier();
    afficherCatalogue();
  }
});

afficherCatalogue();
afficherPanier();
