import type { CategoryCopyOverrides, ToolCopyOverrides } from './types';

export const categoriesFr: CategoryCopyOverrides = {
  json: {
    blurb: 'Lisez, vérifiez, réparez, comparez et remodelez du JSON sans quitter la page.',
  },
  jwt: {
    blurb: 'Lisez ce qu’un jeton déclare, et vérifiez qu’il a bien été signé.',
  },
  text: {
    name: 'Texte',
    blurb: 'Mesurer un écrit, et le remettre au propre.',
  },
  encode: {
    name: 'Encodage',
    blurb: 'Mettez textes, fichiers et URL sous une forme sûre à transmettre, et relisez-les.',
  },
};

/**
 * French puts the format after the noun — "Formateur JSON" — which is also the
 * word order people type. `splitName` finds no category prefix and renders the
 * name whole, which is correct here rather than a fallback.
 */
export const toolsFr: ToolCopyOverrides = {
  'json-formatter': {
    name: 'Formateur JSON',
    tagline: 'Mettez en forme une réponse illisible, ou minifiez-la',
    does: ['Mise en forme', 'Minifier sur une ligne', 'Trier les clés', 'Indentation 2 / 4 / tab'],
    title: 'Formateur JSON — mettre en forme et minifier',
    description:
      'Formateur et minifieur JSON gratuit. Indentation au choix, compactage sur une ligne, tri des clés. Tourne dans votre navigateur.',
    overview:
      'Un formateur et un minifieur JSON en un. Mettez en forme avec deux, trois ou quatre espaces ou des tabulations, compactez le document sur une seule ligne, ou triez alphabétiquement les clés de chaque objet pour que deux fichiers se comparent proprement dans le contrôle de version. Le résultat se met à jour pendant que vous tapez, et le document n’est jamais envoyé.',
    faqs: [
      {
        q: 'Quelle différence entre mettre en forme et minifier du JSON ?',
        a: 'La mise en forme ajoute indentation et sauts de ligne pour rendre la structure lisible. La minification retire chaque octet d’espace blanc optionnel, ce que vous voulez avant de mettre du JSON dans une variable d’environnement, une URL ou sur le réseau. Les deux produisent les mêmes données.',
      },
      {
        q: 'Pourquoi voudrais-je trier les clés ?',
        a: 'Deux documents qui décrivent la même chose mais listent leurs clés dans un ordre différent produisent un diff textuel bruyant. Trier les clés alphabétiquement les rend identiques octet pour octet là où ils concordent, si bien que seuls les vrais changements apparaissent dans le contrôle de version.',
      },
      {
        q: 'Gère-t-il de très gros fichiers ?',
        a: 'Oui. L’analyse et la mise en forme tournent dans un Web Worker, si bien que des documents de plusieurs mégaoctets se reformatent sans que la page cesse de répondre pendant que vous tapez.',
      },
      {
        q: 'Mon JSON est-il envoyé à un serveur ?',
        a: 'Jamais. Le formateur est du JavaScript qui tourne dans votre propre onglet et il n’y a aucun backend vers lequel envoyer quoi que ce soit. Il continue de fonctionner réseau débranché.',
      },
    ],
    keywords: [
      'formateur json',
      'formater json en ligne',
      'json formatter français',
      'minifier json',
      'embellir json',
      'formateur json gratuit',
      'formater json sans téléverser',
    ],
  },

  'json-viewer': {
    name: 'Visionneuse JSON',
    tagline: 'Explorez une charge utile trop grosse pour être parcourue',
    does: [
      'Arbre repliable',
      'Rechercher clés et valeurs',
      'Copier n’importe quel chemin',
      'Encaisse 100 000+ nœuds',
    ],
    title: 'Visionneuse JSON — arbre repliable avec recherche',
    description:
      'Visionneuse JSON gratuite. Explorez tout document en arbre repliable et coloré, cherchez clés et valeurs, copiez des chemins. Dans votre navigateur.',
    overview:
      'Une visionneuse JSON qui transforme un mur de texte en une structure lisible. Collez une réponse d’API, un fichier de configuration ou une ligne de log et explorez-la sous forme d’arbre repliable — coloré par type, cherchable par clé ou par valeur, chaque chemin à un clic de votre presse-papiers. Rien n’est envoyé : le document est analysé dans cet onglet.',
    faqs: [
      {
        q: 'Est-il sûr de coller des données de production dans cette visionneuse JSON ?',
        a: 'Oui. Le document ne quitte jamais votre navigateur. Il n’y a pas d’envoi, pas d’analyse côté serveur et aucune requête qui transporterait vos données — vous pouvez vous déconnecter du réseau et la visionneuse fonctionne toujours. Ouvrez le panneau Réseau de votre navigateur pendant que vous l’utilisez et vous verrez que rien de l’éditeur n’est envoyé où que ce soit.',
      },
      {
        q: 'Quelle taille de fichier JSON peut-elle ouvrir ?',
        a: 'Les documents de plusieurs mégaoctets ne posent pas de problème. L’analyse tourne dans un Web Worker si bien que la page ne se fige jamais, et seules les lignes de l’arbre actuellement à l’écran sont rendues, si bien que des documents comptant des centaines de milliers de nœuds restent fluides à parcourir.',
      },
      {
        q: 'Comment copier le chemin vers une valeur ?',
        a: 'Survolez n’importe quelle ligne et cliquez sur le bouton de chemin. Vous obtenez le chemin complet vers cette valeur, prêt à coller dans votre code ou dans une expression jq.',
      },
      {
        q: 'Est-ce payant ou faut-il un compte ?',
        a: 'Non. Chaque outil d’UtilDock est gratuit, sans publicité, sans inscription et sans limite d’usage.',
      },
    ],
    keywords: [
      'visionneuse json',
      'visualiser json en ligne',
      'json viewer français',
      'explorateur json',
      'visionneuse json en ligne gratuite',
      'ouvrir un gros fichier json',
    ],
  },

  'json-validator': {
    name: 'Validateur JSON',
    tagline: 'Trouvez la ligne exacte que quelque chose rejette',
    does: ['Ligne et colonne exactes', 'JSON Schema 2020-12 / 2019-09 / 07', 'Aller à chaque erreur'],
    title: 'Validateur JSON — erreurs de syntaxe et de schéma',
    description:
      'Validateur JSON gratuit. Ligne et colonne exactes de toute erreur de syntaxe, et vérification par JSON Schema. Dans votre navigateur.',
    overview:
      'Un validateur JSON qui vous dit où est le problème, pas seulement qu’il y en a un. Chaque erreur de syntaxe est signalée avec sa ligne et sa colonne exactes et soulignée dans l’éditeur. Activez la vérification de schéma et la forme de vos données est validée aussi, par rapport à JSON Schema draft 2020-12, 2019-09 ou 07. Le document comme le schéma restent dans cet onglet.',
    faqs: [
      {
        q: 'Pourquoi mon JSON est-il invalide alors qu’il a l’air correct ?',
        a: 'Les causes habituelles sont des clés ou des chaînes entre apostrophes plutôt que guillemets doubles, une clé sans guillemets, une virgule manquante, ou un saut de ligne ou une barre oblique inverse non échappés dans une chaîne. Le validateur indique la ligne et la colonne exactes pour voir de quoi il s’agit.',
      },
      {
        q: 'Quels drafts de JSON Schema sont pris en charge ?',
        a: 'Les drafts 2020-12, 2019-09 et 07, y compris les mots-clés de format standard comme date-time, email et uri. Chaque violation est listée avec son chemin, et cliquer dessus y amène dans le document.',
      },
      {
        q: 'Mes données ou mon schéma sont-ils envoyés quelque part ?',
        a: 'Non. La validation tourne comme du JavaScript dans votre propre onglet, si bien qu’une charge utile de production ou un schéma interne ne quitte jamais votre machine. Il n’existe aucun serveur qui pourrait les recevoir.',
      },
      {
        q: 'Peut-il valider du JSON Lines ou du JSON avec commentaires ?',
        a: 'Commentaires et virgules finales : oui. Le document est vérifié, on vous signale qu’il n’est pas du JSON strict et un bouton les supprime. JSON Lines n’est pas encore pris en charge.',
      },
    ],
    keywords: [
      'validateur json',
      'valider json en ligne',
      'json schema validator',
      'vérifier syntaxe json',
      'validateur json en ligne gratuit',
      'validateur json schema en ligne',
    ],
  },

  'json-fix': {
    name: 'Réparateur JSON',
    tagline: 'Réparez un JSON cassé et voyez chaque modification',
    does: ['Guillemets et virgules', 'Clés sans guillemets', 'Littéraux Python', 'Chaque modification listée'],
    title: 'Réparer un JSON — corriger un JSON invalide',
    description:
      'Réparez un JSON gratuitement : guillemets, virgules, clés et crochets non fermés, avec chaque modification listée. Dans votre navigateur.',
    overview:
      'Un réparateur JSON qui montre ce qu’il fait. Collez un document impossible à analyser et la version corrigée apparaît à côté, avec la liste de chaque modification, sa ligne et une marque sur tout ce qu’il a fallu supposer. Si le document ne peut pas être suivi, rien n’est modifié et l’endroit du problème vous est indiqué. La réparation tourne dans cet onglet : le document n’est jamais envoyé.',
    faqs: [
      {
        q: 'Quelles erreurs JSON peut-il corriger ?',
        a: 'Les guillemets simples ou typographiques, les clés et le texte sans guillemets, les virgules et deux-points manquants, les virgules doublées, ainsi que True, False et None de Python. Il échappe aussi les sauts de ligne, tabulations et barres obliques inverses isolées dans les chaînes, réécrit des nombres comme .5 ou +1, remplace NaN, Infinity et undefined par null et ferme les crochets et accolades restés ouverts à la fin du document.',
      },
      {
        q: 'Que ne peut-il pas corriger ?',
        a: 'En général, un guillemet manquant, une clé sans valeur, des crochets qui ne correspondent pas, ou ce qui est extérieur au document : un bloc de code Markdown, un appel de fonction autour, une seconde valeur JSON à la suite. Dans ces cas, il ne change rien et indique la ligne et la colonne où il s’est arrêté.',
      },
      {
        q: 'Puis-je me fier au JSON réparé ?',
        a: 'Le résultat s’analyse toujours, mais cela ne prouve pas qu’il dise ce que l’auteur voulait. Les modifications qui reposent sur une supposition sont signalées : vérifiez-les d’abord. Deux erreurs passent facilement inaperçues : des guillemets non échappés dans une chaîne peuvent être lus comme le début d’une nouvelle clé, et un chemin Windows comme C:\\temp contient déjà un échappement légal, \\t, qui reste donc une tabulation.',
      },
      {
        q: 'Que deviennent les commentaires et les virgules finales ?',
        a: 'Ils sont retirés du résultat et comptés, car le JSON strict n’admet ni les uns ni les autres. Désactivez « Rendre strict » pour les conserver, par exemple dans un tsconfig.json.',
      },
      {
        q: 'Mon JSON est-il envoyé quelque part pour être réparé ?',
        a: 'Non. La réparation est un ensemble de règles fixes en JavaScript qui tourne dans votre propre onglet. Aucun serveur ni modèle d’IA n’intervient, et elle fonctionne réseau débranché.',
      },
    ],
    keywords: [
      'réparer json',
      'corriger json',
      'réparer json en ligne',
      'corriger json invalide',
      'json repair',
      'réparateur json',
      'fix json',
    ],
  },

  'json-diff': {
    name: 'Comparateur JSON',
    tagline: 'Voyez ce qui a vraiment changé entre deux documents',
    does: [
      'Comparaison structurelle',
      'Ignore l’ordre des clés',
      'Apparie les éléments par id',
      'Côte à côte',
    ],
    title: 'Comparer JSON — différences entre deux documents',
    description:
      'Comparateur JSON gratuit. Deux documents côte à côte : ajouts, suppressions et valeurs modifiées en couleur. Dans votre navigateur.',
    overview:
      'Un comparateur JSON dans lequel vous pouvez éditer. Les deux documents sont côte à côte, en éditeurs vivants, avec la différence dessinée entre eux : le rouge marque ce que seul JSON 1 possède, le vert ce que seul JSON 2 possède, et les flèches de la couture copient un bloc dans les deux sens, de sorte que vous réconciliez la paire en la lisant. Aucun côté n’est la référence. Et comme le verdict est structurel plutôt que textuel, des clés réordonnées et une indentation différente ne comptent jamais comme des changements.',
    faqs: [
      {
        q: 'Quelle différence entre un diff JSON et un diff textuel ?',
        a: 'Un diff textuel compare des caractères, si bien que reformater un fichier ou réordonner ses clés apparaît comme des centaines de changements. Cet outil analyse d’abord les deux documents et compare les valeurs, si bien que seules les différences qui changent ce que le JSON signifie sont signalées.',
      },
      {
        q: 'Comment les tableaux sont-ils comparés ?',
        a: 'Les éléments sont appariés par identité lorsqu’il en existe une — un champ id, key, uuid ou name. Insérer un élément au début signale donc un seul ajout au lieu de réécrire tous les éléments suivants, et les éléments qui n’ont fait que se déplacer sont signalés comme des déplacements.',
      },
      {
        q: 'L’ordre des clés ou la mise en forme affectent-ils le résultat ?',
        a: 'Non. L’ordre des clés, l’indentation et les espaces en fin de ligne sont ignorés. Deux documents qui ne diffèrent que par la mise en forme sont comparés comme identiques.',
      },
      {
        q: 'Les deux documents sont-ils envoyés quelque part ?',
        a: 'Non. Les deux sont analysés et comparés dans un Web Worker à l’intérieur de cet onglet. Rien n’est envoyé à un serveur, ce qui compte quand vous comparez deux charges utiles de production.',
      },
    ],
    keywords: [
      'comparer json',
      'comparateur json',
      'json diff en ligne',
      'différence entre deux json',
      'comparer deux fichiers json',
      'json diff en ligne gratuit',
    ],
  },

  'json-csv': {
    name: 'Convertisseur JSON CSV',
    tagline: 'Convertissez du JSON en CSV, ou du CSV en JSON',
    does: ['Dans les deux sens', 'Objets imbriqués aplatis', 'Nombres exacts', 'Virgule, point-virgule ou tabulation'],
    title: 'Convertir JSON en CSV, et CSV en JSON',
    description:
      'Convertissez JSON en CSV et CSV en JSON gratuitement. Objets imbriqués aplatis, nombres longs et zéros initiaux conservés. Dans votre navigateur.',
    overview:
      'Un convertisseur qui fonctionne dans les deux sens et ne modifie pas vos données en silence. Le JSON devient un tableau avec une ligne par objet, et un fichier CSV une liste d’objets. Les identifiants longs gardent tous leurs chiffres, les zéros initiaux restent, et ce qu’il a fallu renommer ou ignorer est indiqué avec le résultat. La conversion tourne dans cet onglet : le document n’est jamais envoyé.',
    faqs: [
      {
        q: 'Comment un JSON imbriqué est-il converti en CSV ?',
        a: 'Les objets imbriqués sont aplatis en colonnes à points : {"customer": {"city": "Paris"}} devient une colonne nommée customer.city. Une liste dans une ligne est écrite en JSON dans une seule cellule. Chaque clé présente dans au moins un objet a sa colonne, dans l’ordre de première apparition.',
      },
      {
        q: 'Les nombres longs ou les zéros initiaux sont-ils modifiés ?',
        a: 'Non. Les nombres du JSON sont recopiés chiffre par chiffre. Depuis un CSV, une colonne ne devient numérique que si toutes ses cellules remplies sont des nombres qui peuvent être réécrits à l’identique. Une colonne contenant 007, +91, 1.50, 1e5 ou un entier trop grand pour JavaScript reste du texte. Vous pouvez aussi désactiver la détection des types.',
      },
      {
        q: 'Que perd-on dans la conversion ?',
        a: 'Un CSV ne peut pas indiquer le type d’une valeur. Null, une chaîne vide et une clé absente deviennent tous une cellule vide, et le texte "5" ressemble au nombre 5. Au retour en JSON, les colonnes à points restent des clés plates comme customer.city, et les listes restent du texte.',
      },
      {
        q: 'Que se passe-t-il avec un fichier CSV mal formé ?',
        a: 'Les lignes trop courtes n’ont pas les clés manquantes, et les cellules en trop reçoivent leurs propres colonnes. Les noms de colonnes en double ou vides sont remplacés, et les lignes vides sont ignorées. Tout cela est signalé au-dessus du résultat. Une cellule dont le guillemet n’est jamais fermé est une erreur, affichée avec sa ligne et sa colonne.',
      },
      {
        q: 'Peut-on ouvrir le CSV sans risque dans Excel ou un autre tableur ?',
        a: 'Une cellule qui commence par =, +, - ou @ peut s’exécuter comme une formule. Le convertisseur vous prévient quand il trouve un tel texte, et « Neutraliser les formules » place une apostrophe devant. Excel arrondit aussi les nombres de plus de 15 chiffres et supprime les zéros initiaux quand il ouvre directement un CSV. Pour l’éviter, importez le fichier, choisissez UTF-8 et mettez ces colonnes au format texte.',
      },
      {
        q: 'Mes données sont-elles envoyées ?',
        a: 'Non. La conversion est du JavaScript exécuté dans un Web Worker, dans votre propre onglet. Aucun serveur n’intervient, et elle fonctionne réseau débranché.',
      },
    ],
    keywords: [
      'json en csv',
      'csv en json',
      'convertir json en csv',
      'convertir csv en json',
      'convertisseur json csv',
      'json to csv',
    ],
  },

  'json-typescript': {
    name: 'Convertisseur JSON TypeScript',
    tagline: 'Transformez un document JSON en types TypeScript',
    does: ['Interfaces ou types', 'Clés optionnelles', 'Unions et null', 'Formes identiques regroupées'],
    title: 'Convertir JSON en TypeScript — interfaces',
    description:
      'Convertissez JSON en TypeScript gratuitement : interfaces ou types, clés optionnelles, unions et noms lisibles. Dans votre navigateur.',
    overview:
      'Collez un document JSON, comme la réponse d’une API, et obtenez ses déclarations TypeScript pendant que vous tapez. Chaque objet imbriqué reçoit un type nommé, les objets d’une liste sont fusionnés en un seul, et une clé que seuls certains possèdent est marquée optionnelle. Les types disent ce que le document montre et rien de plus. Ils sont générés dans cet onglet : le document n’est jamais envoyé.',
    faqs: [
      {
        q: 'Comment décide-t-il qu’une clé est optionnelle ?',
        a: 'En comparant les objets trouvés au même endroit, comme les éléments d’une liste. Si l’un d’eux n’a pas une clé qu’un autre possède, la clé reçoit un point d’interrogation. Avec un seul objet, il n’y a rien à comparer : toutes les clés sont donc obligatoires. Un exemple plus long donne de meilleurs types.',
      },
      {
        q: 'Que deviennent null, les listes vides et les objets vides ?',
        a: 'Une valeur parfois null devient une union comme string | null, et une valeur toujours null reçoit le type null. Une liste vide devient unknown[] et un objet vide Record<string, unknown>, car le document ne dit pas ce qu’ils contiendraient. Complétez-les à la main, ou collez un exemple où ils sont remplis.',
      },
      {
        q: 'Comment les types sont-ils nommés ?',
        a: 'D’après la clé sous laquelle ils se trouvent, en PascalCase, avec les éléments d’une liste au singulier quand les règles de l’anglais permettent de le déduire : endpoints contient un Endpoint. Deux objets ayant les mêmes clés et les mêmes types partagent une déclaration : billingAddress et shippingAddress deviennent donc tous deux Address. Un nom déjà pris, ou déjà utilisé par TypeScript comme Date ou Record, est précédé du nom du parent ou suivi d’un numéro.',
      },
      {
        q: 'Que ne peuvent pas me dire les types ?',
        a: 'Tout ce qu’un seul document ne montre pas. En JSON, les dates sont des chaînes et restent string, un champ de statut devient string et non une liste de valeurs permises, et un objet servant de table de correspondance est écrit clé par clé au lieu d’un Record. Les types ne vérifient rien non plus pendant l’exécution de votre programme. Pour vérifier des documents, utilisez un JSON Schema et le validateur.',
      },
      {
        q: 'Faut-il choisir interface ou type ?',
        a: 'Pour décrire du JSON, les deux se valent presque. Une interface peut être étendue et donne des messages d’erreur un peu plus clairs. Un alias de type ne peut pas être complété ailleurs par accident, et il est accepté là où un Record<string, unknown> est attendu. Si votre projet utilise déjà l’un des deux, prenez celui-là.',
      },
      {
        q: 'Mon JSON est-il envoyé ?',
        a: 'Non. Les types sont générés par du JavaScript exécuté dans un Web Worker, dans votre propre onglet. Aucun serveur ni modèle d’IA n’intervient, et cela fonctionne réseau débranché.',
      },
    ],
    keywords: [
      'json en typescript',
      'convertir json en typescript',
      'json to typescript',
      'générer interface typescript depuis json',
      'json vers typescript',
      'json to ts',
    ],
  },

  'json-share': {
    name: 'Partager du JSON',
    tagline: 'Transformez du JSON en lien, avec une phrase secrète si besoin',
    does: ['Rien n’est envoyé', 'Phrase secrète possible', 'Expiration possible', 'Fonctionne hors ligne'],
    title: 'Partager du JSON — envoyer un document par lien',
    description:
      'Partagez du JSON par un lien, gratuitement et sans envoi à un serveur. Phrase secrète et date d’expiration en option. Tout se passe dans votre navigateur.',
    overview:
      'Collez votre JSON, appuyez sur Créer le lien et envoyez le lien à qui en a besoin. Le document voyage dans le lien lui-même : rien n’est envoyé à un serveur. S’il est privé, ajoutez une phrase secrète et, si vous le souhaitez, une date d’expiration.',
    faqs: [
      {
        q: 'Mon JSON est-il stocké sur un serveur ?',
        a: 'Non. Le document est placé dans le lien lui-même, et le navigateur du destinataire l’en ressort. Il ne nous parvient jamais, nous n’avons donc rien à stocker. Vous pouvez couper votre connexion internet et créer un lien quand même.',
      },
      {
        q: 'À quoi sert la phrase secrète ?',
        a: 'Elle verrouille le document avant qu’il entre dans le lien, et le destinataire doit saisir la même phrase pour le voir. Sans elle, toute personne qui obtient le lien peut lire le document. Quelqu’un qui a le lien peut continuer à deviner, une phrase plus longue est donc plus sûre : trois ou quatre mots sans rapport entre eux conviennent bien.',
      },
      {
        q: 'Que se passe-t-il quand un lien expire ?',
        a: 'Cette page ne l’ouvre plus, même avec la bonne phrase secrète. Le lien n’est pas supprimé, et la date est comparée à l’horloge de l’appareil du destinataire : une personne déterminée qui connaît la phrase pourrait donc contourner cette limite. Si vous avez partagé un mot de passe ou une clé, changez-les ensuite.',
      },
      {
        q: 'Puis-je annuler un lien après l’avoir envoyé ?',
        a: 'Non. Nous n’en avons aucune copie, il n’y a donc rien que nous puissions désactiver. Et toute personne qui ouvre le document peut le copier. Si vous pensez vouloir qu’un lien cesse de fonctionner plus tard, fixez une date d’expiration avant de le créer.',
      },
      {
        q: 'Cette page enregistre-t-elle mon JSON ?',
        a: 'Ce que vous saisissez reste dans ce navigateur, pour ne pas le perdre en rechargeant la page. Appuyez sur Effacer pour le retirer. Cette page oublie un lien que vous ouvrez quand vous fermez l’onglet, et elle n’enregistre jamais les phrases secrètes. L’historique de votre navigateur peut toutefois conserver le lien. Si le lien n’a pas de phrase secrète, toute personne qui utilise ce navigateur pourrait le rouvrir. Sur un ordinateur partagé, supprimez-le donc de l’historique.',
      },
    ],
    keywords: [
      'partager json',
      'partager json en ligne',
      'envoyer json par lien',
      'lien json',
      'protéger json par mot de passe',
      'share json',
      'partager json sans envoi',
    ],
  },
  'jwt-decoder': {
    name: 'Décodeur JWT',
    tagline: 'Lisez les claims d’un jeton, et prouvez sa signature',
    does: [
      'En-tête et charge utile',
      'Expiration en clair',
      'Vérification de signature',
      'Secret ou clé publique',
    ],
    title: 'Décodeur JWT — décoder et vérifier',
    description:
      'Décodeur JWT gratuit. Lisez l’en-tête, la charge utile et l’expiration d’un JWT, et vérifiez sa signature. Ni le jeton ni la clé ne quittent votre navigateur.',
    overview:
      'Un décodeur JWT qui sépare un jeton en ses trois parties, décode l’en-tête et la charge utile, et liste chaque claim en toutes lettres — expiration, « pas avant » et date d’émission affichées comme de vraies dates plutôt qu’en secondes depuis 1970. Les jetons d’accès et les jetons d’identité d’un fournisseur OAuth 2.0 ou OpenID Connect sont eux aussi des JWT, et se lisent donc ici exactement de la même façon. Il vérifie aussi la signature : collez le secret partagé pour un algorithme HS ou une clé publique pour RS, PS ou ES, et le contrôle s’exécute via la WebCrypto de votre propre navigateur. Ni le jeton ni la clé ne sont jamais envoyés, et la clé n’est même pas enregistrée dans ce navigateur.',
    faqs: [
      {
        q: 'Peut-on coller un vrai JWT dans ce décodeur sans risque ?',
        a: 'Oui. Le jeton est décodé par du JavaScript dans votre propre onglet et il n’existe aucun backend où l’envoyer — coupez le réseau, le décodeur fonctionne toujours. Cela compte davantage pour les JWT que pour la plupart des données : un jeton est un identifiant d’accès actif, et le coller sur un site qui l’envoie à un serveur revient à céder tout ce qu’il autorise.',
      },
      {
        q: 'Peut-il décoder un jeton d’accès, un jeton d’identité ou un jeton Bearer ?',
        a: 'En général, oui : ces noms disent à quoi sert un jeton, pas comment il est construit. OAuth 2.0 et OpenID Connect ne définissent pas de format propre, si bien que les jetons d’accès et d’identité émis par la plupart des fournisseurs sont des JWT ordinaires, qui se décodent ici comme les autres. Un préfixe Bearer copié avec le jeton depuis un en-tête Authorization est retiré pour vous, tout comme les guillemets qui l’entourent et les sauts de ligne parasites. Les jetons de rafraîchissement (refresh tokens) sont l’exception courante — voir la question suivante.',
      },
      {
        q: 'Mon jeton d’accès ne se décode pas. Que se passe-t-il ?',
        a: 'Il s’agit très probablement d’un jeton opaque et non d’un JWT. Rien dans OAuth 2.0 n’exige qu’un jeton d’accès soit lisible par le client, et de nombreux fournisseurs émettent un identifiant aléatoire qui n’a de sens que pour l’émetteur, lequel le résout via un point de terminaison d’introspection. La forme est le test rapide : un JWT, ce sont trois segments base64url séparés par des points, et il commence presque toujours par eyJ. Si le vôtre ne contient aucun point, il n’y a aucun claim à lire à l’intérieur, et aucun décodeur ne peut les inventer. Les jetons de rafraîchissement et les jetons de session opaques se comportent de la même façon, par conception : ils sont faits pour être présentés, pas inspectés.',
      },
      {
        q: 'Décoder un JWT signifie-t-il qu’il est valide ?',
        a: 'Non, et la distinction compte. L’en-tête et la charge utile sont encodés en base64url, pas chiffrés : quiconque détient le jeton peut les lire, et c’est pourquoi un JWT n’est jamais un endroit où mettre un secret. Seule la vérification de la signature avec la bonne clé vous dit que le jeton est authentique, intact, et que ses claims sont dignes de confiance.',
      },
      {
        q: 'Quels algorithmes de signature peut-il vérifier ?',
        a: 'HS256, HS384 et HS512 avec un secret partagé, ainsi que RS256/384/512, PS256/384/512 et ES256/384/512 avec une clé publique fournie sous forme de bloc PEM, de JWK isolé ou de JWKS entier — auquel cas le kid du jeton choisit la clé. La vérification s’appuie sur la WebCrypto intégrée au navigateur : aucun matériel de clé n’est transmis.',
      },
      {
        q: 'Ma clé ou mon secret de signature sont-ils enregistrés ?',
        a: 'Non. La plupart des outils du site enregistrent votre saisie dans le localStorage pour qu’un rechargement ne fasse pas perdre votre travail ; la clé de vérification en est délibérément exclue. Elle reste en mémoire, sert au contrôle, et disparaît dès que vous quittez la page.',
      },
      {
        q: 'Pourquoi mon jeton apparaît-il comme expiré ?',
        a: 'Le claim exp est un NumericDate — des secondes depuis 1970 — et le décodeur l’affiche comme une vraie date, accompagnée du temps écoulé depuis. Un jeton expiré est la cause la plus fréquente d’un 401 soudain sur une API qui fonctionnait l’instant d’avant. Un claim nbf situé dans le futur produit le même effet à l’autre extrémité.',
      },
    ],
    keywords: [
      'décodeur jwt',
      'décoder jwt',
      'vérifier signature jwt',
      'jwt decoder français',
      'json web token décoder',
      'jwt decoder en ligne gratuit',
      'décoder jwt sans téléverser',
    ],
  },

  'jwt-encoder': {
    name: 'Encodeur JWT',
    tagline: 'Construisez un jeton à partir de claims, et signez-le vraiment',
    does: [
      'En-tête et charge utile',
      'HS / RS / PS / ES',
      'Préréglages d’expiration',
      'Signé par WebCrypto',
    ],
    title: 'Encodeur JWT — construire et signer un jeton',
    description:
      'Encodeur JWT gratuit. Construisez un JSON Web Token à partir de vos claims et signez-le en HS, RS, PS ou ES. La clé ne quitte jamais votre navigateur.',
    overview:
      'Un encodeur JWT qui produit un jeton réellement signé plutôt qu’un sosie en base64. Écrivez l’en-tête et la charge utile en JSON, choisissez un algorithme, puis collez le secret partagé pour un algorithme HS ou une clé privée PKCS#8 pour RS, PS ou ES : la signature est calculée par la WebCrypto de votre propre navigateur. L’expiration, la date d’émission et le « pas avant » s’inscrivent depuis des préréglages, si bien que vous ne convertirez plus jamais un horodatage à la main.',
    faqs: [
      {
        q: 'Est-il sûr de coller une clé de signature dans cet encodeur ?',
        a: 'La clé est utilisée dans votre propre onglet puis abandonnée : jamais enregistrée, et aucun serveur ne pourrait la recevoir. Cela dit, une clé de signature est le secret le plus dangereux de tout système utilisant des JWT, car quiconque la détient peut produire des jetons que vos services accepteront. Pour une clé de production, générer les jetons dans votre propre environnement reste la meilleure habitude ; cet outil est conçu pour le développement, les tests et l’apprentissage.',
      },
      {
        q: 'Avec quels algorithmes peut-il signer ?',
        a: 'HS256, HS384 et HS512 avec un secret partagé, et RS256/384/512, PS256/384/512 et ES256/384/512 avec une clé privée fournie en bloc PEM PKCS#8 ou en JWK privé. Il produit aussi le jeton non sécurisé `alg: none`, clairement signalé comme ne prouvant rien, car en reproduire un est la façon de vérifier que votre vérificateur le rejette.',
      },
      {
        q: 'Pourquoi mon secret court est-il refusé ?',
        a: 'La RFC 7518 exige une clé HMAC au moins aussi longue que le condensat : 32 octets pour HS256, 48 pour HS384, 64 pour HS512. Les navigateurs signent volontiers avec un secret de quatre caractères, et le jeton obtenu se casse hors ligne en quelques secondes. L’encodeur bloque cela par défaut et vous laisse passer outre, puisque reproduire un jeton faible est parfois exactement la tâche.',
      },
      {
        q: 'Peut-il écraser l’algorithme de mon en-tête ?',
        a: 'Il écrit toujours `alg` à partir de l’algorithme choisi, et c’est délibéré. Un en-tête annonçant un algorithme alors que la signature a été produite avec un autre n’est pas un jeton : c’est le point de départ de la vulnérabilité JWT la plus connue. Tout autre champ d’en-tête que vous écrivez — `kid`, `cty`, personnalisé — est conservé exactement tel quel.',
      },
      {
        q: 'Comment régler l’expiration ?',
        a: 'Appuyez sur l’un des préréglages d’expiration : `iat`, `exp` et éventuellement `nbf` sont inscrits dans la charge utile en secondes NumericDate, tous à partir du même instant, pour qu’ils ne puissent pas diverger d’une seconde. Vous pouvez aussi saisir les nombres vous-même ; l’encodeur n’impose pas les préréglages.',
      },
    ],
    keywords: [
      'encodeur jwt',
      'générateur jwt',
      'créer un jwt',
      'signer jwt en ligne',
      'générateur json web token',
      'générer un jeton jwt en ligne',
      'signer jwt hs256 en ligne',
    ],
  },

  'text-counter': {
    name: 'Compteur de texte',
    tagline: 'Mots, caractères, phrases et paragraphes d’un coup',
    does: [
      'Mots et caractères',
      'Phrases et paragraphes',
      'Temps de lecture',
      'Fréquence des mots',
    ],
    title: 'Compteur de mots — mots, caractères, phrases',
    description:
      'Compteur de mots et de caractères gratuit. Compte mots, caractères, phrases et paragraphes au fil de la frappe, avec le temps de lecture. Dans votre navigateur.',
    overview:
      'Un compteur de mots qui compte tout à la fois — mots, caractères avec et sans espaces, phrases, paragraphes, lignes et octets UTF-8 — et se met à jour au fil de la frappe. Il estime aussi le temps de lecture et de lecture à voix haute, suit les limites contre lesquelles on écrit vraiment, et liste les mots les plus employés. Le comptage s’appuie sur la segmentation de texte Unicode du navigateur : le japonais et le chinois sont donc comptés par mots au lieu d’apparaître comme un seul mot immense, et les élisions comme « l’objet » ne sont pas coupées en deux.',
    faqs: [
      {
        q: 'Comment compte-t-il les mots en japonais ou en chinois ?',
        a: 'Correctement, ce que la plupart des compteurs ne font pas. Le japonais et le chinois ne séparent pas les mots par des espaces : compter en découpant sur les espaces transforme donc un paragraphe entier en un seul mot. Cet outil utilise la segmentation de texte Unicode intégrée au navigateur, qui sait où les mots se coupent réellement dans chaque écriture, et mesure le temps de lecture du CJK en caractères par minute plutôt qu’en mots.',
      },
      {
        q: 'Qu’est-ce qui compte comme phrase ou comme paragraphe ?',
        a: 'Une phrase est déterminée par les règles Unicode de coupure de phrase, si bien que « Dr. Smith est allé à Washington D.C. hier » compte pour une phrase et non trois, et que le point idéographique est reconnu. Un paragraphe est un bloc séparé par une ligne vide ; si le texte n’en contient aucune, chaque ligne non vide compte pour un.',
      },
      {
        q: 'Comment le temps de lecture est-il calculé ?',
        a: 'À 238 mots par minute pour un texte alphabétique, la médiane de la lecture silencieuse adulte de prose générale, et à 400 caractères par minute pour le CJK. Le temps de parole utilise les débits plus lents qu’un intervenant tient réellement, environ 140 mots par minute. Ce sont des estimations, pas des mesures : un texte technique dense se lit plus lentement qu’un roman.',
      },
      {
        q: 'Mon texte est-il envoyé quelque part ?',
        a: 'Non. Le comptage est du JavaScript exécuté dans votre propre onglet, dans un Web Worker pour qu’un long document ne fige pas la page. Coupez le réseau et il continue de fonctionner. Cela compte plus qu’il n’y paraît pour un compteur de texte, car ce que les gens comptent, ce sont souvent des brouillons, des lettres de motivation et des écrits non publiés.',
      },
      {
        q: 'Affiche-t-il le nombre de caractères pour Twitter ou une méta-description ?',
        a: 'Oui. Le panneau des limites suit les plafonds contre lesquels on écrit le plus souvent — une publication de 280 caractères, un SMS de 160, un titre de page de 60 et une méta-description de 155 — et indique la place restante pour chacun. Les deux chiffres SEO sont des approximations, puisque Google tronque selon la largeur affichée et non selon le nombre de caractères.',
      },
    ],
    keywords: [
      'compteur de mots',
      'compteur de caractères',
      'compter les mots en ligne',
      'compteur de phrases',
      'compter les paragraphes',
      'compter mots et caractères gratuit',
      'calcul du temps de lecture',
    ],
  },

  'text-formatter': {
    name: 'Formateur de texte',
    tagline: 'Retirer le désordre d’un texte écrit par quelqu’un d’autre',
    does: [
      'Supprimer les espaces en trop',
      'Effacer les lignes en double',
      'Changer la casse',
      'Ranger la ponctuation',
    ],
    title: 'Formateur de texte — nettoyer un texte en désordre',
    description:
      'Formateur et nettoyeur de texte gratuit. Supprimez espaces en trop et lignes en double, changez la casse et rangez la ponctuation. Dans votre navigateur.',
    overview:
      'Un formateur de texte que vous pilotez plutôt qu’un outil qui décide à votre place. Chaque opération est un interrupteur — réduire les espaces répétés, supprimer les espaces en fin de ligne, retirer les lignes vides ou en double, trier les lignes, convertir en majuscules, minuscules, casse de titre ou de phrase, et ranger la ponctuation. Rien ne s’exécute tant que vous ne l’activez pas, et l’outil indique exactement ce que chaque interrupteur a changé : le résultat est donc à accepter plutôt qu’à relire.',
    faqs: [
      {
        q: 'Peut-il corriger la grammaire ?',
        a: 'Non, et il le dit au lieu de faire semblant. Une vraie correction grammaticale — accord, temps, choix de l’article — exige soit un serveur, soit un modèle de langue en WebAssembly, et ce site n’a pas de serveur et sa Content-Security-Policy n’autorise pas WebAssembly. Ce qu’il fait à la place, c’est la couche mécanique que l’on vise généralement : mots répétés, espaces manquants après la ponctuation, espaces avant la ponctuation, guillemets droits et majuscules. C’est de la typographie, où la bonne réponse est une règle et non un jugement.',
      },
      {
        q: 'Que conserve « supprimer les lignes en double » ?',
        a: 'La première occurrence de chaque ligne, à sa position d’origine, la ligne entière étant comparée à l’identique. Les lignes vides ne sont jamais dédupliquées, puisque ce sont elles qui séparent les paragraphes et que les réduire ferait silencieusement couler le document en un seul bloc.',
      },
      {
        q: 'Comment la casse de titre traite-t-elle les sigles ?',
        a: 'Elle les laisse tranquilles. Tout mot comportant une majuscule après sa première lettre — JSON, iPhone, McCarthy — passe intact, car le mettre en minuscules pour remajusculer l’initiale transformerait JSON en Json. Les petits mots anglais comme « of » et « the » ne restent en minuscules que sur la version anglaise du site ; ici, chaque mot prend une majuscule, car cette liste ne vaut pas pour le français.',
      },
      {
        q: 'Va-t-il casser mon code, mes URL ou mes nombres décimaux ?',
        a: 'Les règles de ponctuation sont écrites précisément pour éviter cela. Aucun espace n’est jamais inséré après une virgule ou un deux-points suivi d’un chiffre, si bien que 1,5 et 12:30 survivent. Un point ne gagne un espace qu’entre une suite de minuscules et une majuscule, ce qui laisse e.g., Node.js, 3.14 et utildock.dev intacts. La règle des guillemets typographiques ignore tout ce qui se trouve entre accents graves.',
      },
      {
        q: 'Mon texte est-il envoyé quelque part ?',
        a: 'Non. Chaque transformation s’exécute dans un Web Worker à l’intérieur de votre propre onglet, et il n’existe aucun serveur de notre côté qui pourrait recevoir le texte. Cela fonctionne réseau débranché.',
      },
    ],
    keywords: [
      'formateur de texte',
      'supprimer les espaces en trop',
      'supprimer les lignes en double',
      'nettoyer du texte en ligne',
      'changer la casse en ligne',
      'supprimer les lignes vides en ligne',
      'trier les lignes par ordre alphabétique',
    ],
  },

  base64: {
    name: 'Encoder / décoder Base64',
    tagline: 'Convertissez un texte ou un fichier en Base64, ou l’inverse',
    does: [
      'Textes et fichiers',
      'Standard et compatible URL',
      'URI de données',
      'Position exacte de l’erreur',
    ],
    title: 'Encoder et décoder Base64 en ligne',
    description: 'Encodez et décodez Base64 gratuitement en ligne, textes et fichiers. UTF-8, Base64 compatible URL et URI data:. Tourne dans votre navigateur.',
    overview: 'Un convertisseur Base64 pour textes et fichiers, dans les deux sens. Accents, emojis et toutes les écritures arrivent intacts, une entrée abîmée est signalée avec sa ligne et sa colonne, et un résultat qui n’est pas du texte est proposé comme fichier au lieu d’être affiché en charabia. La conversion tourne dans cet onglet : rien n’est envoyé.',
    faqs: [
      {
        q: 'Base64 est-il un chiffrement ?',
        a: 'Non. Il écrit les mêmes données avec 64 caractères inoffensifs, et n’importe qui peut revenir en arrière sans clé. Un mot de passe dans un en-tête Authorization de type Basic est pour ainsi dire lisible. Utilisez Base64 pour faire passer des données par des systèmes qui n’acceptent que du texte, jamais pour les cacher.',
      },
      {
        q: 'Quelle différence entre Base64 standard et Base64 compatible URL ?',
        a: 'Deux caractères. L’alphabet standard utilise + et /, qui ont leur propre sens dans une URL. L’alphabet compatible URL emploie - et _ à la place, et omet souvent le = final. Le décodeur lit les deux sans qu’on lui précise lequel.',
      },
      {
        q: 'Qu’accepte le décodeur ?',
        a: 'Les deux alphabets, un remplissage absent, les espaces et les sauts de ligne. Il lit aussi les URI data:, les blocs PEM comme les certificats, et une valeur copiée avec son préfixe Basic. Tout le reste est une erreur, indiquée avec sa ligne et sa colonne. Il ne saute pas les caractères inconnus, car le résultat serait faux sans que rien ne le montre.',
      },
      {
        q: 'Pourquoi mon résultat n’est-il pas affiché ?',
        a: 'Parce que ce n’est pas du texte UTF-8. Il peut s’agir d’une image, d’une archive, de données chiffrées ou d’un texte dans un encodage plus ancien comme Latin-1. Affiché comme texte, ce serait du charabia : vous obtenez donc la taille et un téléchargement des octets exacts.',
      },
      {
        q: 'Quelle taille un fichier peut-il faire ?',
        a: 'Jusqu’à 100 Mo. Le travail se fait dans un Web Worker, donc la page reste réactive, et un long résultat n’est affiché qu’en partie. Base64 est plus gros d’un tiers environ que l’original : une URI data: n’a de sens que pour de petits fichiers.',
      },
      {
        q: 'Ma saisie est-elle envoyée ou enregistrée ?',
        a: 'Ni l’un ni l’autre. La conversion est du JavaScript dans votre propre onglet et fonctionne réseau débranché. Comme Base64 contient souvent des identifiants, la saisie n’est pas non plus enregistrée dans ce navigateur : recharger la page l’efface. Seuls les réglages sont retenus.',
      },
    ],
    keywords: [
      'encoder base64',
      'décoder base64',
      'base64 en ligne',
      'convertir fichier en base64',
      'image en base64',
      'base64 decode',
      'base64 vers texte',
    ],
  },

  'url-encoder': {
    name: 'Encoder / décoder URL',
    tagline: 'Encodez une valeur ou une URL, ou décodez-la',
    does: [
      'Composant ou URL entière',
      '+ comme espace',
      'Position exacte de l’erreur',
      'Paramètres de requête listés',
    ],
    title: 'Encoder et décoder une URL en ligne',
    description: 'Encodez et décodez des URL gratuitement en ligne. Une valeur ou l’URL entière, avec ses paramètres de requête. Tourne dans votre navigateur.',
    overview: 'Un encodeur et décodeur d’URL qui pose clairement la question habituelle : encodez-vous une valeur ou une URL entière ? Il suit les fonctions intégrées à JavaScript, dit où se trouve une séquence % abîmée, et liste les paramètres de requête d’une URL sous une forme lisible. La conversion tourne dans cet onglet : rien n’est envoyé.',
    faqs: [
      {
        q: 'Faut-il utiliser encodeURI ou encodeURIComponent ?',
        a: 'Pour une valeur placée dans une URL, choisissez Composant, qui fonctionne comme encodeURIComponent. Il échappe aussi &, = et /, si bien que la valeur ne peut pas casser l’URL. Pour une URL complète qui contient seulement des espaces ou des accents, choisissez URL entière, qui fonctionne comme encodeURI et laisse ces caractères intacts.',
      },
      {
        q: 'Une espace s’écrit-elle %20 ou + ?',
        a: '%20 est correct partout dans une URL. Un + ne signifie une espace que dans les données de formulaire, dont font partie la plupart des chaînes de requête. Dans un chemin, c’est un signe plus ordinaire. Activez « + comme espace » pour des données de formulaire. Un vrai signe plus s’écrit alors %2B.',
      },
      {
        q: 'Pourquoi mon texte ne peut-il pas être décodé ?',
        a: 'Soit un % n’est pas suivi de deux chiffres hexadécimaux, comme dans « 100% sûr », soit les séquences ne sont pas de l’UTF-8. Par exemple, %E9 est un é dans l’ancien encodage Latin-1, alors que l’UTF-8 écrit %C3%A9. L’outil donne la ligne et la colonne de la première erreur.',
      },
      {
        q: 'Pourquoi mon URL contient-elle %2520 ?',
        a: 'Elle a été encodée deux fois. Une espace est devenue %20, puis le % lui-même est devenu %25. Décodez deux fois pour retrouver l’espace. Quand vous encodez un texte qui contient déjà des séquences, l’outil le signale.',
      },
      {
        q: 'Mon URL est-elle envoyée ou enregistrée ?',
        a: 'Ni l’un ni l’autre. La conversion est du JavaScript dans votre propre onglet, et l’URL n’est jamais ouverte. Comme les chaînes de requête contiennent souvent des jetons, la saisie n’est pas non plus enregistrée dans ce navigateur : recharger la page l’efface. Seuls les réglages sont retenus.',
      },
    ],
    keywords: [
      'encoder url',
      'décoder url',
      'url encode en ligne',
      'url decode en ligne',
      'encodage pour cent',
      'encodeuricomponent',
      'paramètres url',
    ],
  },
};
