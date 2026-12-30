// LISTE DES CHAPITRES (3e année) : une ligne = un chapitre.
//   matière | titre | image (un émoji ou quelques signes) | lien LearningApps, ou simplement le nom du chapitre dans nos fichiers
// Pour ajouter un chapitre : copie une ligne et modifie-la.
// Pour le verrouiller quelques jours, utilise plutôt l'espace prof du site.
// N'utilise pas le caractère ` (accent grave seul) dans les titres.
const CHAPITRES = `
Nombres et opérations | Les nombres de 0 à 20 | 0 → 20 | https://learningapps.org/watch?v=pipyf5fac23
Nombres et opérations | Compter par 2, 5 et 10 | 2 4 6 | https://learningapps.org/watch?v=p3kjqscna23
Nombres et opérations | Nombres pairs et impairs | 2 ≠ 3 | pair
Nombres et opérations | Les nombres jusqu'à 100 | 100 | https://learningapps.org/watch?v=ptp56k2q523
Nombres et opérations | Le tapis de 100 | ▦ 100 | c4
Nombres et opérations | Centaine dizaine unité | C D U | https://learningapps.org/watch?v=pnj7aaj9k23
Nombres et opérations | Additions jusqu'à 100 | + | https://learningapps.org/watch?v=pwaj557e523
Nombres et opérations | Calcul jusqu'à 100 - soustractions | 62 − 7 | https://learningapps.org/watch?v=p5f5n5ebj23
Nombres et opérations | L'addition écrite | + ▁ | c7
Nombres et opérations | Choisir la bonne opération | + − × | https://learningapps.org/watch?v=pvrhi2kq223
Nombres et opérations | Les nombres jusqu'à 1000 | 1000 | https://learningapps.org/watch?v=pgtixbnyj23
Nombres et opérations | La soustraction | − | https://learningapps.org/watch?v=po3zx746323
Nombres et opérations | La soustraction écrite | − ▁ | c11
Nombres et opérations | Multiplier par 10, 100, 1000 et Diviser par 10, 100 | × 10 | https://learningapps.org/watch?v=pubeovcun25
Nombres et opérations | Diviser par 10 | : 10 | c13
Nombres et opérations | Multiplier par 4 et par 8 | × 4 × 8 | c14
Nombres et opérations | Diviser par 4 | : 4 | c15
Nombres et opérations | Multiplier par 20 | × 20 | c16
Nombres et opérations | Décomposer pour multiplier | 6 × 14 | https://learningapps.org/watch?v=pvwr9tjdj23
Nombres et opérations | Les opérateurs | → + 5 | c18
Nombres et opérations | L'égalité et les parenthèses | ( ) = | c19
Nombres et opérations | Calculer facilement et vérifier | ✔️ | c20
Nombres et opérations | Situer des nombres sur une droite | ⟷ | https://learningapps.org/watch?v=pjop83gfj23
Nombres et opérations | Les suites de nombres | 3 6 9 … | c22
Nombres et opérations | Les zéros | 0 | https://learningapps.org/watch?v=ptktxxcot25
Nombres et opérations | Unité de mille centaine dizaine unité (notion) | UM | https://learningapps.org/watch?v=pak9cvvoa25
Nombres et opérations | Unités de mille - Centaine - Dizaine - Unités | UM C D U | https://learningapps.org/watch?v=p1g1arn9j23
Nombres et opérations | Dictée de nombres : jusqu'à 10 | 👂 10 | https://learningapps.org/watch?v=prcc6etmt25
Nombres et opérations | Dictée de nombres : jusqu'à 20 | 👂 20 | https://learningapps.org/watch?v=pe5uxx12j25
Nombres et opérations | Dictée de nombres : jusqu'à 100 | 👂 100 | https://learningapps.org/watch?v=pmeik6n9525
Nombres et opérations | Dictée de nombres : jusqu'à 1000 | 👂 1000 | https://learningapps.org/watch?v=p1ter3d9325
Nombres et opérations | Dictée de nombres : jusqu'à 10 000 | 👂 10 000 | https://learningapps.org/watch?v=pm5g7v9qk25
Nombres et opérations | Dictée de nombres : jusqu'à 100 000 | 👂 100 000 | https://learningapps.org/watch?v=pex5yx06225

Grandeurs et mesures | Les heures pleines | 🕒 | https://learningapps.org/watch?v=p2ai5bsft23
Grandeurs et mesures | La demi-heure | 🕝 | https://learningapps.org/watch?v=puc25e9k523
Grandeurs et mesures | Le quart d'heure | ¼ h | https://learningapps.org/watch?v=ps1jv9du523
Grandeurs et mesures | Les minutes | 8:25 | https://learningapps.org/watch?v=pajtd5ua323
Grandeurs et mesures | Les heures - mélanges | 🕒 🕝 | https://learningapps.org/watch?v=p9retee8523
Grandeurs et mesures | Les durées | ⏳ | c27
Grandeurs et mesures | Les différentes grandeurs | m kg L | c28
Grandeurs et mesures | Les longueurs | 📏 | c29
Grandeurs et mesures | Les capacités | 🥛 | c30
Grandeurs et mesures | Les masses | ⚖️ | c31
Grandeurs et mesures | Le périmètre | ▭ cm | https://learningapps.org/watch?v=p4f4v21d525
Grandeurs et mesures | L'aire | ▦ | c33
Grandeurs et mesures | Les euros | 💶 | c34

Tables | La table de 2 | × 2 | https://learningapps.org/watch?v=pzaxze9xn23
Tables | La table de 5 | × 5 | https://learningapps.org/watch?v=pns1com3a23
Tables | La table de 10 | × 10 | https://learningapps.org/watch?v=pyo3bgz1k23
Tables | La table de 4 | × 4 | https://learningapps.org/watch?v=pmxrecia523
Tables | La table de 3 | × 3 | https://learningapps.org/watch?v=pndgck8ak23
Tables | La table de 6 | × 6 | https://learningapps.org/watch?v=p0pn6sgqc23
Tables | Récap - Table de 2, de 5, de 10, de 4, de 3 et de 6 | 2 → 10 | https://learningapps.org/watch?v=phyiyco1n23
Tables | La table de 7 | × 7 | https://learningapps.org/watch?v=pd3gt26at23
Tables | La table de 8 | × 8 | https://learningapps.org/watch?v=pnv3n9i0523
Tables | La table de 9 | × 9 | https://learningapps.org/watch?v=pybjqn01523

Fractions | Une fraction c'est quoi ? | 🍕 | https://learningapps.org/watch?v=pg5t2y9en23
Fractions | Fraction d'une forme et d'un segment | ¼ ▲ | https://learningapps.org/watch?v=pfwj6i42a23
Fractions | Les fractions égales ou plus petites que l'unité | = 1 | https://learningapps.org/watch?v=puhf3509n23
Fractions | Comparer les fractions | ½ > ¼ | https://learningapps.org/watch?v=pqgbt7gij23
Fractions | La moitié et le double | ½ | https://learningapps.org/watch?v=pmh3s403c23

Géométrie | La latte et l'équerre | 📐 | c46
Géométrie | Les types de lignes | ∥ ⊥ | https://learningapps.org/watch?v=peoswmtpc24
Géométrie | Les angles | ∠ | https://learningapps.org/watch?v=pkdduex2c24
Géométrie | Les triangles | 🔺 | https://learningapps.org/watch?v=pjewocoak24
Géométrie | Les quadrilatères | 🟦 | https://learningapps.org/watch?v=p34vh3vvc24
Géométrie | Le cercle | ◯ | c51
Géométrie | Les diagonales et les médianes | ⊠ | c52
Géométrie | Le quadrillage | ▦ | https://learningapps.org/watch?v=pzihixz9t24
Géométrie | Les solides | 🧊 | https://learningapps.org/watch?v=p4p9k0yya24
Géométrie | Se repérer dans l'espace | 🧭 | c55
Géométrie | Les transformations | 🦋 | c56

Problèmes | Les achats et l'argent | 🛒 | c57
Problèmes | Tableaux et schémas | 📊 | c58
Problèmes | Mesures et grandeurs | 📏 ? | c59
Problèmes | Logique et raisonnement | 🕵️ | c60
Problèmes | Les ensembles | ◎ | c61
Problèmes | La proportionnalité | ×2 ×2 | c62

Conjugaison | Les pronoms personnels | je tu il | https://learningapps.org/watch?v=prcveqrfa23
Conjugaison | Les trois temps de la phrase | ⏪ ⏩ | https://learningapps.org/watch?v=p0y759i4t23
Conjugaison | Les verbes | courir | https://learningapps.org/watch?v=p78imy6w223
Conjugaison | Les verbes - infinitif | (-er) | https://learningapps.org/watch?v=p2mduxfan23
Conjugaison | Les verbes - les trois groupes | -er -ir | https://learningapps.org/watch?v=pknow2xj323
Conjugaison | Indicatif présent | je lis | https://learningapps.org/watch?v=p19f4pe3523
Conjugaison | Indicatif présent - Verbe en CER et GER | nager | https://learningapps.org/watch?v=p4oq9i4i224
Conjugaison | Indicatif présent - Verbe pouvoir et vouloir | je peux | https://learningapps.org/watch?v=p5bn6zosk24
Conjugaison | Indicatif présent - Verbe faire et dire | je fais | https://learningapps.org/watch?v=pf2fo30za24
Conjugaison | Avoir et être | être | https://learningapps.org/watch?v=p5y66646523
Conjugaison | Indicatif présent - Verbe aller et le futur proche | je vais | https://learningapps.org/watch?v=pkff5km0a24
Conjugaison | Futur simple | je ferai | https://learningapps.org/watch?v=prpvoztb323
Conjugaison | Le passé composé | j'ai lu | c74
Conjugaison | Le verbe et son sujet | ils -ent | c75

Grammaire | La phrase | Abc. | https://learningapps.org/watch?v=ppjkntyn323
Grammaire | La ponctuation | . ? ! | https://learningapps.org/watch?v=pr2txcztj24
Grammaire | Les types de phrases | ! ? | https://learningapps.org/watch?v=p0ytdxr5j23
Grammaire | La phrase interrogative | ? | https://learningapps.org/watch?v=pg9gpueyn23
Grammaire | Les formes de phrase | oui non | https://learningapps.org/watch?v=p36uyswmc23
Grammaire | Nom commun et nom propre | Léa 🐶 | https://learningapps.org/watch?v=pngy1m46c23
Grammaire | Les déterminants | le un mon | c82
Grammaire | Le sujet | Qui ? | https://learningapps.org/watch?v=poar57zgt23
Grammaire | Les adjectifs | 🎨 | c84
Grammaire | Le prédicat | 👉 | c85

Orthographe | Les accents | é è ê | c86
Orthographe | Le pluriel des noms | -s -x | https://learningapps.org/watch?v=p735u3uya23
Orthographe | Le féminin des adjectifs | -e | c88
Orthographe | C ou ç | c ç | https://learningapps.org/watch?v=put3kftka23
Orthographe | G, GE ou GU | g ge gu | c90
Orthographe | S ou SS | s ss | https://learningapps.org/watch?v=picqwrxst23
Orthographe | M devant m, b, p | mb mp | c92
Orthographe | EIL ou EILLE | 🐝 | c93
Orthographe | A ou à | a à | c94

Vocabulaire | Sens propre et sens figuré | 💡 | https://learningapps.org/watch?v=pu3u3bbdk25
Vocabulaire | Les champs lexicaux | 🌊 | c96
Vocabulaire | Les familles de mots | 👨‍👩‍👧 | c97
Vocabulaire | Synonyme et antonyme | = ≠ | https://learningapps.org/watch?v=p2rus58b525
Vocabulaire | Les homographes | 🍦 🪞 | c99
Vocabulaire | Les mots d'un thème | 🧺 | c100
Vocabulaire | Expressions et proverbes | 📜 | c101

Savoir lire | Le livre et le texte | 📕 | c102
Savoir lire | Lire un conte | 🧚 | c103
Savoir lire | Lire une histoire | 🐻 | c104
Savoir lire | Lire une description, un poème | 🎨 | c105
Savoir lire | Lire une recette, une affiche, une règle | 📋 | c106
Savoir lire | Les messages et les médias | 📢 | c107
Savoir lire | Comprendre une consigne | ✏️ | c108
Savoir lire | Inférence | 🔎 | https://learningapps.org/watch?v=p5v2a60gk26
Savoir lire | Bien lire à voix haute | 🗣️ | c110
Savoir lire | Mes stratégies de lecteur | 🆘 | c111

Savoir écrire | Préparer son écrit | 💡 | c112
Savoir écrire | Le compte rendu | 📝 | c113
Savoir écrire | Raconter une histoire | 🐉 | c114
Savoir écrire | Le portrait | 👤 | c115
Savoir écrire | Le poème | 🎵 | c116
Savoir écrire | Acrostiche et calligramme | 🔠 | c117
Savoir écrire | Le carnet d'expériences | 🧪 | c118
Savoir écrire | Le règlement de la classe | ⚖️ | c119
Savoir écrire | Les accords dans mes textes | 🔗 | c120
Savoir écrire | Améliorer un texte | ✨ | c121
Savoir écrire | Préparer le VOB | 🔒 | c122
Savoir écrire | Écrire pour réfléchir | 📓 | c123

Savoir parler | Raconter une histoire | 🎭 | c124
Savoir parler | Réciter | 🎤 | c125
Savoir parler | Donner son avis | 💭 | c126
Savoir parler | Se présenter | 🙋 | c127
Savoir parler | Les règles et le vote | 🗳️ | c128
Savoir parler | Présenter un exposé | 📊 | c129
Savoir parler | Échanger avec les autres | ✋ | c130

Savoir écouter | Écouter un conte | 🌧️ | c131
Savoir écouter | Écouter un documentaire | 🎬 | c132
Savoir écouter | Écouter une consigne | 👂 | c133
Savoir écouter | Écouter un règlement | 🚦 | c134
Savoir écouter | Qui parle ? À qui ? | 🗣️ | c135
Savoir écouter | Retenir un message | 📮 | c136
Savoir écouter | Bien écouter | 🎧 | c137

Sciences | La démarche scientifique | 🧪 | c138
Sciences | Le cycle de l'eau domestique | 🚰 | c139
Sciences | Les 5 sens | 👁️ 👂 | c140
Sciences | La lumière | 🔦 | c141
Sciences | Le son | 🔔 | c142
Sciences | La plante verte | 🌱 | c143

Histoire | La ligne du temps | 🕰️ | c144
Histoire | La Première Guerre mondiale | 1914 | c145
Histoire | La Deuxième Guerre mondiale | 1940 | c146
Histoire | La conquête spatiale | 🚀 | c147
Histoire | La vie avant et maintenant | 📻 | c148
Histoire | Les traces du passé | 🏺 | c149

Géographie | Campagne, ville, industrie | 🏘️ | c150
Géographie | La ligne d'horizon | 🌅 | c151
Géographie | Le paysage plan par plan | ⛰️ | c152
Géographie | Vue du sol, vue du ciel | 🛩️ | c153
Géographie | Naturel ou aménagé | 🌲 | c154
// Géographie | Ma commune | 📍 | c155

Économie et société | Biens, services, besoins et envies | 🍎 🎁 | https://learningapps.org/watch?v=py8eq12ra26
Économie et société | Le prix | 🏷️ | c157
Économie et société | La publicité | 📺 | c158
Économie et société | Bien communiquer | 📨 | c159

Arts et culture | Lieux culturels et patrimoine | 🏰 | c160
Arts et culture | Le rythme et la musique | 🎻 | c161
Arts et culture | La voix et le corps | 🤸 | c162
Arts et culture | Couleurs, formes et matériaux | 🎨 | c163
Arts et culture | Observer une œuvre | 🖼️ | c164
Arts et culture | Créer et présenter | ✂️ | c165

Technique et numérique | L'horticulture | 🪴 | c166
Technique et numérique | Chercher sur Internet | 🌐 | c167
Technique et numérique | Créer sur l'ordinateur | 🖱️ | c168
`;

// Collections de moins de 5 jeux : l'objectif de l'espace prof s'y adapte (identifiant : nombre de jeux).
const PETITS = {"pak9cvvoa25":3,"ptktxxcot25":4,"prcc6etmt25":2,"pyo3bgz1k23":4,"picqwrxst23":2,"put3kftka23":1};
