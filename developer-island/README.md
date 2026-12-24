# Developer Island

Nouvelle expérience portfolio en Angular 21 + Three.js. Cette application est volontairement isolée dans son propre dossier : le portfolio HTML/CSS/JavaScript à la racine du dépôt reste intact.

## Prérequis

- Node.js compatible avec Angular 21
- npm

## Lancer en local

```bash
cd developer-island
npm install
npm start
```

Ouvrir ensuite http://localhost:4200.

## Commandes

- ZQSD ou WASD : déplacement
- Souris : orienter la caméra après avoir cliqué sur la scène
- E : ouvrir la fiche de la zone la plus proche
- Échap : libérer le curseur
- Les boutons à droite permettent aussi de rejoindre directement une zone

## Première étape livrée

- Scène Three.js avec océan, île flottante, végétation, ciel et bâtiments
- Personnage 3D provisoire et caméra de suivi à la troisième personne
- Déplacement clavier avec limite de l'île
- Panneaux de navigation et fiches des cinq zones
- Interface responsive et réduction des animations CSS

## Suite prévue

1. Remplacer le personnage et les bâtiments provisoires par des modèles GLB optimisés.
2. Ajouter des collisions précises, des animations de marche et des interactions par proximité.
3. Enrichir les fiches projets, compétences, expériences et contact à partir du contenu validé du portfolio.
4. Ajouter une navigation alternative complète et un mode mobile tactile.
5. Tester le build et les performances avant de préparer le déploiement.

L'application n'est pas encore configurée comme racine de déploiement Vercel : la production actuelle n'est donc pas impactée.