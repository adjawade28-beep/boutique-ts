import "./style.css"
function trouver < T extends HTMLElement > (selecteur: string):T {
const element = document.querySelector <T>(selecteur);
if(!element) {
throw new Error(`Élément ${ selecteur } introuvable : vérifiez index.html`);
}
return element;
}

