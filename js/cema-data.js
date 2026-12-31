/**
 * Données éditables du site de l'Église CEMA.
 * Tous les textes, horaires, affiches et coordonnées sont centralisés ici
 * pour pouvoir être personnalisés facilement en quelques secondes.
 */

export const CEMA_CONFIG = {
  nom: "Église CEMA",
  welcomeTitle: "Bienvenue à l'église CEMA",
  slogan: "Une maison de foi, d’espérance, de prière et de fraternité ouverte à tous.",
  verset: {
    texte: "« Je suis dans la joie quand on me dit : Allons à la maison de l’Éternel ! »",
    reference: "Psaume 122 : 1",
  },
  contact: {
    adresse: "Siège de l’Église CEMA (adresse exacte à compléter)",
    telephone: "+225 07 00 00 00 00",
    whatsapp: "2250700000000",
    email: "contact@eglise-cema.org",
    accueil: "Mardi au Dimanche · 08h30 – 18h00",
  },
  prochainCulte: {
    jourSemaine: 0, // 0 = Dimanche
    heure: 9,
    minute: 0,
    libelle: "Grand Culte Dominical",
  },
};

export const CEMA_AFFICHES = [
  {
    id: "culte-dimanche",
    categorie: "cultes",
    badge: "CHAQUE DIMANCHE",
    titre: "Grand Culte de Célébration",
    sousTitre: "Louange vibrante · Enseignement de la Parole · Prière pour les familles",
    date: "Tous les dimanches",
    horaire: "09h00 – 11h30",
    lieu: "Grand Sanctuaire — Église CEMA",
    verset: "Psaume 100 : 4",
    image: "./assets/cema-3-chaire.jpg",
    palette: { debut: "#0E1A33", fin: "#1F3B6D", accent: "#E4B853", clair: "#FFF8E7" },
    details:
      "Venez vivre un temps fort de louange, d’adoration et d’enseignement biblique dans une atmosphère chaleureuse et familiale. École du dimanche ouverte aux enfants dès 09h00.",
  },
  {
    id: "veillee-priere",
    categorie: "priere",
    badge: "RENDEZ-VOUS SPÉCIAL",
    titre: "Grande Veillée de Prière & Louange",
    sousTitre: "Une nuit de percée, d’intercession et de renouvellement spirituel",
    date: "Dernier vendredi du mois",
    horaire: "21h00 – 04h00",
    lieu: "Sanctuaire Principal — Église CEMA",
    verset: "Jérémie 33 : 3",
    image: "./assets/cema-2-entree.jpg",
    palette: { debut: "#2D142C", fin: "#5B1E3E", accent: "#F5C451", clair: "#FFF5F7" },
    details:
      "Un rendez-vous mensuel incontournable d’adoration profonde, d’intercession pour les familles, la nation et les projets de chacun.",
  },
  {
    id: "conference-jeunesse",
    categorie: "jeunesse",
    badge: "JEUNESSE & ÉTUDIANTS",
    titre: "Forum Jeunesse : Bâtir sa Destinée",
    sousTitre: "Foi, leadership, orientation, entrepreneuriat et louange acoustique",
    date: "Samedi 18 · Ce mois-ci",
    horaire: "15h00 – 18h30",
    lieu: "Salle Polyvalente — Église CEMA",
    verset: "1 Timothée 4 : 12",
    image: "./assets/cema-1-marche.jpg",
    palette: { debut: "#0F3D3E", fin: "#196768", accent: "#F2C94C", clair: "#F0FDFA" },
    details:
      "Échanges francs, ateliers pratiques, témoignages inspirants et temps convivial dédiés aux jeunes, lycéens, étudiants et jeunes actifs.",
  },
  {
    id: "action-sociale",
    categorie: "solidarite",
    badge: "ACTION COMMUNAUTAIRE",
    titre: "Journée Solidarité & Partage",
    sousTitre: "Collecte de vivres, kits scolaires et visites fraternelles",
    date: "1er dimanche du mois",
    horaire: "12h00 – 14h30",
    lieu: "Parvis de l’Église CEMA",
    verset: "Matthieu 25 : 35",
    image: "./assets/cema-1-marche.jpg",
    palette: { debut: "#3D2612", fin: "#73461E", accent: "#F6C85F", clair: "#FFFBEB" },
    details:
      "Parce que la foi s’exprime aussi par l’amour en actes, l’Église CEMA se mobilise chaque mois auprès des familles et personnes vulnérables du quartier.",
  },
];

export const CEMA_PROGRAMMES = [
  {
    jour: "Dimanche",
    heure: "09h00 – 11h30",
    titre: "Culte Dominical & École du Dimanche",
    description: "Louange, prédication de la Parole, communion fraternelle et accueil des nouveaux venus.",
    tag: "Principal",
  },
  {
    jour: "Mercredi",
    heure: "18h30 – 20h00",
    titre: "Étude Biblique & Enseignement",
    description: "Approfondissement des Écritures, questions-réponses et croissance spirituelle.",
    tag: "Parole",
  },
  {
    jour: "Vendredi",
    heure: "18h30 – 20h30",
    titre: "Temps d’Intercession & Prière",
    description: "Prière communautaire pour les foyers, la guérison, la paix et les projets.",
    tag: "Prière",
  },
  {
    jour: "Samedi",
    heure: "15h00 – 17h30",
    titre: "Répétition Chorale & Rencontre Jeunesse",
    description: "Préparation de la louange, ateliers jeunes et activités des départements.",
    tag: "Vie d’église",
  },
];

export const CEMA_MINISTERES = [
  {
    titre: "Louange & Chorale",
    description: "Conduire l’assemblée dans une adoration sincère et excellente à travers le chant et la musique.",
  },
  {
    titre: "Jeunesse & Étudiants",
    description: "Accompagner la nouvelle génération dans sa foi, ses études, son caractère et son avenir.",
  },
  {
    titre: "Couples & Familles",
    description: "Fortifier les foyers par l’écoute, les rencontres fraternelles et des enseignements pratiques.",
  },
  {
    titre: "École du Dimanche",
    description: "Transmettre aux enfants les valeurs bibliques avec joie, créativité et bienveillance.",
  },
  {
    titre: "Intercession & Écoute",
    description: "Porter les fardeaux dans la prière et accompagner chaque membre dans les saisons de la vie.",
  },
  {
    titre: "Service d’Ordre & Protocole",
    description: "Veiller avec bienveillance sur le temple, accueillir chaque fidèle dès le parvis et assurer l’ordre des cultes.",
  },
  {
    titre: "Accueil & Solidarité",
    description: "Offrir un accueil chaleureux à chaque visiteur et soutenir concrètement les plus démunis.",
  },
];

export const CEMA_MESSAGES = [
  {
    id: "msg-1",
    titre: "Marcher dans la paix malgré les tempêtes",
    orateur: "Direction Pastorale CEMA",
    date: "Culte récent",
    verset: "Jean 14 : 27",
    resume:
      "Comment garder un cœur ferme, ancré dans la confiance en Dieu lorsque les défis du quotidien s’accumulent.",
    points: [
      "Revenir chaque matin à la Parole avant de laisser parler l’inquiétude.",
      "Choisir la prière persévérante plutôt que la précipitation.",
      "S’entourer d’une communauté fraternelle qui soutient et encourage.",
    ],
  },
  {
    id: "msg-2",
    titre: "Bâtir une maison sur le roc",
    orateur: "Direction Pastorale CEMA",
    date: "Enseignement du mois",
    verset: "Matthieu 7 : 24",
    resume:
      "Les fondations spirituelles et humaines qui permettent à une famille et à une église de durer et de porter du fruit.",
    points: [
      "Écouter la Parole et la mettre en pratique dans les petits choix quotidiens.",
      "Cultiver le pardon, l’humilité et la fidélité dans le foyer.",
      "Servir les autres avec générosité et intégrité.",
    ],
  },
  {
    id: "msg-3",
    titre: "La joie d’entrer ensemble dans Sa présence",
    orateur: "Direction Pastorale CEMA",
    date: "Série Vie d’Église",
    verset: "Psaume 122 : 1",
    resume:
      "Pourquoi se rassembler en assemblée transforme notre regard, restaure nos forces et renouvelle notre espérance.",
    points: [
      "La louange collective chasse la solitude et ranime la foi.",
      "Chacun a une place précieuse et un don à mettre au service de tous.",
      "Une église accueillante reflète la lumière de l’Évangile dans sa ville.",
    ],
  },
];
