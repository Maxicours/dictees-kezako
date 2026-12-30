/* ------------------------------------------------------------------
   LES MOTS DE L'ANNÉE
   Une ligne par mot :   mot | phrase lue à voix haute | (facultatif) ce que la voix dit
   Une * devant la phrase = la phrase est lue d'office, car le mot se
   confond avec un autre à l'oreille (champ / chant, mer / mère...).
------------------------------------------------------------------- */
const LISTES = {
1: `
accrocher|Je vais accrocher mon manteau.
acheter|Maman veut acheter du pain.
adjectif|Dans « un grand chien », grand est un adjectif.
âge|Quel âge as-tu ?
agréable|Cette promenade est agréable.
aile|*L'oiseau a une aile blessée.
aimer|On peut aimer le chocolat.
aller|Je voudrais aller à la piscine.
anniversaire|Demain, c'est mon anniversaire.
appareil|Papa prend son appareil photo.
apporter|Tu peux apporter ton livre.
apprendre|J'aime apprendre des choses.
après-midi|Cet après-midi, nous jouons dehors.
argent|Je garde mon argent dans une tirelire.
arrière|Je m'assieds à l'arrière de la voiture.`,
2: `
assez|Merci, j'ai assez mangé.
attention|Fais attention en traversant !
autant|J'ai autant de billes que toi.
autour|Nous courons autour de l'arbre.
avancer|Le bus commence à avancer.
bague|Elle porte une bague au doigt.
bain|Je prends un bain chaud.
barque|La barque flotte sur le lac.
bas|*Le livre est en bas de l'armoire.
beaucoup|J'ai beaucoup d'amis.
bijou|Ce collier est un beau bijou.
biscuit|Je mange un biscuit.
boisson|Le jus est une boisson.
bonheur|Quel bonheur d'être en vacances !
bouger|Arrête de bouger !`,
3: `
bouteille|La bouteille est vide.
brique|Le mur est en brique.
brouette|Le jardinier pousse sa brouette.
brouillard|On ne voit rien dans le brouillard.
bruit|J'entends un bruit.
brûler|Le bois va brûler.
ça|*Regarde ça !
cacher|Je vais me cacher derrière l'arbre.
cahier|J'écris dans mon cahier.
calculer|Je sais calculer vite.
campagne|Mes cousins habitent à la campagne.
carotte|Le lapin croque une carotte.
casserole|La soupe est dans la casserole.
cassette|Mamy écoute une vieille cassette.
ceci|Prends ceci et range-le.`,
4: `
cela|*Cela me plaît beaucoup.
celui|Ce vélo est celui de Paul.
cent|*Dix fois dix font cent.
centimètre|Cette ligne mesure un centimètre.
cependant|Il pleut, cependant je sors.
certain|Je suis certain de gagner.
chaise|Assieds-toi sur la chaise.
chambre|Je range ma chambre.
champ|*La vache broute dans le champ.
changer|Je dois changer de chaussures.
chanson|Nous apprenons une chanson.
chanter|J'aime chanter sous la douche.
charger|Il faut charger la voiture.
chat|Le chat dort au soleil.
chemin|Ce chemin mène au village.`,
5: `
chien|Le chien aboie.
cinq|J'ai cinq doigts à la main.
classe|Notre classe est au premier étage.
coin|La lampe est dans le coin.
combien|Combien de billes as-tu ?
commencer|Le film va commencer.
compote|Je mange de la compote de pommes.
comprendre|Je veux comprendre l'exercice.
compter|*Je sais compter jusqu'à mille.
conjugaison|Nous étudions la conjugaison des verbes.
continuer|Tu peux continuer ton travail.
contre|L'échelle est contre le mur.
côté|Viens t'asseoir à côté de moi.
coucher|Je vais me coucher.
couleur|Quelle est ta couleur préférée ?`,
6: `
couvrir|Il faut bien se couvrir en hiver.
crier|Arrête de crier !
croix|Fais une croix dans la case.
cueillir|Je vais cueillir des fleurs.
culotte|Le petit garçon porte une culotte courte.
curieux|Ce chat est très curieux.
danger|Attention, danger !
dangereux|Ce virage est dangereux.
dans|*Le crayon est dans la trousse.
début|J'ai raté le début du film.
décembre|Noël est en décembre.
décider|Je n'arrive pas à me décider.
décorer|Nous allons décorer le sapin.
décimètre|Un décimètre vaut dix centimètres.
dedans|La boîte est vide, il n'y a rien dedans.`,
7: `
défaire|Je dois défaire mon noeud.
dehors|Nous jouons dehors.
déjà|Tu as déjà fini ?
déjeuner|Je bois du lait au déjeuner.
délicieux|Ce gâteau est délicieux.
demain|À demain !
demander|Tu peux demander de l'aide.
demi-heure|Le trajet dure une demi-heure.
demoiselle|La demoiselle porte une robe bleue.
dernier|Je suis le dernier de la file.
derrière|Le chat est caché derrière le rideau.
descendre|Je vais descendre l'escalier.
dessous|Soulève la feuille et regarde dessous.
dessus|Prends la chaise et monte dessus.
deux|J'ai deux mains.`,
8: `
deuxième|Je suis arrivé deuxième à la course.
diagonale|Trace une diagonale du carré.
diamètre|Le diamètre passe par le centre du cercle.
dictionnaire|Cherche ce mot dans le dictionnaire.
difficile|Cet exercice est difficile.
dix|J'ai dix doigts.
dixième|C'est mon dixième anniversaire.
dix-sept|Dix plus sept font dix-sept.
dix-huit|Dix plus huit font dix-huit.
dix-neuf|Dix plus neuf font dix-neuf.
dizaine|Dix unités forment une dizaine.
doigt|*Je me suis coincé le doigt.
doucement|Ferme la porte doucement.
doux|*Le poil du lapin est doux.
drap|Maman met un drap sur le lit.`,
9: `
eau|*Je bois un verre d'eau.
également|Ma soeur vient également.
élève|Chaque élève prend son cahier.
embrasser|Je vais embrasser mamy.
émission|Je regarde une émission à la télévision.
employer|Tu peux employer ta latte.
emporter|Je vais emporter un pull.
encore|Je veux encore jouer.
endroit|Quel bel endroit !
enfant|L'enfant joue au ballon.
enfin|Enfin, les vacances !
ensemble|Nous travaillons ensemble.
ensuite|Je mange, ensuite je me brosse les dents.
entier|J'ai lu le livre en entier.
enveloppe|Glisse la lettre dans l'enveloppe.`,
10: `
envoyer|Je vais envoyer une carte.
épais|Ce livre est très épais.
équipe|Notre équipe a gagné.
essence|La voiture n'a plus d'essence.
est-ce que|Est-ce que tu viens ?
être|Je voudrais être pompier.
étudier|Je dois étudier ma leçon.
excursion|Nous partons en excursion.
exercice|Je termine mon exercice.
fabriquer|Nous allons fabriquer une cabane.
facteur|Le facteur apporte le courrier.
faire|Que vas-tu faire ?
famille|Toute la famille est là.
faux|Vrai ou faux ?
féminin|Le mot « table » est féminin.`,
11: `
femme|Cette femme est ma tante.
feuille|L'arbre perd une feuille.
février|Le carnaval est en février.
fille|Cette fille court vite.
fillette|La fillette joue à la poupée.
fils|*Ce garçon est le fils du boulanger.
fin|*C'est la fin de l'histoire.
fleur|La fleur sent bon.
fleuve|La Meuse est un fleuve.
flotter|Le bouchon va flotter.
foin|Le cheval mange du foin.
fois|*Il était une fois une princesse.
fond|*La clé est au fond du sac.
fondre|La neige va fondre.
fontaine|L'eau coule de la fontaine.`,
12: `
football|Je joue au football.
force|Il pousse de toute sa force.
forêt|Le renard vit dans la forêt.
fort|Ce lion est très fort.
fou|Il court comme un fou.
fourchette|Je mange avec une fourchette.
fraction|Un demi est une fraction.
frais|Il fait frais ce matin.
français|Nous parlons français.
frapper|Il faut frapper à la porte.
froid|J'ai froid aux mains.
fruit|La pomme est un fruit.
fusil|Le chasseur porte un fusil.
gagner|Je voudrais gagner la partie.
gai|*Il est gai et il rit tout le temps.`,
13: `
gant|J'ai perdu un gant.
garçon|Ce garçon s'appelle Louis.
gardien|Le gardien arrête le ballon.
gâteau|Je souffle les bougies du gâteau.
gaz|Mamy cuisine au gaz.
geler|Cette nuit, il va geler.
genou|Je suis tombé sur le genou.
genre|Quel genre de livre aimes-tu ?
gens|*Il y a beaucoup de gens dans la rue.
gentil|Mon voisin est gentil.
géographie|En géographie, nous étudions les cartes.
glace|Je mange une glace à la vanille.
glissant|Attention, le sol est glissant.
gorge|J'ai mal à la gorge.
gosse|Ce gosse fait des bêtises.
grâce|J'ai réussi grâce à toi.
graine|Je plante une graine.
grammaire|Nous avons une leçon de grammaire.
gramme|Cette plume pèse un gramme.
grand-mère|Ma grand-mère fait des crêpes.`,
14: `
gras|Le beurre est gras.
gris|L'éléphant est gris.
gros|L'hippopotame est gros.
guerre|La guerre est finie.
s’habiller|Il va s’habiller tout seul.
habitant|Chaque habitant du village est venu.
habiter|Je voudrais habiter à la mer.
haut|*Le nid est en haut de l'arbre.
hauteur|Je mesure la hauteur du mur.
herbe|La vache mange de l'herbe.
heure|Quelle heure est-il ?
heureux|Je suis heureux de te voir.
hier|Hier, il a plu.
histoire|Raconte-moi une histoire.
hiver|Il neige en hiver.
homme|Cet homme est mon oncle.
hôpital|Le docteur travaille à l'hôpital.
horloge|L'horloge indique midi.
hôtel|Nous dormons à l'hôtel.
huile|Je mets de l'huile dans la salade.`,
15: `
huit|L'araignée a huit pattes.
ici|Viens ici !
il y a|Dans le jardin, il y a un arbre.
immobile|Le chat reste immobile.
imparfait|Je conjugue ce verbe à l'imparfait.
imperméable|Mon manteau est imperméable.
important|Ce message est important.
impossible|C'est impossible !
imprudent|Ce cycliste est imprudent.
instant|Attends un instant.
institutrice|L'institutrice écrit au tableau.
intérieur|Il fait chaud à l'intérieur.
jambon|Je mange un sandwich au jambon.
janvier|L'année commence en janvier.
jeune|Ce chien est encore jeune.
jouer|*Je vais jouer avec mes amis.
jouet|Ce jouet est cassé.
joyeux|Joyeux anniversaire !
juger|Le juge doit juger le voleur.
juillet|Nous partons en vacances en juillet.`,
16: `
juin|L'école est presque finie en juin.
jumeau|Il ressemble à son frère jumeau.
jus|Je bois un jus d'orange.
jusque|Je l'accompagne jusque chez lui.
jusqu’à|Compte jusqu’à dix.
kilo|J'achète un kilo de pommes.
kilomètre|L'école est à un kilomètre.
là-bas|Regarde là-bas, au bout du chemin !
là-haut|L'oiseau est là-haut, sur le toit.
lait|*Je bois un verre de lait.
lampe|Allume la lampe.
lancer|Je vais lancer la balle.
langue|Ne tire pas la langue !
largeur|Je mesure la largeur de la table.
leçon|J'ai étudié ma leçon.
lendemain|Le lendemain, il faisait beau.
lent|L'escargot est lent.
leur|*Les enfants rangent leur chambre.
lieu|C'est un lieu calme.
au lieu de|Lis un livre au lieu de crier.`,
17: `
ligne|Trace une ligne droite.
limace|La limace mange la salade.
linge|Le linge sèche dehors.
lisse|Ce caillou est lisse.
loger|Nous allons loger chez papy.
loin|La gare est loin d'ici.
long|Ce serpent est long.
longtemps|J'ai attendu longtemps.
longueur|Je mesure la longueur de la corde.
lorsque|Je mets un bonnet lorsque j'ai froid.
losange|Le losange a quatre côtés égaux.
lourd|Mon cartable est lourd.
lunettes|Je porte des lunettes.|des lunettes
mademoiselle|Bonjour mademoiselle !
magasin|Papa va au magasin.
magnifique|Quel magnifique dessin !
mai|*Le mois de mai vient après avril.
maintenant|Viens maintenant !
maître|*Le maître du chien l'appelle.
malheur|Quel malheur, mon vase est cassé !`,
18: `
mallette|Le docteur ouvre sa mallette.
manière|De quelle manière fais-tu cela ?
manquer|Je ne veux pas manquer le train.
marchand|Le marchand vend des légumes.
marchandise|Le camion transporte de la marchandise.
mariage|Nous sommes invités à un mariage.
marionnette|La marionnette bouge les bras.
marquer|Je vais marquer un but.
masculin|Le mot « banc » est masculin.
masque|Je porte un masque au carnaval.
mathématique|Ce problème mathématique est amusant.
mauvais|Il fait mauvais aujourd'hui.
meilleur|Tu es mon meilleur ami.
même|Nous avons le même pull.
mer|*Je nage dans la mer.
merci|Merci pour ton cadeau !
métier|Quel métier veux-tu faire ?
meuble|L'armoire est un meuble.
mien|Ce livre est le mien.
mieux|Je me sens mieux.`,
19: `
milieu|Mets-toi au milieu du cercle.
mille|Dix fois cent font mille.
moins|Dix moins deux font huit.
monsieur|Bonjour monsieur !
morceau|Je veux un morceau de tarte.
mort|*L'arbre est mort, il n'a plus de feuilles.
multiplication|Trois fois deux est une multiplication.
musique|J'écoute de la musique.
nager|J'apprends à nager.
nappe|Mets la nappe sur la table.
natation|Je suis un cours de natation.
neiger|Il va neiger cette nuit.
neuf|Huit plus un font neuf.
nez|*J'ai le nez qui coule.
nid|L'oiseau construit son nid.
nom|*Écris ton nom sur la feuille.|un nom
nombreux|Nous sommes nombreux dans le bus.
nord|La boussole indique le nord.
nos, notre|Voici nos manteaux et notre sac.
novembre|La Toussaint est en novembre.`,
20: `
numéro|Quel est ton numéro de téléphone ?
nylon|Cette corde est en nylon.
obéir|Le chien doit obéir.
objet|Quel est cet objet ?
océan|La baleine vit dans l'océan.
oeil|J'ai une poussière dans l'oeil.
oeuf|La poule a pondu un oeuf.
offrir|Je vais offrir un cadeau.
oh !|Oh ! Quelle surprise !
onze|Dix plus un font onze.
opération|Calcule cette opération.
oreille|J'ai mal à l'oreille.
orthographe|Je soigne mon orthographe.
où|*Où habites-tu ?
outil|Le marteau est un outil.
pain|*Le boulanger fait du pain.
parallèle|Trace une droite parallèle.
parapluie|Prends ton parapluie, il pleut.
parce que|Je ris parce que tu es drôle.
parent|Un parent accompagne la classe.`,
21: `
parler|J'aime parler avec toi.
parfois|Je vais parfois au cinéma.
partir|Il est temps de partir.
partout|J'ai cherché partout.
passage|Je traverse au passage pour piétons.
patte|*Le chien lève la patte.
payer|Maman va payer à la caisse.
peau|*Le bébé a la peau douce.
pêche|Je mange une pêche bien juteuse.
pêcher|*Papy va pêcher dans la rivière.
pêcheur|Le pêcheur attrape un poisson.
peigne|Je me coiffe avec un peigne.
peindre|Je vais peindre un tableau.
peine|*Il pleure, il a de la peine.
à peine|Il est à peine huit heures.
peintre|Le peintre tient son pinceau.
pelle|Je creuse avec une pelle.
pendant|Je dors pendant la nuit.
penser|*Je vais penser à toi.
perdre|Je n'aime pas perdre.`,
22: `
permettre|Papa va me permettre de sortir.
perpendiculaire|Trace une droite perpendiculaire.
personne|Il n'y a personne ici.
peur|J'ai peur du noir.
peut-être|Il viendra peut-être demain.
photo|Je prends une photo.
phrase|Une phrase commence par une majuscule.
pied|Je me suis cogné le pied.
piquer|L'abeille peut piquer.
piscine|Nous nageons à la piscine.
plaire|Ce film va te plaire.
plein|*Le seau est plein d'eau.
pleurer|Le bébé va pleurer.
pleuvoir|Il va pleuvoir ce soir.
plupart|La plupart des enfants aiment jouer.|la plupart
plusieurs|J'ai plusieurs amis.
poids|*La balance indique mon poids.
point|*Mets un point à la fin de la phrase.
police|La police arrête le voleur.
pompe|Je gonfle mon pneu avec une pompe.`,
23: `
pont|Le bateau passe sous le pont.
possible|Tout est possible !
pouce|Le pouce est le plus gros doigt.
prairie|La vache est dans la prairie.
presque|J'ai presque fini.
primaire|Je suis en troisième primaire.
printemps|Les fleurs poussent au printemps.
prix|J'ai gagné le premier prix.
prochain|Le prochain train arrive.
professeur|Le professeur explique la leçon.
profond|Ce trou est profond.
pronom|Le mot « il » est un pronom.
prudent|Sois prudent sur la route.
puisque|Je rentre puisque tu pars.
punition|Il a reçu une punition.
quand|*Quand viens-tu me voir ?
quarante|Quatre fois dix font quarante.
quart|*Je mange un quart de la tarte.
quatorze|Dix plus quatre font quatorze.
quatrième|L'année prochaine, je serai en quatrième.`,
24: `
quelque|J'ai quelque chose à te dire.
question|J'ai une question.
qui|Qui a sonné ?
quitter|Je dois quitter la maison.
quoi|À quoi joues-tu ?
raconter|Je vais raconter une histoire.
radio|Papa écoute la radio.
ramasser|Je vais ramasser les papiers.
recevoir|J'aime recevoir des cadeaux.
rectangle|Le rectangle a quatre angles droits.
refaire|Je dois refaire mon dessin.
regarder|J'aime regarder les étoiles.
reine|*La reine porte une couronne.
remercier|Je veux remercier mamy.
remplacer|Il faut remplacer la pile.
remplir|Je vais remplir mon verre.
rencontrer|Je voudrais rencontrer ce chanteur.
rendre|Je dois rendre ce livre.
rentrer|Il est tard, il faut rentrer.
répondre|Tu dois répondre à la question.`,
25: `
rester|Je veux rester ici.
retour|Voici le chemin du retour.
retourner|Je dois retourner à l'école.
retrouver|J'espère retrouver mes clés.
revenir|Il va revenir demain.
revoir|Au revoir et à bientôt !
riche|Le roi est très riche.
rien|Il n'y a rien dans la boîte.
rire|Tu me fais rire.
rivière|Le castor vit dans la rivière.
robe|Elle porte une jolie robe.
roi|Le roi vit dans un château.
rond|Le ballon est rond.
rose|La rose a des épines.
rouge|La tomate est rouge.
route|La voiture roule sur la route.
rue|J'habite dans cette rue.
ruisseau|Le petit ruisseau coule dans le bois.
sac|Mon sac est rempli.
saison|L'été est ma saison préférée.`,
};

/* Grosses dictées de révision : 3 mots de chacune des 5 dictées précédentes.
   C'est le choix de départ, modifiable dans l'espace prof (Programmer, Mots des révisions).
   Les exercices et les jeux, eux, reprennent tous les mots de ces 5 dictées. */
const REVISIONS = {
  R1: { titre: 'Révision 1 à 5', mots: 'aimer, aller, après-midi, assez, attention, boisson, bouteille, ça, ceci, chaise, chanson, chat, cinq, classe, combien' },
  R2: { titre: 'Révision 6 à 10', mots: 'dans, décembre, décider, dehors, demi-heure, demain, dizaine, dix, doucement, eau, élève, enfant, être, facteur, faire' },
  R3: { titre: 'Révision 11 à 15', mots: 'février, fils, fleur, fraction, français, froid, garçon, grammaire, grand-mère, habiter, hier, homme, institutrice, janvier, joyeux' },
  R4: { titre: 'Révision 16 à 20', mots: 'jusqu’à, lampe, leçon, lorsque, magnifique, maintenant, mathématique, même, merci, monsieur, nez, nombreux, oeil, orthographe, pain' },
};

/* Calendrier prérempli : date de chaque dictée (vendredi).
   Modifiable dans l'espace prof. */
const CALENDRIER = {
  1:'2026-09-11', 2:'2026-09-18', 3:'2026-09-25', 4:'2026-10-02', 5:'2026-10-09', R1:'2026-10-16',
  6:'2026-11-13', 7:'2026-11-20', 8:'2026-11-27', 9:'2026-12-04', 10:'2026-12-11', R2:'2026-12-18',
  11:'2027-01-15', 12:'2027-01-22', 13:'2027-01-29', 14:'2027-02-05', 15:'2027-02-12', R3:'2027-02-19',
  16:'2027-03-19', 17:'2027-03-26', 18:'2027-04-02', 19:'2027-04-09', 20:'2027-04-16', R4:'2027-04-23',
  21:'2027-05-21', 22:'2027-05-28', 23:'2027-06-04', 24:'2027-06-11', 25:'2027-06-18',
};
/* Congés (Fédération Wallonie-Bruxelles) sautés quand on décale les dates */
const CONGES = [['2026-10-19','2026-10-30'], ['2026-12-21','2027-01-01'], ['2027-02-22','2027-03-05'], ['2027-04-26','2027-05-07']];
const ORDRE = ['1','2','3','4','5','R1','6','7','8','9','10','R2','11','12','13','14','15','R3','16','17','18','19','20','R4','21','22','23','24','25'];

/* Mise en forme : DICTEES[id] = { id, titre, court, mots:[{mot, phrase, dire, auto}] } */
const DICTEES = {};
(() => {
  const tous = {};
  for (const [id, txt] of Object.entries(LISTES)) {
    const mots = txt.trim().split('\n').map(l => {
      const [mot, p, dire] = l.split('|');
      const m = { mot, phrase: p.replace(/^\*/, ''), auto: p[0] === '*', dire: dire || mot };
      return (tous[mot] = m);
    });
    DICTEES[id] = { id, titre: 'VOB ' + id, court: id, mots };
  }
  for (const [id, r] of Object.entries(REVISIONS))
  {
    const sources = ORDRE.slice(ORDRE.indexOf(id) - 5, ORDRE.indexOf(id)), mots = sources.flatMap(s => DICTEES[s].mots);
    DICTEES[id] = {
      id, titre: r.titre, court: r.titre.replace('Révision ', ''), revision: true, sources, mots, depart: r.mots.split(', ').map(m => tous[m]),
      // mots de la grosse dictée : le choix du prof, sinon celui de départ
      get choisis() { const c = typeof Reglages === 'undefined' ? null : Reglages.data?.revisions?.[id], l = Array.isArray(c) ? mots.filter(m => c.includes(m.mot)) : []; return l.length ? l : this.depart; },
    };
  }
})();
if (typeof module !== 'undefined') module.exports = { DICTEES, CALENDRIER, ORDRE, REVISIONS, CONGES };
