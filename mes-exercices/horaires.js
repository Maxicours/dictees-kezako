// HORAIRES D'OUVERTURE des exercices de l'école (heure belge).
// Un jour absent de la liste est fermé toute la journée.
// C'est l'horaire de départ : celui que tu règles dans l'espace prof le remplace.
const HORAIRES = {
  lundi:    ["08:30", "15:10"],
  mardi:    ["08:30", "15:10"],
  mercredi: ["08:30", "12:20"],
  jeudi:    ["08:30", "15:10"],
  vendredi: ["08:30", "15:10"],
};

// CONGÉS : premier et dernier jour fermés (année-mois-jour).
const CONGES = [
  ["2026-12-19", "2027-01-03"], // vacances d'hiver
  ["2027-02-20", "2027-03-07"], // congé de détente (Carnaval)
  ["2027-03-29", "2027-03-29"], // lundi de Pâques
  ["2027-04-24", "2027-05-09"], // vacances de printemps
  ["2027-05-17", "2027-05-17"], // lundi de Pentecôte
  ["2027-07-03", "2027-08-29"], // vacances d'été
];

// Page de préparation des dictées (toujours ouverte).
const LIEN_DICTEES = "../index.html";

// Base en ligne (la même que les dictées) : elle retient seulement les chapitres verrouillés.
// Ces deux valeurs peuvent être publiques : seul le compte prof peut écrire.
const BASE = { projet: "dictee-vob", cle: "AIzaSyBxi8EjiBAaDB1Ln6SPQqWNa2m5stQEaxE" };
