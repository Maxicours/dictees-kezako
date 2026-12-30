/* ------------------------------------------------------------------
   RÉGLAGES — le seul fichier à modifier (voir GUIDE.md)
------------------------------------------------------------------- */
const CONFIG = {
  // Code de l'espace prof. Change-le ici avant la mise en ligne
  // (ou dans l'espace prof, une fois le suivi en ligne activé).
  codeProf: '2206',

  // Adresse du menu principal (exercices de l'école + dictées)
  menu: '../mes-exercices/index.html',

  // true = tous les niveaux ouverts d'office ; false = on les débloque un par un
  niveauxLibres: false,

  // Une dictée s'ouvre aux élèves ce nombre de jours avant sa date
  joursAvant: 7,

  // Suivi en ligne (Firebase). Laisse vide pour garder les résultats
  // uniquement sur l'appareil de l'élève.
  firebase: { projectId: 'dictee-vob', apiKey: 'AIzaSyBxi8EjiBAaDB1Ln6SPQqWNa2m5stQEaxE' },
};
