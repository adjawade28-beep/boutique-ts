import "./style.css"
import { formatPrix } from "./Outils";

function trouver < T extends HTMLElement >(selecteur : string ): T {
const element = document.querySelector <T > (selecteur);
if (!element) {
throw new Error (`Élément ${ selecteur} introuvable : vérifiez index.html`);
}
return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const Compteur = trouver<HTMLSpanElement>("#Compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");