/* ------------------------------------------------------------------
   DÉFINITIONS pour les mots croisés
   Une ligne par mot :   mot | définition
   Les trois petits points montrent la place du mot dans une phrase.
   Un mot sans définition n'apparaît pas dans les mots croisés.
------------------------------------------------------------------- */
const DEFINITIONS = Object.fromEntries(`
accrocher|Suspendre à un crochet ou à un clou.
acheter|Payer pour avoir quelque chose.
adjectif|Mot qui dit comment est le nom : grand, petit, joli.
âge|Nombre d'années depuis la naissance.
agréable|Qui fait plaisir, qui plaît.
aile|L'oiseau s'en sert pour voler.
aimer|Le contraire de détester.
aller|Se rendre quelque part.
anniversaire|Fête du jour de ta naissance, avec des bougies.
appareil|Machine, comme celle qui prend des photos.
apporter|Prendre avec soi pour donner à quelqu'un.
apprendre|Découvrir des choses nouvelles à l'école.
argent|Pièces et billets.
arrière|Le contraire d'avant.
assez|Merci, je n'ai plus faim, j'ai … mangé.
attention|Mot que l'on crie quand il y a un danger.
autant|La même quantité : j'ai … de billes que toi.
autour|La Terre tourne … du Soleil.
avancer|Le contraire de reculer.
bague|Bijou que l'on porte au doigt.
bain|On le prend dans la baignoire.
barque|Petit bateau avec des rames.
bas|Le contraire de haut.
beaucoup|Le contraire de peu.
bijou|Un collier ou un bracelet en est un.
biscuit|Petit gâteau sec.
boisson|L'eau, le jus et le lait en sont.
bonheur|Ce que l'on ressent quand on est très heureux.
bouger|Ne pas rester immobile.
bouteille|On y met de l'eau ou du jus. Elle a un bouchon.
brique|Bloc rouge pour construire un mur.
brouette|Le jardinier la pousse. Elle a une seule roue.
brouillard|Nuage près du sol qui empêche de voir loin.
bruit|Ce que l'on entend.
brûler|Être détruit par le feu.
ça|Mot court pour « cela ».
cacher|Mettre là où personne ne peut voir.
cahier|On y écrit à l'école. Il a des pages.
calculer|Faire une addition ou une soustraction.
campagne|Le contraire de la ville, avec des champs.
carotte|Légume orange que le lapin adore.
casserole|On y fait cuire la soupe.
cassette|Avant les CD, elle servait à écouter de la musique.
ceci|Prends …, pas cela !
cela|Laisse ceci, prends plutôt … .
celui|Ce vélo est … de Paul.
cent|Dix fois dix.
centimètre|Petite mesure de longueur sur ta latte.
cependant|Mot qui veut dire « pourtant ».
certain|Qui est sûr, qui n'a aucun doute.
chaise|Meuble pour s'asseoir.
chambre|Pièce où l'on dort.
champ|Le fermier y cultive le blé.
changer|Mettre autre chose à la place.
chanson|Musique avec des paroles.
chanter|Faire de la musique avec sa voix.
charger|Remplir une voiture ou un camion.
chat|Animal qui miaule.
chemin|Petite route de terre.
chien|Animal qui aboie.
cinq|Le nombre de doigts d'une main.
classe|Groupe d'élèves avec leur professeur.
coin|Endroit où deux murs se touchent.
combien|Mot pour demander un nombre.
commencer|Le contraire de finir.
compote|Fruits cuits et écrasés.
comprendre|Savoir ce que cela veut dire.
compter|Dire un, deux, trois, quatre…
conjugaison|Leçon sur les verbes : je suis, tu es, il est.
continuer|Ne pas s'arrêter.
contre|Le contraire de pour.
côté|Le carré en a quatre.
coucher|Mettre au lit.
couleur|Le bleu, le vert et le jaune en sont.
couvrir|Poser un drap ou un plaid dessus.
crier|Parler très, très fort.
croix|Dessin en forme de X ou de +.
cueillir|Ramasser des fleurs ou des fruits.
culotte|Petit sous-vêtement.
curieux|Qui veut tout savoir.
danger|Ce qui peut faire du mal. Attention !
dangereux|Qui peut faire du mal ou provoquer un accident.
dans|À l'intérieur de.
début|Le contraire de la fin.
décembre|Le dernier mois de l'année.
décider|Faire un choix.
décorer|Mettre des boules et des guirlandes au sapin.
décimètre|Dix centimètres.
dedans|Le contraire de dehors.
défaire|Le contraire de faire, pour un noeud par exemple.
dehors|Le contraire de dedans.
déjà|Avant maintenant : tu as … fini ?
déjeuner|En Belgique, le repas du matin.
délicieux|Très, très bon à manger.
demain|Le jour après aujourd'hui.
demander|Poser une question.
demoiselle|Jeune fille ou jeune femme.
dernier|Le contraire de premier.
derrière|Le contraire de devant.
descendre|Le contraire de monter.
dessous|Soulève la feuille et regarde … .
dessus|Prends la chaise et monte … .
deux|Un plus un.
deuxième|Juste après le premier.
diagonale|Ligne qui relie deux coins opposés du carré.
diamètre|Ligne qui coupe le cercle par le centre.
dictionnaire|Gros livre qui explique les mots.
difficile|Le contraire de facile.
dix|Le nombre de doigts des deux mains.
dixième|Juste après le neuvième.
dizaine|Groupe de dix.
doigt|La main en a cinq.
doucement|Sans faire de bruit, sans se presser.
doux|Agréable à toucher, comme le poil du lapin.
drap|Grand tissu que l'on met sur le lit.
eau|On la boit et elle coule du robinet.
également|Mot qui veut dire « aussi ».
élève|Enfant qui va à l'école.
embrasser|Donner un bisou.
émission|On la regarde à la télévision.
employer|Mot qui veut dire « utiliser ».
emporter|Prendre avec soi en partant.
encore|Une fois de plus !
endroit|Un lieu, une place.
enfant|Il n'est pas encore un adulte.
enfin|… , les vacances ! On les attendait depuis longtemps.
ensemble|Le contraire de seul ou séparé.
ensuite|Après, plus tard.
entier|Complet, sans morceau en moins.
enveloppe|On y glisse une lettre avant de coller le timbre.
envoyer|Faire partir une lettre par la poste.
épais|Le contraire de mince.
équipe|Groupe de joueurs.
essence|Liquide qui fait rouler la voiture.
être|Verbe : je suis, tu es, il est.
étudier|Apprendre ses leçons.
excursion|Petit voyage d'un jour avec la classe.
exercice|Travail pour s'entraîner à l'école.
fabriquer|Construire quelque chose.
facteur|Il apporte le courrier.
faire|Verbe : je fais, tu fais, il fait.
famille|Les parents, les enfants, les cousins.
faux|Le contraire de vrai.
féminin|Le contraire de masculin.
femme|Une maman en est une.
feuille|Elle tombe de l'arbre en automne.
février|Le mois le plus court de l'année.
fille|Enfant qui n'est pas un garçon.
fillette|Jeune enfant qui joue à la poupée.
fils|Garçon d'un papa et d'une maman.
fin|Le contraire du début.
fleur|La rose et la tulipe en sont.
fleuve|Grand cours d'eau qui va jusqu'à la mer.
flotter|Rester sur l'eau sans couler.
foin|Herbe séchée que mange le cheval.
fois|Il était une … une princesse.
fond|La partie la plus basse du sac.
fondre|La glace le fait quand il fait chaud.
fontaine|L'eau y coule au milieu de la place.
football|Sport avec un ballon et deux buts.
force|Il en faut pour soulever un gros poids.
forêt|Grand endroit plein d'arbres.
fort|Le contraire de faible.
fou|Qui a perdu la raison.
fourchette|Elle pique les aliments dans l'assiette.
fraction|Un demi ou un quart en est une.
frais|Un peu froid.
français|La langue que nous parlons en classe.
frapper|Donner un coup, par exemple à la porte.
froid|Le contraire de chaud.
fruit|La pomme, la poire et la banane en sont.
fusil|Arme du chasseur.
gagner|Le contraire de perdre.
gai|Joyeux, de bonne humeur.
gant|Il garde ta main au chaud.
garçon|Enfant qui n'est pas une fille.
gardien|Au football, il protège le but.
gâteau|On y met les bougies d'anniversaire.
gaz|Il brûle dans la cuisinière. L'air en est un aussi.
geler|Se transformer en glace.
genou|Il permet de plier la jambe.
genre|Masculin ou féminin.
gens|Des personnes : il y a beaucoup de … ici.
gentil|Le contraire de méchant.
géographie|Elle étudie les pays et les cartes.
glace|Eau gelée. On en mange aussi à la vanille.
glissant|Attention ! Le sol mouillé l'est.
gorge|Elle fait mal quand on tousse trop.
gosse|Mot familier pour « enfant ».
grâce|J'ai réussi … à toi, merci !
graine|On la plante et une fleur pousse.
grammaire|Leçon sur les noms, les verbes et les phrases.
gramme|Il en faut mille pour faire un kilo.
gras|Comme le beurre ou l'huile.
gris|La couleur de l'éléphant.
gros|Le contraire de mince.
guerre|Le contraire de la paix.
habitant|Personne qui vit dans une ville ou un village.
habiter|Vivre dans une maison.
haut|Le contraire de bas.
hauteur|Mesure du sol jusqu'au sommet.
herbe|Elle est verte et la vache la mange.
heure|Soixante minutes.
heureux|Le contraire de triste.
hier|Le jour avant aujourd'hui.
histoire|On la lit ou on la raconte le soir.
hiver|La saison la plus froide.
homme|Un papa en est un.
hôpital|On y soigne les malades.
horloge|Elle donne l'heure sur le mur.
hôtel|On y dort en vacances, dans une chambre.
huile|On en met dans la salade ou dans la friteuse.
huit|L'araignée a ce nombre de pattes.
ici|Le contraire de là-bas.
immobile|Qui ne bouge pas.
imparfait|Temps du passé : je jouais, tu jouais.
imperméable|Qui ne laisse pas passer l'eau.
important|Qui compte beaucoup.
impossible|Que personne ne peut faire.
imprudent|Qui ne fait pas attention au danger.
instant|Moment très court.
institutrice|Elle fait la classe à l'école primaire.
intérieur|Le contraire de l'extérieur.
jambon|Tranche de viande rose dans le sandwich.
janvier|Le premier mois de l'année.
jeune|Le contraire de vieux.
jouer|S'amuser.
jouet|Poupée, petite voiture ou ballon.
joyeux|… anniversaire !
juger|Dire si quelqu'un est coupable ou non.
juillet|Mois des grandes vacances, avant août.
juin|Mois qui vient après mai.
jumeau|Frère né le même jour.
jus|Boisson faite avec des fruits pressés.
jusque|Je t'accompagne … chez toi.
kilo|Mille grammes.
kilomètre|Mille mètres.
lait|La vache le donne et on le boit.
lampe|Elle éclaire la pièce.
lancer|Jeter une balle.
langue|Elle est dans la bouche et sert à goûter.
largeur|Le petit côté du rectangle.
leçon|Ce que le professeur explique et que tu étudies.
lendemain|Le jour d'après.
lent|Le contraire de rapide.
leur|Les enfants rangent … chambre.
lieu|Endroit.
ligne|Trait droit.
limace|Elle ressemble à un escargot sans coquille.
linge|Les vêtements à laver.
lisse|Le contraire de rugueux.
loger|Dormir quelque part.
loin|Le contraire de près.
long|Le contraire de court.
longtemps|Pendant beaucoup d'heures ou de jours.
longueur|Le grand côté du rectangle.
lorsque|Mot qui veut dire « quand ».
losange|Figure à quatre côtés égaux, posée sur une pointe.
lourd|Le contraire de léger.
lunettes|On les porte sur le nez pour mieux voir.
magasin|On y fait ses achats.
magnifique|Très, très beau.
mai|Mois qui vient après avril.
maintenant|Tout de suite, en ce moment.
maître|Le chien lui obéit.
malheur|Le contraire du bonheur.
mallette|Petite valise.
manière|La façon de faire quelque chose.
manquer|Arriver trop tard pour prendre le train.
marchand|Il vend des choses.
mariage|Fête où deux personnes se disent oui.
marquer|Mettre un but au football.
masculin|Le contraire de féminin.
masque|Il cache le visage au carnaval.
mauvais|Le contraire de bon.
meilleur|Plus que bon : tu es mon … ami.
même|Pareil : nous avons le … pull.
mer|Grande étendue d'eau salée.
merci|Mot poli quand on reçoit quelque chose.
métier|Boulanger, pompier ou docteur.
meuble|L'armoire, la table et le lit en sont.
mien|Ce livre est à moi, c'est le … .
mieux|Plus que bien.
milieu|Le centre.
mille|Dix fois cent.
moins|Le contraire de plus.
monsieur|Mot poli pour parler à un homme.
morceau|Petite partie de quelque chose.
mort|Qui ne vit plus.
musique|On la joue avec des instruments.
nager|Avancer dans l'eau avec les bras et les jambes.
nappe|Tissu que l'on met sur la table.
natation|Le sport que l'on fait à la piscine.
neiger|Quand il le fait, tout devient blanc dehors.
neuf|Huit plus un.
nez|Il sert à sentir.
nid|L'oiseau y pond ses oeufs.
nom|Il vient après ton prénom.
nombreux|Quand il y a beaucoup de personnes.
nord|Le contraire du sud.
novembre|Mois qui vient après octobre.
numéro|Celui du téléphone est fait de chiffres.
nylon|Matière très solide des collants et des cordes.
obéir|Faire ce qu'on te demande.
objet|Chose que l'on peut toucher.
océan|Plus grand encore que la mer.
oeil|Il sert à voir.
oeuf|La poule le pond.
offrir|Donner un cadeau.
onze|Dix plus un.
opération|Addition, soustraction ou multiplication.
oreille|Elle sert à entendre.
où|Mot pour demander un endroit.
outil|Le marteau et le tournevis en sont.
pain|Le boulanger le fait avec de la farine.
parallèle|Droite qui ne croise jamais l'autre.
parapluie|On l'ouvre quand il pleut.
parent|Papa ou maman.
parler|Dire des mots.
parfois|De temps en temps.
partir|Le contraire d'arriver.
partout|Dans tous les endroits.
passage|Celui pour piétons sert à traverser la rue.
patte|Le chien en a quatre.
payer|Donner de l'argent à la caisse.
peau|Elle recouvre tout ton corps.
pêche|Fruit à la peau de velours, avec un gros noyau.
pêcher|Attraper des poissons.
pêcheur|Il attrape des poissons.
peigne|Il sert à se coiffer.
peindre|Faire un tableau avec un pinceau.
peine|Grande tristesse.
peintre|Artiste qui tient un pinceau.
pelle|Outil pour creuser.
pendant|Je dors … la nuit.
penser|Réfléchir dans sa tête.
perdre|Le contraire de gagner.
permettre|Dire oui, donner l'autorisation.
personne|Un homme, une femme ou un enfant.
peur|On la ressent devant un monstre.
photo|Image prise avec un appareil.
phrase|Elle commence par une majuscule et finit par un point.
pied|Il est au bout de ta jambe.
piquer|L'abeille peut le faire avec son dard.
piscine|On y va pour nager.
plaire|Être agréable à quelqu'un.
plein|Le contraire de vide.
pleurer|Avoir des larmes qui coulent.
pleuvoir|Quand il va le faire, prends ton parapluie !
plupart|La … des enfants aiment jouer.
plusieurs|Plus qu'un ou deux.
poids|La balance le mesure.
point|Il est à la fin de la phrase.
police|Elle arrête les voleurs.
pompe|Elle sert à gonfler les pneus du vélo.
pont|Il permet de passer au-dessus de la rivière.
possible|Que l'on peut faire.
pouce|Le plus gros doigt de la main.
prairie|Les vaches y mangent de l'herbe.
presque|Pas tout à fait : j'ai … fini.
primaire|L'école après la maternelle.
printemps|Saison où les fleurs poussent.
prix|Ce que l'on gagne, ou ce que coûte une chose.
prochain|Celui qui vient juste après.
professeur|Il explique la leçon aux élèves.
profond|Le trou l'est quand le fond est très bas.
pronom|Je, tu, il ou elle.
prudent|Qui fait attention au danger.
puisque|Je rentre … tu pars.
punition|On la reçoit après une grosse bêtise.
quand|Mot pour demander un moment.
quarante|Quatre fois dix.
quart|Une part quand on coupe le gâteau en quatre.
quatorze|Dix plus quatre.
quatrième|Juste après le troisième.
quelque|J'ai … chose à te dire.
question|Elle se termine par un point d'interrogation.
qui|Mot pour demander une personne.
quitter|Partir d'un endroit.
quoi|À … joues-tu ?
raconter|Dire une histoire.
radio|On l'écoute, mais on ne la regarde pas.
ramasser|Prendre ce qui est par terre.
recevoir|Le contraire de donner.
rectangle|Figure à quatre angles droits, plus longue que large.
refaire|Recommencer un dessin ou un travail.
regarder|Se servir de ses yeux.
reine|La femme du roi.
remercier|Dire merci.
remplacer|Mettre une pile neuve à la place de l'ancienne.
remplir|Le contraire de vider.
rencontrer|Voir quelqu'un pour la première fois.
rendre|Donner à quelqu'un ce qu'il t'a prêté.
rentrer|Le contraire de sortir.
répondre|Le faire quand on te pose une question.
rester|Ne pas partir.
retour|Le contraire de l'aller.
retourner|Aller encore une fois au même endroit.
retrouver|Avoir de nouveau ce que l'on avait perdu.
revenir|Venir encore une fois.
revoir|Au … et à bientôt !
riche|Le contraire de pauvre.
rien|Le contraire de tout.
rire|On le fait quand c'est drôle.
rivière|Cours d'eau plus petit qu'un fleuve.
robe|Vêtement que porte la princesse.
roi|Il porte une couronne et vit dans un château.
rond|Comme un cercle ou un ballon.
rose|Fleur avec des épines.
rouge|La couleur de la tomate.
route|Les voitures roulent dessus.
rue|Elle a un nom et des maisons des deux côtés.
ruisseau|Tout petit cours d'eau.
sac|On le porte sur le dos ou à la main.
saison|Il y en a quatre dans l'année.
`.trim().split('\n').map(l => l.split('|')));
if (typeof module !== 'undefined') module.exports = { DEFINITIONS };
