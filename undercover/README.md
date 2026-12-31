# Undercover

Jeu de mots secrets pour 3 à 20 personnes, sur un seul téléphone. HTML, CSS et JavaScript, sans dépendance ni compilation.

- **Jouer** : ouvrir `index.html`, ou `npm start` depuis ce dossier.
- **Tester les règles** : `npm test`.
- **Installer sur un téléphone** : héberger le dossier en HTTPS, puis « Ajouter à l'écran d'accueil ». L'app fonctionne ensuite hors ligne.

| Fichier | Rôle |
| --- | --- |
| `words.js` | Paires de mots par thème |
| `engine.js` | Règles, sans affichage |
| `avatars.js` | Personnages et décor en SVG |
| `app.js` | Écrans et sauvegarde locale |

Polices Bowlby One et Rubik, licence SIL OFL (voir `fonts/`).
