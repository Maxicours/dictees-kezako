# Les dictées de Prof Kézako : mise en ligne

Pour essayer tout de suite, double-clique sur `index.html`.

## 1. Avant de commencer

Ouvre `js/config.js` avec le Bloc-notes et change `codeProf`. C'est le code de l'espace prof.
Ce code est une simple barrière pour les enfants, pas un vrai mot de passe : n'en utilise pas un que tu emploies ailleurs.

## 2. Activer le suivi en ligne (Firebase, gratuit pour une classe)

Tu peux sauter cette étape : l'app fonctionne sans, mais les résultats restent alors sur l'appareil de chaque enfant.

1. Va sur https://console.firebase.google.com et crée un projet (Google Analytics n'est pas nécessaire).
2. **Firestore Database** : crée la base en mode production, région `europe-west1` (Belgique).
3. Onglet **Règles** de Firestore : remplace tout par le contenu du fichier `firestore.rules`, puis publie.
4. **Authentication** : active « Adresse e-mail/Mot de passe », puis ajoute un utilisateur dans l'onglet Utilisateurs. C'est ton compte prof.
5. Authentication, **Paramètres**, Actions des utilisateurs : décoche la création de compte.
6. **Paramètres du projet** : ajoute une application Web, puis copie `projectId` et `apiKey` dans `js/config.js`. Ces deux valeurs peuvent être publiques, ce sont les règles de l'étape 3 qui protègent les données.

## 3. Publier sur GitHub Pages

1. Crée un compte sur https://github.com, puis un dépôt **public** nommé par exemple `dictees-kezako`.
2. « Add file », « Upload files » : glisse tout le contenu de ce dossier (`index.html`, `assets`, `css`, `js`), puis valide.
3. « Settings », « Pages » : choisis la branche `main`, dossier `/ (root)`, et enregistre.
4. Après une ou deux minutes, l'app est à l'adresse `https://TON-NOM.github.io/dictees-kezako/`.

## 4. Créer la classe et les cartes

1. Ouvre l'app **à son adresse publique**, puis « Espace prof ».
2. Avec le suivi en ligne : connecte-toi dans « Suivi », puis clique sur « Créer ma classe » dans « QR code et réglages ».
3. Dans « Élèves et cartes », écris un prénom par ligne (« Léa D. » et « Léa M. » si deux enfants ont le même). L'app crée un code secret pour chacun.
4. **Sauvegarde la liste** sur ton ordinateur. C'est le seul endroit où les codes sont reliés aux prénoms. Pour voir les prénoms sur un autre appareil, recharge-la dans cet onglet.
5. Imprime les cartes et donne la sienne à chaque élève. Son QR code remplit le code tout seul.
6. Pour tes feuilles de devoirs, prends le QR code de l'année dans « QR code et réglages » : il est le même pour tous. L'enfant tape son code une seule fois par appareil.

**Teste une carte avec ton téléphone avant de les distribuer.**

## Pendant l'année

- **Changer les dates** : Espace prof, Calendrier. Glisse une dictée sur un autre jour, ou touche-la pour la régler ou décaler toute la suite d'une semaine.
- **Ouverture aux élèves** : chaque dictée s'ouvre 7 jours avant sa date. Le délai se change sous le calendrier. En touchant une dictée, tu peux aussi l'ouvrir tout de suite ou la fermer.
- **Sans suivi en ligne**, le calendrier ne vaut que pour ton appareil. Pour toute la classe, modifie `CALENDRIER` dans `js/mots.js` et `joursAvant` dans `js/config.js`, puis renvoie les fichiers sur GitHub.
- **Grosses dictées de révision** : Espace prof, Révisions. Choisis 3 mots dans chacune des 5 dictées précédentes : ce sont les mots de l'aide pendant la dictée. Les exercices et les jeux reprennent tous les mots des 5 dictées, 15 par séance d'exercices (10 de tes mots et 5 autres). Tes mots choisis reviennent aussi plus souvent dans les jeux. Rien ne les signale aux élèves. Sans suivi en ligne, ce choix ne vaut que pour ton appareil : pour toute la classe, modifie `REVISIONS` dans `js/mots.js` et renvoie le fichier sur GitHub.
- **Changer un mot ou une phrase** : `js/mots.js`, une ligne par mot.
- **Aide pendant la dictée officielle** : Espace prof, Dictée en classe. L'élève écrit sur sa feuille et la tablette dicte les mots (prévois un casque). Quatre niveaux :
  1. le mot entier reste affiché ;
  2. le mot entier s'affiche 5 secondes, puis il faut attendre avant de le revoir (15 secondes, réglable de 10 à 60) ;
  3. seules les lettres difficiles sont affichées. Elles sont soulignées dans la liste avant de lancer ;
  4. seulement une case vide par lettre.

  Ton code est nécessaire pour fermer l'aide.
- **Changer une définition des mots croisés** : `js/definitions.js`, une ligne par mot. Un mot sans définition n'est pas utilisé.
- **Visite guidée** : elle se lance à la première connexion d'un élève. Pour la revoir : bouton des réglages, en haut à droite de l'accueil.
- **Après correction** : Espace prof, Suivi, colonne « Sur feuille ». Touche « Encoder » puis les mots ratés : l'élève les retrouve dans ses mots à revoir.

L'ouverture des dictées dépend de la date de l'appareil. Un enfant qui change la date de sa tablette, ou qui sait lire le code de la page, peut donc voir une dictée plus tôt.

## Vie privée

- En ligne, il n'y a que des codes (« renard-4827 ») et des résultats, jamais de prénom.
- Les prénoms restent sur l'appareil de l'enfant et sur le tien.
- Sans carte, un enfant peut jouer, mais rien n'est envoyé en ligne.
- Celui qui a la carte d'un enfant peut voir ses résultats. Carte perdue : efface l'élève dans « Suivi », puis recrée-lui un code (ses résultats en ligne repartent de zéro).
- Comme toi, tu peux relier un code à un enfant, le RGPD s'applique toujours. Informe ta direction et les parents ; c'est beaucoup plus simple à expliquer sans prénom en ligne.
- En fin d'année, efface les élèves dans l'onglet Suivi.



