const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute(
      "aria-label",
      open ? "Fermer le menu" : "Ouvrir le menu",
    );
  });
  nav.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }),
  );
} // Rendre toute la carte projet cliquable, avec prise en charge du clavier.
document.querySelectorAll(".project-card").forEach((card) => {
  const link = card.querySelector("a.project-open");
  if (!link) return;
  card.tabIndex = 0;
  card.setAttribute("role", "link");
  card.setAttribute(
    "aria-label",
    "Ouvrir la fiche du projet " +
      (card.querySelector("h3")?.textContent.trim() || ""),
  );
  card.classList.add("project-card-clickable");
  card.addEventListener("click", (event) => {
    if (event.target.closest("a,button")) return;
    window.location.href = link.href;
  });
  card.addEventListener("keydown", (event) => {
    if (event.target !== card) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      window.location.href = link.href;
    }
  });
});
const filters = document.querySelectorAll("[data-filter]");

// Catalogue GitHub : les fiches manuelles restent prioritaires.
const githubCatalog = window.PORTFOLIO_GITHUB_PROJECTS || { projects: [], languages: [] };

// COMPETENCES GITHUB AUTOMATIQUES
(() => {
  const detected = Array.isArray(githubCatalog.languages)
    ? githubCatalog.languages : [];

  const cards = [...document.querySelectorAll(".skill-card")];
  const languages = cards.find(
    card => card.querySelector("h3")?.textContent.trim() === "Langages"
  );
  const tools = cards.find(
    card => card.querySelector("h3")?.textContent.trim() === "Outils & système"
  );

  if (!languages || !tools) return;

  const toolNames = new Set(["shell", "dockerfile", "makefile", "cmake"]);
  const existing = new Set(
    cards.flatMap(card =>
      [...card.querySelectorAll(".tags span")]
        .map(tag => tag.textContent.trim().toLowerCase())
    )
  );

  detected.forEach(name => {
    if (typeof name !== "string" || !name.trim()) return;

    const label = name.trim();
    const key = label.toLowerCase();
    if (existing.has(key)) return;

    const destination = toolNames.has(key) ? tools : languages;
    const container = destination.querySelector(".tags");
    if (!container) return;

    const tag = document.createElement("span");
    tag.textContent = label;
    container.appendChild(tag);
    existing.add(key);
  });
})();


const manuallyDocumentedRepos = new Set([
  "ascii-art", "ascii-art-web", "atm-management-system",
  "biko", "forum", "groupie-tracker", "math-skills",
  "nova", "tetris-optimizer", "go-reloaded",
  "botboss", "cv", "push-swap"
]);

const githubAutoProjects = Object.fromEntries(
  githubCatalog.projects
    .filter((project) => project.slug && !manuallyDocumentedRepos.has(project.slug))
    .map((project) => [project.slug, project])
);

// Ajout des cartes inconnues sans toucher aux cartes existantes.
const githubCardsContainer = document.querySelector(".cards");

if (githubCardsContainer) {
  let nextIndex = githubCardsContainer.querySelectorAll(".project-card").length;

  Object.values(githubAutoProjects).forEach((project) => {
    const card = document.createElement("article");
    card.className = "card project-card";
    card.dataset.category = project.category || "personal";

    const top = document.createElement("div");
    top.className = "card-top";

    const index = document.createElement("span");
    index.className = "card-index";
    index.textContent = String(nextIndex++).padStart(2, "0");

    const label = document.createElement("span");
    label.className = "tag";
    label.textContent = (project.tags || []).slice(0, 3).join(" · ");

    top.append(index, label);

    const title = document.createElement("h3");
    title.textContent = project.title || project.slug;

    const summary = document.createElement("p");
    summary.textContent = project.summary || "Projet synchronisé depuis GitHub.";

    const tags = document.createElement("div");
    tags.className = "tags";

    (project.tags || []).forEach((tag) => {
      const element = document.createElement("span");
      element.textContent = tag;
      tags.appendChild(element);
    });

    const link = document.createElement("a");
    link.className = "text-link project-open";
    link.href = `projet.html?id=${encodeURIComponent(project.slug)}`;
    link.textContent = "Découvrir le projet ↗";

    card.append(top, title, summary, tags, link);
    githubCardsContainer.appendChild(card);
  });
}

// BOUTONS GITHUB SUR LES CARTES PROJETS
(() => {
  const available = new Set(
    (githubCatalog.projects || []).map(project => project.slug)
  );

  const manualRepos = {
    "forfait-mobile": ["biko"],
    "nova": ["nova"],
    "forum": ["forum"],
    "groupie-tracker": ["groupie-tracker"],
    "atm-management-system": ["atm-management-system"],
    "ascii-art": ["ascii-art", "ascii-art-web"],
    "go-reloaded": ["go-reloaded"],
    "push-swap": ["push-swap"],
    "tetris-optimizer": ["tetris-optimizer"],
    "math-skills": ["math-skills"]
  };

  document.querySelectorAll(".project-card").forEach(card => {
    const openLink = card.querySelector(".project-open");
    if (!openLink) return;

    const projectId = new URL(openLink.href, window.location.href)
      .searchParams.get("id");

    const repos = (manualRepos[projectId] || [projectId])
      .filter(slug => slug && available.has(slug));

    if (!repos.length) return;

    const actions = document.createElement("div");
    actions.className = "project-actions";

    openLink.parentNode.insertBefore(actions, openLink);
    actions.appendChild(openLink);

    repos.forEach((slug, index) => {
      const link = document.createElement("a");
      link.className = "text-link github-project-link";
      link.href = `https://github.com/gghhhyhhh/${encodeURIComponent(slug)}`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = repos.length > 1
        ? (index === 0 ? "GitHub Art ↗" : "GitHub Web ↗")
        : "GitHub ↗";

      actions.appendChild(link);
    });
  });
})();


const projects = document.querySelectorAll(".project-card[data-category]");
const searchInput = document.querySelector("#project-search-input");
const cardsContainer = document.querySelector(".cards");

const emptyMessage = document.createElement("p");
emptyMessage.className = "project-search-empty";
emptyMessage.textContent = "Aucun projet ne correspond à ta recherche.";
emptyMessage.hidden = true;
cardsContainer?.insertAdjacentElement("afterend", emptyMessage);

let activeFilter = "all";

function normalizeSearch(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\\u0300-\\u036f]/g, "");
}

function filterProjects() {
  const query = normalizeSearch(searchInput?.value.trim() || "");
  let visibleCount = 0;

  projects.forEach((card) => {
    const matchesCategory =
      activeFilter === "all" ||
      card.dataset.category.split(" ").includes(activeFilter);

    const matchesSearch =
      !query || normalizeSearch(card.textContent).includes(query);

    card.hidden = !(matchesCategory && matchesSearch);

    if (!card.hidden) visibleCount++;
  });

  emptyMessage.hidden = visibleCount !== 0;
}

filters.forEach((button) =>
  button.addEventListener("click", () => {
    filters.forEach((b) => b.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    filterProjects();
  }),
);

searchInput?.addEventListener("input", filterProjects);

// Ouverture interactive du pack : glisser horizontalement pour déchirer.
const pack = document.querySelector("#project-pack");
const packArt = pack?.querySelector(".pack-art");
const packLoot = document.querySelector("#project-loot");
const packStatus = document.querySelector("#project-pack-status");
const progressFill = document.querySelector("#pack-progress-fill");
const progressLabel = document.querySelector("#pack-progress-label");
const closeButton = document.querySelector("#project-pack-close");

if (pack && packArt && packLoot && packStatus && progressFill && progressLabel && closeButton) {
  let isDragging = false;
  let isOpening = false;
  let packOpened = false;
  let lastX = 0;
  let lastDirection = 0;
  let totalDistance = 0;
  let directionChanges = 0;
  let progress = 0;

  const cards = [...packLoot.querySelectorAll(".project-card")];

  const rarities = [
    ["legendary", "LÉGENDAIRE"],
    ["legendary", "LÉGENDAIRE"],
    ["epic", "ÉPIQUE"],
    ["rare", "RARE"],
    ["rare", "RARE"],
    ["epic", "ÉPIQUE"],
    ["common", "COMMUN"],
    ["rare", "RARE"],
    ["common", "COMMUN"],
    ["common", "COMMUN"],
  ];

  cards.forEach((card, index) => {
    const [rarity, label] = rarities[index % rarities.length];
    card.dataset.rarity = rarity;
    card.dataset.rarityLabel = label;
    card.style.setProperty("--reveal-delay", `${index * 300}ms`);
  });

  function updateProgress() {
    progress = Math.min(totalDistance / 220, 1);

    progressFill.style.width = `${progress * 100}%`;
    progressLabel.textContent = `${Math.round(progress * 100)} % — GLISSE POUR OUVRIR`;

    pack.style.setProperty("--tear-progress", progress.toFixed(3));

    if (progress >= 1) {
      openPack();
    }
  }

  function registerMovement(dx) {
    if (packOpened || isOpening || Math.abs(dx) < 2) return;

    const direction = Math.sign(dx);

    if (lastDirection !== 0 && direction !== lastDirection) {
      directionChanges++;
    }

    lastDirection = direction;
    totalDistance += Math.abs(dx);

    const offset = Math.max(-12, Math.min(12, dx * 0.18));
    const rotation = Math.max(-4, Math.min(4, dx * 0.055));

    packArt.style.setProperty("--drag-offset", `${offset}px`);
    packArt.style.setProperty("--drag-rotation", `${rotation}deg`);

    pack.classList.add("is-scrubbing");
    updateProgress();
  }

  function stopDragging() {
    isDragging = false;
    pack.classList.remove("is-scrubbing");

    packArt.style.setProperty("--drag-offset", "0px");
    packArt.style.setProperty("--drag-rotation", "0deg");
  }

  function openPack() {
    if (packOpened || isOpening) return;

    isOpening = true;
    isDragging = false;

    pack.classList.remove("is-scrubbing");
    pack.classList.add("is-opening");

    packStatus.textContent = "Le pack se déchire... découverte en cours !";
    progressLabel.textContent = "100 % — PACK DÉVERROUILLÉ";
    progressFill.style.width = "100%";

    packArt.style.setProperty("--tear-progress", "1");

    window.setTimeout(() => {
      packLoot.hidden = false;

      requestAnimationFrame(() => {
        packLoot.classList.add("is-revealed");
        pack.classList.remove("is-opening");
        pack.classList.add("is-opened");

        packOpened = true;
        isOpening = false;

        packStatus.textContent = `${cards.length} projets découverts. Choisis une carte !`;
        closeButton.hidden = false;
      });
    }, 850);
  }

  packArt.addEventListener("pointerdown", (event) => {
    if (packOpened || isOpening) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    event.preventDefault();

    isDragging = true;
    lastX = event.clientX;

    pack.classList.add("is-scrubbing");
    packStatus.textContent = "Fais glisser horizontalement pour ouvrir le pack !";

    try {
      packArt.setPointerCapture(event.pointerId);
    } catch {
      // Certains navigateurs ne permettent pas la capture du pointeur.
    }
  });

  packArt.addEventListener("pointermove", (event) => {
    if (!isDragging || packOpened || isOpening) return;

    const dx = event.clientX - lastX;
    lastX = event.clientX;

    registerMovement(dx);
  });


  // Refermer le pack et permettre une nouvelle ouverture.
  closeButton.addEventListener("click", () => {
    if (!packOpened || isOpening) return;

    packLoot.classList.remove("is-revealed");
    packLoot.hidden = true;

    pack.classList.remove("is-opened", "is-opening", "is-scrubbing");
    closeButton.hidden = true;

    packOpened = false;
    isOpening = false;
    isDragging = false;

    totalDistance = 0;
    directionChanges = 0;
    lastDirection = 0;
    progress = 0;

    progressFill.style.width = "0%";
    progressLabel.textContent = "0 % — GLISSE POUR OUVRIR";
    pack.style.setProperty("--tear-progress", "0");

    packArt.style.setProperty("--drag-offset", "0px");
    packArt.style.setProperty("--drag-rotation", "0deg");

    packStatus.textContent = "Pack refermé. Tu peux recommencer !";
  });

  packArt.addEventListener("pointerup", stopDragging);
  packArt.addEventListener("pointercancel", stopDragging);
  packArt.addEventListener("lostpointercapture", stopDragging);

  // Accessibilité clavier : les flèches simulent les mouvements horizontaux.
  packArt.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    registerMovement(event.key === "ArrowRight" ? 130 : -130);
  });
}

const year = document.querySelector("[data-year]");
if (year) year.textContent = new Date().getFullYear();
const form = document.querySelector("[data-contact-form]");
if (form) {
  const submitButton = form.querySelector('button[type="submit"]');
  const formNote = form.querySelector(".form-note");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (submitButton.disabled) return;

    const originalText = submitButton.textContent.trim();
    const data = new FormData(form);

    submitButton.disabled = true;
    submitButton.textContent = "Envoi en cours...";
    formNote.textContent = "Ton message est en cours d'envoi.";
    formNote.dataset.state = "sending";

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(
          result.errors?.map((error) => error.message).join(", ") ||
          "Impossible d'envoyer le message."
        );
      }

      form.reset();
      formNote.textContent = "Message envoyé avec succès ! Merci pour ton contact.";
      formNote.dataset.state = "success";
    } catch (error) {
      formNote.textContent =
        error.message || "Une erreur est survenue. Réessaie dans un instant.";
      formNote.dataset.state = "error";
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalText;
    }
  });
}

const projectDetails = {
  "forfait-mobile": {
    title: "Biko",
    summary:
      "Application mobile en cours de développement visant à faciliter l'achat, la vente et le partage de forfaits téléphoniques.",
    tags: [
      "Flutter",
      "Dart",
      "Material 3",
      "C++20",
      "Drogon",
      "PostgreSQL",
      "Swift",
      "Docker",
      "CMake",
    ],
    tasks: [
      "Développer l'interface Flutter avec Material 3.",
      "Mettre en place un backend C++20 avec Drogon.",
      "Configurer l'accès à la base de données PostgreSQL.",
      "Organiser les écrans d'inscription et de connexion.",
      "Préparer l'intégration des fonctionnalités natives iOS avec Swift.",
    ],
    learning: [
      "Organiser une application avec une interface Flutter et un backend séparé.",
      "Structurer une API avec C++20 et Drogon.",
      "Relier un backend à PostgreSQL.",
      "Préparer une architecture multiplateforme.",
      "Organiser la compilation et l'environnement de développement avec CMake et Docker.",
    ],
    note:
      "Projet en cours de développement. Les fonctions d'achat, de vente, de paiement, de messagerie et d'assistance IA sont des objectifs du projet et ne sont pas présentées comme déjà finalisées.",
  },

  nova: {
    title: "NOVA",
    summary:
      "Application de recherche web développée en Rust, avec interface de recherche, collecte de contenus et organisation des résultats.",
    tags: [
      "Rust",
      "Actix Web",
      "Tera",
      "SQLite",
      "SQLx",
      "Reqwest",
      "Scraper",
      "TF-IDF",
      "SearXNG",
    ],
    tasks: [
      "Mettre en place un serveur web avec Actix Web et des routes HTTP.",
      "Créer les pages avec les templates Tera.",
      "Charger et exploiter des données stockées dans SQLite avec SQLx.",
      "Récupérer et analyser des pages web avec Reqwest et Scraper.",
      "Travailler sur l’indexation et le classement de résultats avec TF-IDF.",
      "Organiser l’interface de recherche et les catégories de résultats.",
    ],
    learning: [
      "Structurer une application en Rust et comprendre le rôle de ses différents composants.",
      "Créer un serveur web avec Actix Web et organiser les routes HTTP.",
      "Utiliser les templates Tera pour construire les pages de l'interface web.",
      "Connecter une application à SQLite avec SQLx et manipuler des données persistantes.",
      "Effectuer des requêtes web avec Reqwest et extraire des informations HTML avec Scraper.",
      "Découvrir le classement des résultats avec TF-IDF et le fonctionnement de SearXNG.",
      "Faire communiquer plusieurs composants techniques dans une même application.",
      "Analyser les erreurs, tester des corrections et améliorer progressivement une application."
    ],
    note: "Cette fiche reprend les éléments connus du projet NOVA. Ajuste chaque tâche selon les fonctions réellement finalisées dans ton dépôt.",
  },
  forum: {
    title: "Forum",
    summary:
      "Application web de forum en Go, avec comptes utilisateurs, publications et contrôle des accès.",
    tags: [
      "Go",
      "net/http",
      "SQLite",
      "HTML",
      "CSS",
      "Sessions",
      "bcrypt",
      "SMTP",
    ],
    tasks: [
      "Créer et organiser les routes HTTP pour les pages et les formulaires.",
      "Enregistrer les utilisateurs et les publications dans SQLite.",
      "Mettre en place la création de compte et la connexion avec vérification du mot de passe.",
      "Gérer les sessions et les cookies d’authentification.",
      "Créer l’affichage des publications, catégories et réactions.",
      "Distinguer les droits d’un visiteur de ceux d’un utilisateur connecté.",
      "Travailler sur la validation des formulaires et le parcours de réinitialisation du mot de passe.",
    ],
    learning: [
      "Construire une application web avec la bibliothèque standard net/http.",
      "Concevoir des tables SQL et faire évoluer une base existante.",
      "Comprendre les sessions, les cookies et les contrôles d’accès.",
      "Ne pas stocker les mots de passe en clair et utiliser le hachage bcrypt.",
      "Relier les formulaires HTML au traitement côté serveur.",
      "Déboguer des erreurs de routes, de base de données et de configuration SMTP.",
    ],
    note: "Les fonctionnalités liées aux e-mails dépendent de la configuration SMTP. Présente comme terminées uniquement celles qui fonctionnent dans ta version finale.",
  },
  "groupie-tracker": {
    title: "Groupie Tracker",
    summary:
      "Application Go qui exploite des données d’artistes et de groupes musicaux issues d’une API.",
    tags: ["Go", "API REST", "HTTP", "JSON", "HTML", "CSS", "JavaScript"],
    tasks: [
      "Interroger une API pour récupérer les données des artistes et des groupes.",
      "Traiter les réponses JSON dans le programme Go.",
      "Présenter les informations dans des pages web.",
      "Ajouter des filtres pour retrouver des groupes ou des artistes.",
      "Travailler sur l’affichage des dates ou lieux de concerts et la géolocalisation si présente dans la version livrée.",
    ],
    learning: [
      "Consommer une API et comprendre le format JSON.",
      "Gérer les données reçues et les erreurs de requête.",
      "Séparer récupération des données et affichage.",
      "Créer une interface de recherche et de filtrage.",
      "Relier les données géographiques à une interface web lorsque cette fonctionnalité est implémentée.",
    ],
    note: "Vérifie la liste exacte des filtres et des fonctions de géolocalisation présentes dans ton dépôt avant publication.",
  },
  "atm-management-system": {
    title: "ATM Management System",
    summary:
      "Projet en C autour d’un système de gestion de type distributeur automatique, avec fichiers et communication client-serveur.",
    tags: ["C", "Fichiers", "Sockets", "Client-serveur"],
    tasks: [
      "Organiser le programme en C et traiter les entrées utilisateur.",
      "Lire ou écrire des informations dans des fichiers pour les conserver.",
      "Mettre en place la communication par sockets entre un client et un serveur.",
      "Transmettre des requêtes et traiter les réponses entre les deux parties.",
      "Gérer les erreurs de saisie et de communication selon l’implémentation.",
    ],
    learning: [
      "Renforcer les bases du langage C et de la gestion mémoire.",
      "Comprendre la persistance de données avec des fichiers.",
      "Découvrir les sockets et le modèle client-serveur.",
      "Structurer les échanges entre deux programmes et diagnostiquer les erreurs réseau.",
    ],
    note: "La fiche décrit les axes connus du projet. Complète les opérations bancaires précises selon les fonctionnalités effectivement réalisées.",
  },
  "push-swap": {
    title: "Push-swap",
    summary:
      "Projet d’algorithmique consistant à trier des entiers avec deux piles et un ensemble limité d’opérations.",
    tags: ["Go / C à confirmer", "Algorithmes", "Piles", "Parsing"],
    tasks: [
      "Analyser et valider les arguments fournis en entrée.",
      "Représenter les nombres dans des structures de type pile.",
      "Implémenter les opérations autorisées sur les deux piles.",
      "Concevoir une stratégie de tri qui limite le nombre d’opérations.",
      "Tester plusieurs cas, notamment les entrées invalides et les listes déjà triées.",
    ],
    learning: [
      "Transformer un problème de tri en suite d’opérations contraintes.",
      "Manipuler des structures de données et leurs invariants.",
      "Améliorer un algorithme en tenant compte du nombre d’opérations.",
      "Écrire un parseur et tester les cas limites.",
    ],
    note: "Confirme le langage de la version que tu présentes : ton projet a été travaillé en C puis également en Go.",
  },
  "ascii-art": {
    title: "ASCII-Art / ASCII-Art-Web",
    summary:
      "Projets de génération de texte en art ASCII, avec une version web pour saisir du texte et afficher le résultat.",
    tags: ["Go", "HTTP", "Templates", "ASCII", "HTML", "CSS"],
    tasks: [
      "Lire le texte fourni et le convertir en représentation ASCII.",
      "Exploiter les fichiers de caractères (bannières) nécessaires au rendu.",
      "Traiter les sauts de ligne et les entrées particulières.",
      "Pour la version web, recevoir les données via un formulaire et afficher le résultat dans une page.",
      "Organiser les routes et les templates de la version web.",
    ],
    learning: [
      "Manipuler des fichiers et des chaînes de caractères en Go.",
      "Respecter un format de sortie précis.",
      "Comprendre le traitement d’un formulaire HTTP.",
      "Relier la logique métier à des templates HTML.",
    ],
    note: "Les tâches distinguent les versions terminal et web. Garde seulement celles qui correspondent à la version que tu présentes.",
  },
  "go-reloaded": {
    title: "Go-Reloaded",
    summary:
      "Outil de transformation de texte développé en Go. Il lit un fichier d’entrée, interprète des commandes de transformation, corrige la ponctuation et écrit le résultat dans un fichier de sortie.",
    tags: [
      "Go",
      "Traitement de texte",
      "Parsing",
      "Fichiers",
      "Tests automatisés",
    ],
    tasks: [
      "Lire un fichier d’entrée et enregistrer le résultat dans un fichier de sortie.",
      "Découper le texte en éléments pour faciliter l’analyse des commandes.",
      "Convertir des valeurs hexadécimales et binaires en nombres décimaux avec (hex) et (bin).",
      "Transformer la casse des mots avec (up), (low) et (cap).",
      "Appliquer une transformation à plusieurs mots avec des commandes comme (up, 3).",
      "Réorganiser la ponctuation et nettoyer les espaces dans les apostrophes.",
      "Corriger certains articles anglais en transformant « a » en « an ».",
      "Vérifier le comportement des transformations à l’aide de tests automatisés.",
    ],
    learning: [
      "Manipuler des fichiers en Go et gérer les erreurs de lecture et d’écriture.",
      "Découper et traiter du texte à l’aide de fonctions dédiées.",
      "Analyser des commandes et appliquer des règles de transformation.",
      "Utiliser les chaînes de caractères, les conversions numériques et les fonctions Unicode.",
      "Traiter la ponctuation et les cas particuliers du formatage de texte.",
      "Écrire des tests automatisés pour comparer les résultats attendus aux résultats obtenus.",
    ],
    note: "Fiche établie à partir du README.md, de main.go et de main_test.go du projet Go-Reloaded.",
  },
  "tetris-optimizer": {
    title: "Tetris Optimizer",
    summary:
      "Projet de formation dont les objectifs précis doivent être confirmés à partir du dépôt.",
    tags: ["Zone01", "Algorithmes", "À confirmer"],
    tasks: [
      "Décrire ici l’objectif exact donné dans le sujet.",
      "Lister les entrées, les contraintes et le résultat attendu.",
      "Présenter l’algorithme réellement implémenté et les tests effectués.",
    ],
    learning: [
      "À compléter à partir du code et du sujet : algorithmes, contraintes, tests ou optimisation selon le travail réel.",
    ],
    note: "Les informations disponibles ne suffisent pas à confirmer les tâches précises. Cette fiche est volontairement signalée comme à compléter.",
  },
  "math-skills": {
    title: "Math-Skills",
    summary:
      "Projet autour de l’analyse de données numériques et de calculs statistiques, à confirmer avec le dépôt.",
    tags: ["Statistiques", "Données", "Algorithmes", "À confirmer"],
    tasks: [
      "Lire les données d’entrée selon le format prévu par le sujet.",
      "Calculer les indicateurs statistiques demandés par le projet.",
      "Vérifier les résultats sur des exemples connus.",
      "Gérer les entrées invalides ou les cas limites.",
    ],
    learning: [
      "Interpréter un énoncé mathématique et le traduire en étapes de calcul.",
      "Vérifier la précision et la cohérence des résultats.",
      "Structurer le traitement de données numériques.",
    ],
    note: "À vérifier avec le sujet et le code source avant de publier cette description comme définitive.",
  },
  "gd-reloaded": {
    title: "GD-Reloaded",
    summary:
      "Projet de formation à documenter à partir de son sujet et de son code source.",
    tags: ["Zone01", "À confirmer"],
    tasks: [
      "Ajouter l’objectif précis du sujet.",
      "Décrire les fonctionnalités implémentées et les fichiers principaux.",
      "Lister les tests réalisés et les contraintes respectées.",
    ],
    learning: [
      "À compléter après vérification du projet : les apprentissages doivent correspondre aux tâches réellement réalisées.",
    ],
    note: "Les informations actuelles ne permettent pas de confirmer le contenu exact de GD-Reloaded.",
  },
};

// Les fiches automatiques complètent les fiches manuelles sans les écraser.
Object.entries(githubAutoProjects).forEach(([slug, project]) => {
  if (!projectDetails[slug]) {
    projectDetails[slug] = {
      title: project.title || slug,
      summary: project.summary || "Projet synchronisé depuis GitHub.",
      tags: project.tags || [],
      tasks: project.tasks || ["Consulter le dépôt et identifier les fonctionnalités."],
      learning: project.learning || ["Analyser le code et les technologies utilisées."],
      note: project.note || "Fiche générée automatiquement depuis les informations publiques GitHub."
    };
  }
});

const detailRoot = document.querySelector("#project-detail-page");
if (detailRoot) {
  const key = new URLSearchParams(window.location.search).get("id");
  const project = projectDetails[key];
  if (!project) {
    document.querySelector("#project-title").textContent = "Projet introuvable";
    document.querySelector("#project-summary").textContent =
      "Choisis un projet depuis la page Projets pour consulter sa fiche.";
    document.querySelector("#project-tasks").innerHTML =
      '<li><a href="projets.html">Retourner à la liste des projets</a></li>';
    document.querySelector("#project-learning").replaceChildren();
  } else {
    const projectOrder = [
      "forfait-mobile", "nova", "forum", "groupie-tracker",
      "atm-management-system", "push-swap", "ascii-art",
      "go-reloaded", "tetris-optimizer", "math-skills"
    ];
    projectOrder.push(...Object.keys(githubAutoProjects));

    detailRoot.dataset.projectIndex = String(
      Math.max(0, projectOrder.indexOf(key)).toString().padStart(2, "0")
    );
    detailRoot.dataset.projectName = project.title;

    requestAnimationFrame(() => {
      detailRoot.classList.add("is-ready");
    });

    document.title = project.title + " | Portfolio développeur";
    document.querySelector("#project-title").textContent = project.title;
    document.querySelector("#project-summary").textContent = project.summary;
    const tags = document.querySelector("#project-tags");
    project.tags.forEach((tag) => {
      const el = document.createElement("span");
      el.textContent = tag;
      tags.appendChild(el);
    });
    const typeList = async (selector, items) => {
      const list = document.querySelector(selector);
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      for (const item of items) {
        const li = document.createElement("li");
        list.appendChild(li);

        if (reducedMotion) {
          li.textContent = item;
          continue;
        }

        for (const character of item) {
          li.textContent += character;
          await new Promise((resolve) => setTimeout(resolve, 14));
        }

        await new Promise((resolve) => setTimeout(resolve, 250));
      }
    };

    typeList("#project-tasks", project.tasks);
    typeList("#project-learning", project.learning);
    document.querySelector("#project-note").textContent = project.note;
  }
}


// R6 RADAR — CONTACT
(() => {
  const toggle = document.querySelector("[data-radar-toggle]");
  const panel = document.querySelector("[data-radar-panel]");

  if (!toggle || !panel) return;

  let radarMap = null;
  let locating = false;

  const caption = panel.querySelector(".radar-caption");
  const status = panel.querySelector(".radar-status");

  function showLocationError(message) {
    caption.textContent = message;
    status.textContent = "● POSITION NON DISPONIBLE";
  }

  function createRadar(latitude, longitude) {
    // Arrondi des coordonnées : aucune position exacte n'est utilisée sur la carte.
    const approximate = [
      Math.round(latitude * 100) / 100,
      Math.round(longitude * 100) / 100
    ];

    caption.textContent = "POSITION APPROXIMATIVE · COORDONNÉES ARRONDIES";
    status.textContent = "● ZONE APPROXIMATIVE DÉTECTÉE";

    radarMap = L.map("contact-radar-map", {
      zoomControl: true,
      scrollWheelZoom: false
    }).setView(approximate, 11);

    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "Tiles © Esri",
        maxZoom: 19
      }
    ).addTo(radarMap);

    // Grand périmètre autour de la position arrondie.
    L.circle(approximate, {
      radius: 3500,
      color: "#55e58b",
      weight: 2,
      opacity: 0.9,
      fillColor: "#55e58b",
      fillOpacity: 0.12
    }).addTo(radarMap);

    const signal = L.divIcon({
      className: "radar-map-marker",
      html: '<span class="radar-marker-pulse"></span>',
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });

    L.marker(approximate, { icon: signal })
      .addTo(radarMap)
      .bindTooltip("ZONE APPROXIMATIVE — POSITION ARRONDIE");

    setTimeout(() => radarMap.invalidateSize(), 150);
  }

  function locateDevice() {
    if (locating || radarMap) return;

    if (!window.L) {
      showLocationError("ERREUR : SYSTÈME CARTOGRAPHIQUE INDISPONIBLE.");
      return;
    }

    if (!navigator.geolocation) {
      showLocationError("GÉOLOCALISATION NON PRISE EN CHARGE PAR CE NAVIGATEUR.");
      return;
    }

    locating = true;
    caption.textContent = "DEMANDE D'AUTORISATION DE LOCALISATION...";
    status.textContent = "● RECHERCHE DE POSITION";

    navigator.geolocation.getCurrentPosition(
      (position) => {
        locating = false;
        createRadar(
          position.coords.latitude,
          position.coords.longitude
        );
      },
      (error) => {
        locating = false;

        if (error.code === error.PERMISSION_DENIED) {
          showLocationError("LOCALISATION REFUSÉE : AUCUNE POSITION AFFICHÉE.");
        } else if (error.code === error.TIMEOUT) {
          showLocationError("DÉLAI DÉPASSÉ : POSITION NON DISPONIBLE.");
        } else {
          showLocationError("IMPOSSIBLE DE DÉTECTER LA POSITION DE CET APPAREIL.");
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 12000,
        maximumAge: 60000
      }
    );
  }

  toggle.addEventListener("click", () => {
    const opening = panel.hidden;

    panel.hidden = !opening;
    toggle.setAttribute("aria-expanded", String(opening));
    toggle.textContent = opening
      ? "DÉSACTIVER LE RADAR"
      : "ACTIVER LE RADAR ↗";

    if (opening) {
      if (radarMap) {
        setTimeout(() => radarMap.invalidateSize(), 100);
      } else {
        locateDevice();
      }
    }
  });
})();


// PROFIL — EFFET TERMINAL
(() => {
  const profile = document.querySelector(".page-hero");
  const content = document.querySelector(".content-grid");

  if (!profile || !content) return;

  const paragraphs = [
    ...document.querySelectorAll(
      ".page-hero .intro, " +
      ".content-grid .panel > p:not(.eyebrow), " +
      ".principle p, " +
      ".section-alt .section-note"
    )
  ];

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reducedMotion) return;

  const typeText = async (element) => {
    const original = element.textContent.replace(/\s+/g, " ").trim();

    if (!original) return;

    element.textContent = "";

    for (const character of original) {
      element.textContent += character;
      await new Promise(resolve => setTimeout(resolve, 14));
    }
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        observer.unobserve(entry.target);
        typeText(entry.target);
      });
    }, { threshold: 0.15 });

    paragraphs.forEach(paragraph => observer.observe(paragraph));
  } else {
    paragraphs.forEach(paragraph => typeText(paragraph));
  }
})();

// SKILLS — MÈCHE, EXPLOSION ET APPARITION DES CARTES
(() => {
  const launcher = document.querySelector("[data-skills-launcher]");
  const button = document.querySelector("[data-skills-ignite]");
  const status = document.querySelector("[data-skills-status]");
  const layout = document.querySelector(".skill-layout");

  if (!launcher || !button || !status || !layout) return;

  const cards = [...layout.querySelectorAll(".skill-card")];
  if (!cards.length) return;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  layout.classList.add("skills-armed");

  let running = false;
  let completed = false;

  button.addEventListener("click", () => {
    if (running) return;

    if (completed) {
      cards.forEach(card => card.classList.remove("is-visible"));
      launcher.classList.remove("is-exploded");
      button.textContent = "🧨 Allumer la mèche";
      status.textContent = "Système prêt · En attente d’allumage";
      completed = false;
    }

    running = true;
    button.disabled = true;
    launcher.classList.add("is-burning");
    status.textContent = "Mèche allumée · Déclenchement en cours...";

    const explode = () => {
      launcher.classList.remove("is-burning");
      launcher.classList.add("is-exploded");
      status.textContent = "BOUM ! Déploiement des compétences...";

      cards.forEach((card, index) => {
        setTimeout(() => {
          card.classList.add("is-visible");

          if (index === cards.length - 1) {
            setTimeout(() => {
              running = false;
              completed = true;
              button.disabled = false;
              button.textContent = "↻ Recommencer l’explosion";
              status.textContent =
                "Déploiement terminé · Toutes les compétences sont affichées";
              launcher.classList.remove("is-exploded");
            }, 600);
          }
        }, index * 145);
      });
    };

    if (reducedMotion) {
      explode();
    } else {
      setTimeout(explode, 1250);
    }
  });
})();


// NAVIGATION ACTIVE PAR DÉFILEMENT
(() => {
  const sections = document.querySelectorAll(".scroll-category[id]");
  const links = document.querySelectorAll('.nav a[href^="#"]');

  if (!sections.length || !links.length) return;

  const activate = (id) => {
    links.forEach((link) => {
      const active = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", active);

      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visible.length) activate(visible[0].target.id);
    },
    {
      rootMargin: "-20% 0px -55% 0px",
      threshold: [0, 0.1, 0.25, 0.5],
    },
  );

  sections.forEach((section) => observer.observe(section));

  links.forEach((link) => {
    link.addEventListener("click", () => {
      const id = link.getAttribute("href").slice(1);
      activate(id);
    });
  });
})();
