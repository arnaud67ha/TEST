# Undercover

Jeu de mots secrets pour 3 à 20 personnes, sur un seul téléphone. HTML, CSS et JavaScript, sans dépendance ni compilation.

- **Jouer** : ouvrir `index.html`, ou `npm start` depuis ce dossier.
- **Tester les règles** : `npm test`.
- **Installer sur un téléphone** : héberger le dossier en HTTPS, puis « Ajouter à l'écran d'accueil ». L'app fonctionne ensuite hors ligne.

Le mode extrême 18+ s'active depuis l'accueil, après confirmation. Il ajoute deux thèmes explicites et des gages refusables ; ils restent invisibles en mode classique.

| Fichier | Rôle |
| --- | --- |
| `words.js` | Paires de mots par thème et gages |
| `engine.js` | Règles, sans affichage |
| `avatars.js` | Personnages et décor en SVG |
| `app.js` | Écrans et sauvegarde locale |

Polices Bowlby One et Rubik, licence SIL OFL (voir `fonts/`).
