# Roque Castel

Prototype d'un roguelike 2D en pixel art, jouable dans le navigateur (Phaser 3).
Un petit chevalier explore les Cachots d'un château nocturne, étages 1 à 10, salles générées au hasard à chaque partie.

## Jouer en local
Ouvrir un serveur statique dans ce dossier, par exemple `python3 -m http.server`, puis aller sur http://localhost:8000.

## Commandes
- Flèches : se déplacer, flèche haut : sauter (bas + saut sur une corniche : descendre)
- X : épée (bas + X en l'air : coup vers le bas), C : roulade, Échap : pause et carte
- Manette : A saut, X épée, B roulade, Start pause. Téléphone : boutons à l'écran.

## Fichiers
- `js/sprites.js` : pixel art généré par code
- `js/audio.js` : musique et bruitages synthétisés (Web Audio)
- `js/world.js` : sauvegarde, génération des étages, répliques, commandes
- `js/player.js` : le chevalier
- `js/game.js` : salles, ennemis, coffres, boss
- `js/scenes.js` : accueil, entrée du château et marchand, interface, pause, mort, victoire
