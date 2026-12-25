import "./style.css";
import { formatPrix } from "./Outils";
import { catalogue } from "./catalogue";
import type { Produit, LignePanier } from "./types";
import { ajouterAuPanier, retirerDuPanier, nombreArticles, totalPanier } from "./Panier";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const Compteur = trouver<HTMLSpanElement>("#Compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const panierVide = trouver<HTMLParagraphElement>("#panier-vide");
const btnVider = trouver<HTMLButtonElement>("#vider-panier");

let panier: LignePanier[] = [];

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const bouton = document.createElement("button");
  bouton.type = "button";

  if (produit.stock === 0) {
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else {
    bouton.textContent = "Ajouter au panier";
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
    });
  }

  carte.append(titre, prix, bouton);
  return carte;
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const li = document.createElement("li");

  const texte = document.createElement("span");
  const sousTotal = ligne.produit.prix * ligne.quantite;
  texte.textContent = `${ligne.quantite} x ${ligne.produit.nom} : ${formatPrix(sousTotal)} `;

  const boutonRetirer = document.createElement("button");
  boutonRetirer.type = "button";
  boutonRetirer.textContent = "Retirer";
  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
  });

  li.append(texte, boutonRetirer);
  return li;
}

function afficherPanier(): void {
  listePanier.replaceChildren(...panier.map(creerLignePanier));
  zoneTotal.textContent = formatPrix(totalPanier(panier));
  Compteur.textContent = String(nombreArticles(panier));

  const estVide = panier.length === 0;
  panierVide.hidden = !estVide;
  btnVider.disabled = estVide;
}

function produitsAffiches(): Produit[] {
  const categorieChoisie = filtreCategorie.value;
  const recherche = champRecherche.value.trim().toLowerCase();

  return catalogue.filter((produit) => {
    const correspondCategorie =
      categorieChoisie === "toutes" || produit.categorie === categorieChoisie;

    const correspondRecherche = produit.nom
      .toLowerCase()
      .includes(recherche);

    return correspondCategorie && correspondRecherche;
  });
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

btnVider.addEventListener("click", () => {
  if (confirm("Voulez-vous vraiment vider le panier ?")) {
    panier = [];
    afficherPanier();
  }
});

afficherCatalogue();
afficherPanier();
