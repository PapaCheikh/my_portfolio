# Developer Island

Portfolio immersif de Papa Cheikh Gningue, construit avec Angular 21, TypeScript et Three.js. L’application vit dans ce dossier séparé : le portfolio historique à la racine du dépôt n’est pas modifié.

## Prérequis

- Node.js 20.19 ou supérieur
- npm récent

## Installation et lancement

```bash
cd developer-island
npm install
npm start
```

Ouvrir http://localhost:4200.

## Commandes

- ZQSD ou WASD / flèches : déplacement
- Maj (Shift) : courir
- Espace : sauter
- Souris : orienter la caméra (cliquer sur la scène pour capturer le pointeur)
- E : récupérer un fragment de données à proximité, ou découvrir une zone
- Fiche d’une zone : ouvrir son terminal interactif (profil, projets, technologies, parcours ou contact)
- Mission à l’écran : visiter les cinq zones et récupérer les cinq fragments lumineux
- Échap : libérer le curseur
- Navigation latérale : accès direct aux cinq zones, y compris sur écran tactile

## Contenu

- Headquarters : présentation et spécialités
- Projects Lab : Logika, MEDSEN, Tek-Tegui et Logidoo
- Tech Laboratory : Angular, TypeScript, JavaScript, Java, Spring Boot, NestJS, Flutter et MySQL
- Career Center : expériences et formations reprises du portfolio existant
- Contact Portal : email, GitHub et CV
- Terminaux interactifs pour consulter le contenu détaillé de chaque secteur
- Cinq fragments de données 3D à récupérer, avec compteur et animation
- Mission principale avec progression des zones visitées

Les liens de contact et le CV pointent vers les ressources présentes dans le dépôt ou le profil GitHub.

## Vérification

```bash
npm run build:production
```

Une intégration continue GitHub Actions exécute également le build de production à chaque modification de cette application sur la branche de travail et lors d'une pull request vers main.

## Déploiement Vercel

Le fichier `vercel.json` à la racine configure cette branche pour installer et construire l’application depuis `developer-island/`, puis publier `developer-island/dist/developer-island/browser`.

Pour garder le site historique intact, ne fusionner cette configuration sur la branche de production qu’au moment où tu souhaites remplacer le portfolio actuel. Le personnage utilise actuellement une animation procédurale (marche/course et saut) construite avec Three.js. Les modèles GLB/GLTF personnalisés, les textures détaillées et les tests sur appareils réels restent des améliorations à prévoir.
