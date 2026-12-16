# Code secret en couleurs

Jeu web solo inspiré du Mastermind, réalisé pour le cours Atelier techno à la HEG Genève avec l’aide de Codex. Version publiée : **0.4.1** (13 décembre 2026) ; contrat API : **0.2**.

- **Jouer :** [maissa004.github.io/code-secret](https://maissa004.github.io/code-secret/)
- **Dépôt :** [Maissa004/code-secret](https://github.com/Maissa004/code-secret)
- **Progression, procédures et preuves détaillées :** [HISTORIQUE.md](HISTORIQUE.md)

## Règles et sources

- Trouver un code fixe et caché de **quatre couleurs** parmi rouge, bleu, vert, jaune, orange et violet. Les répétitions sont autorisées.
- Chaque proposition contient quatre couleurs ordonnées et modifiables avant validation. Le joueur dispose de **dix essais**.
- Une proposition incomplète ou invalide est refusée avec une explication, sans consommer d’essai ni modifier l’historique. Chaque proposition valide consomme un essai et reste visible avec ses indices.
- Les indices comptent d’abord les couleurs bien placées, puis les couleurs présentes ailleurs parmi les occurrences restantes. Chaque occurrence compte une seule fois ; les indices ne désignent pas les positions.
- Quatre bien placées donnent la victoire, **même au dixième essai**. Dix propositions incorrectes donnent la défaite ; les propositions sont ensuite bloquées dans les deux cas.
- Après une défaite uniquement, le code est révélé avec ses noms. « Nouvelle partie » masque la solution, vide les essais et l’historique, puis tire un nouveau code. Le même code peut revenir par hasard.

Références du professeur : *Projet — Code secret en couleurs*, édition 2.2 et annexe **code-couleurs-1.0** ; *API commune de test*, contrat **0.2**, édition Google 1.5 ; ateliers 4, 7 et 8 pour le démarrage et les tests.

La révélation après défaite est une évolution autorisée par le professeur selon le retour de l’étudiante du 18 novembre. Elle diffère de l’interdiction initiale de révélation indépendante du contrat écrit ; aucun secret ni méthode de révélation n’a été ajouté à l’API commune.

## Jouer et utiliser la PWA

En local, ouvrir `index.html` : aucune compilation nécessaire. En ligne, cliquer sur la palette pour remplir les positions ; pour corriger, sélectionner une position puis une couleur. « Effacer » vide la sélection sans consommer d’essai. Les boutons s’utilisent aussi avec Tab, Entrée et Espace.

Pour installer le jeu, ouvrir le lien normal en HTTPS et utiliser « Installer le jeu » lorsque le navigateur le propose. Après une première visite connectée et le message **« Le jeu est prêt à être utilisé hors connexion. »**, le jeu normal peut être rechargé hors ligne. L’installation dépend du navigateur ; l’ouverture directe du fichier local n’active pas la PWA.

Le bandeau **« Mettre à jour »** laisse le joueur choisir quand recharger : cette action recommence la partie. Les fichiers publics sont mis en cache ; ni le secret ni l’historique ne sont sauvegardés. Fermer ou recharger recommence une partie. Le mode API nécessite une connexion et contourne le cache.

## Choix réalisés avec Codex

- **HTML, CSS et JavaScript sans framework**, pour une application simple à comprendre et compatible avec GitHub Pages, sans serveur applicatif.
- **Un moteur et un état partagés** par l’interface et l’API, afin de conserver les mêmes règles et de vérifier leur cohérence.
- **Une palette commune** plutôt que quatre listes déroulantes : sélection directe, correction ciblée, noms des couleurs et repère de position active conservés.
- **Fond lilas pastel, textes violets, cartes blanches et planète bleue**, selon la maquette approuvée. Historique à côté du jeu et règles dessous ; sur petit écran : jeu, historique, règles.
- Conservation des tests existants lors des évolutions. Codex aide à développer et vérifier ; l’étudiante relit les choix et réalise des essais manuels. [Détail des décisions](HISTORIQUE.md#choix-du-projet).

Organisation : `engine.js` contient les règles, `script.js` relie l’interface et l’API, `index.html` et `style.css` définissent la présentation. `pwa.js`, `service-worker.js`, le manifeste et les icônes assurent la PWA ; `tests/` contient les vérifications du dépôt.

## Accéder à l’API

Ouvrir [le mode test `?test=1`](https://maissa004.github.io/code-secret/?test=1), puis la console du navigateur (F12). Ce mode attend un démarrage ; le lien normal lance une partie automatiquement et n’expose pas `window.codeSecretTest`.

L’API propose `getConfig()`, `startGame(options?)`, `submitGuess(guess)` et `getState()`. Attendre chaque opération asynchrone avant la suivante. Exemple reproductible :

```javascript
await window.codeSecretTest.startGame({secret: ["rouge", "rouge", "bleu", "vert"]});
await window.codeSecretTest.submitGuess(["rouge", "bleu", "rouge", "rouge"]);
window.codeSecretTest.getState();
```

**Attendu :** `status: "playing"`, `attempts: 1`, un essai dans l’historique, `lastError: null` et `lastResult: {wellPlaced: 1, misplaced: 2}`. L’écran doit montrer les mêmes indices. La séquence complète des six tests manuels, avec chaque commande à copier et son résultat attendu, est conservée dans [Tests API manuels du 16 décembre](HISTORIQUE.md#tests-api-manuels-du-16-décembre-2026). Pour jouer normalement, retirer `?test=1`.

## Tests déjà exécutés

Bilan des exécutions existantes, réorganisé le 16 décembre 2026. **Aucun nouveau test n’a été lancé pour cette modification documentaire.**

| Date / application | Type et résultat attendu | Observé |
| --- | --- | --- |
| 16 décembre — publiée 0.4.1, API 0.2 | Même série API étendue, Edge 158.0.4370.61 / Windows : réponses et transitions attendues | **2 661 cas conformes**, 0 écart, 0 sans résultat ; 6 contrôles visuels « manuel », aucun cas restant. |
| 16 décembre — API publiée, version visée 0.4.1 | Six étapes manuelles : démarrage, refus incomplet, indices avec doublons, victoire, refus après fin, redémarrage | L’étudiante confirme avoir refait les tests et que tout fonctionne. Confirmation globale, sans relevé individuel de console ; navigateur et appareil non reconfirmés. |
| 2 décembre — publiée 0.4, API 0.2 | Testeur API, Edge 158.0.4370.33 / Windows : réponses et transitions attendues | **2 661 cas conformes**, 0 écart, 0 sans résultat ; **6 contrôles visuels « manuel »** parmi 2 667 cas lancés. |
| 9 décembre — publiée 0.4 | Playwright, Edge 158.0.4370.61 / Windows : actions visibles et affichages attendus | **21 parcours réussis**, 0 écart et 0 non vérifié ; **43 captures**. Sélection, correction, refus, indices, fins de partie, redémarrage, clavier et écrans simulés 320/390 px. |
| 13 décembre — locale 0.4.1 | Node.js : moteur, DOM et cache simulés conformes | **27 tests réussis, 0 échec.** |
| 13 décembre — locale 0.4.1 | Edge 158.0.4370.61 : PWA, API, clavier, correction, mise à jour et petit écran | Contrôles réussis ; mise à jour vers 0.4.2 **simulée localement**. |
| 13 décembre — publiée 0.4.1 | Edge 158.0.4370.61 : HTTPS, cache, cohérence API/écran et hors-ligne | Contrôles réussis : indices 1 / 2, compteur 1, rechargement hors connexion et proposition acceptée. Fichiers publics comparés au local. |

**Essais manuels de l’étudiante :** avec deux couleurs, validation refusée, compteur et historique inchangés (date et version non relevées). Le 13 décembre, sur Samsung Internet / téléphone Samsung, démarrage automatique et possibilité de jouer directement confirmés sur 0.4.1. Des essais antérieurs d’installation et d’ouverture sur ordinateur et téléphone, ainsi qu’un essai hors connexion sur téléphone, ont été rapportés ; leurs dates et versions exactes ne sont pas relevées.

**Essais croisés et extérieurs :** le 16 décembre, l’étudiante rapporte avoir testé les jeux de **deux camarades**, et avoir fait essayer son propre jeu par **un camarade et une personne extérieure**. Les observations détaillées, dates exactes, versions et appareils ne sont pas encore renseignés ; aucun résultat de réussite n’est déduit de cette seule participation. [Trace des essais](HISTORIQUE.md#essais-croisés-et-extérieurs--retour-du-16-décembre-2026).

Les attentes, observations, environnements, chemins des rapports locaux et limites sont conservés dans [le bilan détaillé](HISTORIQUE.md#vérifications). Les deux testeurs sont dans les dossiers voisins `testeur-api` et `testeur-interface`, hors du dépôt du jeu : leurs rapports ne sont pas accessibles depuis GitHub Pages.

Pour relancer les tests du dépôt avec Node.js :

```sh
node --test tests/engine.test.cjs tests/interface.test.cjs tests/pwa.test.cjs
```

Avec Playwright et Edge disponibles : `node tests/pwa-browser.cjs` pour le scénario local et `node tests/pwa-published.cjs` pour le site HTTPS. Ces scripts utilisent des profils temporaires et ne constituent pas une installation native manuelle. [Procédures et maintenance PWA](HISTORIQUE.md#installer-et-utiliser-la-pwa).

## Limites et rendu final

- La série API complète a été rejouée sur **0.4.1 le 16 décembre**. La série complète d’interface reste celle de **0.4** ; **0.4.1** a aussi reçu les 27 tests et les contrôles ciblés. Les résultats ne valent pas certification générale ni validation par l’outil du professeur.
- La série API couvre notamment toutes les 1 296 propositions pour **deux secrets fixés** (2 592 couples), pas tous les couples possibles. Ses six contrôles visuels ne sont pas déclarés réussis automatiquement.
- Les petits écrans automatisés sont des simulations. La relecture complète des captures, les lecteurs d’écran et les autres navigateurs restent non vérifiés. Le cycle PWA complet entre deux publications réelles n’a pas été contrôlé de bout en bout.
- Les essais sur les jeux de deux camarades et les essais reçus sont rapportés ; leurs observations concrètes restent à préciser pour le bref retour demandé. Une correction fonctionnelle du jeu avec preuve avant/après reste à documenter. Aucun bonus de mutation réalisé.

**J1 :** le tag `jalon-1` conserve la version de remise 0.2 ; il n’est pas déplacé. **J2, 18 décembre 2026 :** préparer la version repérée par `final`, les liens du dépôt et du jeu, la documentation et le retour sur un camarade, puis la vidéo individuelle de **4 à 5 minutes** pour Cyberlearn. Vérifier l’heure et les éléments exacts sur Cyberlearn ; aucun dépôt de remise n’est déclaré effectué ici.

Le projet ne contient ni compte utilisateur, paiement, classement en ligne, service d’IA intégré ni clé API. Les conversations, données personnelles et vidéos de présentation restent hors du dépôt. La PWA répond à la consigne complémentaire rapportée le 25 novembre. [Historique des jalons](HISTORIQUE.md#jalons).
