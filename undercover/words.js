// Paires de mots : « mot A/mot B ». L'app tire au sort lequel va aux civils.
var PACKS = (() => {
  const p = (id, name, text) => ({ id, name, pairs: text.trim().split(/\s*[,\n]\s*/).map(x => x.split('/')) });
  return [
    p('table', 'À table', `Croissant/Pain au chocolat, Raclette/Fondue, Crêpe/Gaufre, Ketchup/Mayonnaise, Café/Thé, Burger/Kebab
Pizza/Quiche, Sushi/Maki, Miel/Confiture, Fraise/Framboise, Citron/Pamplemousse, Beurre/Margarine
Yaourt/Fromage blanc, Bière/Cidre, Champagne/Mousseux, Couscous/Paella, Lasagnes/Cannellonis, Frites/Chips
Camembert/Brie, Sel/Sucre, Moutarde/Wasabi, Glace/Sorbet, Macaron/Meringue, Nutella/Beurre de cacahuète
Pêche/Abricot, Courgette/Concombre, Saucisson/Chorizo, Huître/Moule, Soupe/Purée, Tiramisu/Mille-feuille
Vin rouge/Vin blanc, Pop-corn/Barbe à papa, Baguette/Biscotte, Omelette/Œuf au plat`),
    p('nature', 'Animaux et nature', `Chien/Loup, Chat/Lynx, Abeille/Guêpe, Papillon/Libellule, Lion/Tigre, Cheval/Âne, Crocodile/Lézard
Dauphin/Requin, Grenouille/Crapaud, Lapin/Écureuil, Souris/Hamster, Chameau/Lama, Pigeon/Mouette, Corbeau/Pie
Pingouin/Autruche, Cerf/Chèvre, Hérisson/Porc-épic, Escargot/Limace, Araignée/Scorpion, Poule/Canard
Lac/Étang, Mer/Océan, Montagne/Colline, Volcan/Geyser, Rose/Tulipe, Sapin/Cactus, Neige/Grêle, Orage/Tempête
Soleil/Lune, Étoile/Planète, Forêt/Jungle, Plage/Désert, Crabe/Homard, Panda/Koala`),
    p('objets', 'Objets du quotidien', `Fourchette/Cuillère, Couteau/Ciseaux, Stylo/Crayon, Livre/Magazine, Lampe/Bougie, Canapé/Fauteuil
Douche/Baignoire, Savon/Shampoing, Brosse/Peigne, Miroir/Fenêtre, Oreiller/Coussin, Couette/Plaid, Montre/Réveil
Lunettes/Lentilles, Sac à dos/Valise, Parapluie/Parasol, Chaise/Tabouret, Marteau/Tournevis, Aspirateur/Balai
Four/Micro-ondes, Frigo/Congélateur, Casserole/Poêle, Clé/Badge, Bague/Bracelet, Écharpe/Bonnet, Gants/Moufles
Baskets/Chaussons, Cravate/Nœud papillon, Échelle/Escalier, Tapis/Rideau, Timbre/Carte postale, Télécommande/Manette
Mouchoir/Serviette, Ordinateur/Tablette`),
    p('voyage', 'Lieux et voyages', `Paris/Londres, New York/Los Angeles, Espagne/Italie, Belgique/Suisse, Bretagne/Normandie, Maroc/Tunisie
Japon/Chine, Tour Eiffel/Arc de Triomphe, Hôtel/Auberge, Camping/Caravane, Avion/Hélicoptère, Train/Métro
Bus/Tramway, Vélo/Trottinette, Moto/Scooter, Bateau/Sous-marin, Aéroport/Gare, Musée/Galerie, Cinéma/Théâtre
Piscine/Aquaparc, Château/Manoir, Église/Cathédrale, Pont/Tunnel, Hôpital/Pharmacie, École/Université
Bibliothèque/Librairie, Supermarché/Marché, Restaurant/Cantine, Passeport/Permis de conduire, Autoroute/Route
Zoo/Cirque, Parc d'attractions/Fête foraine, Île/Presqu'île, Taxi/Limousine`),
    p('pop', 'Culture pop', `Batman/Superman, Harry Potter/Gandalf, Star Wars/Star Trek, Mario/Sonic, Astérix/Lucky Luke, Tintin/Spirou
Netflix/YouTube, Instagram/TikTok, Facebook/LinkedIn, Pikachu/Totoro, Minecraft/Lego, Le Roi lion/Bambi
Titanic/Avatar, Sherlock Holmes/Hercule Poirot, James Bond/Jason Bourne, Dracula/Frankenstein, Zombie/Fantôme
Sorcière/Fée, Pirate/Corsaire, Chevalier/Samouraï, Père Noël/Père Fouettard, Dragon/Dinosaure, Vampire/Loup-garou
Cendrillon/Blanche-Neige, Shrek/Hulk, Monopoly/La Bonne Paye, Échecs/Dames, Scrabble/Mots croisés, Uno/Belote
Guitare/Violon, Piano/Accordéon, Rap/Slam, Podcast/Radio, Dessin animé/Manga`),
    p('sport', 'Sports et loisirs', `Football/Rugby, Tennis/Badminton, Ski/Snowboard, Surf/Planche à voile, Boxe/Karaté, Basket/Handball
Judo/Sumo, Golf/Croquet, Natation/Plongée, Course à pied/Randonnée, Escalade/Accrobranche, Yoga/Pilates
Bowling/Pétanque, Fléchettes/Tir à l'arc, Parachute/Parapente, Patin à glace/Roller, Danse/Gymnastique
Billard/Baby-foot, Pêche à la ligne/Chasse, Poker/Loto, Puzzle/Rubik's Cube, Tricot/Couture, Peinture/Dessin
Photo/Vidéo, Jardinage/Bricolage, Karaoké/Concert, Escape game/Chasse au trésor, Équitation/Polo, Canoë/Paddle
Tour de France/Marathon, Arbitre/Entraîneur, Médaille/Trophée`),
    p('vie', 'Métiers et vie', `Médecin/Infirmier, Policier/Gendarme, Pompier/Secouriste, Avocat/Juge, Boulanger/Pâtissier, Coiffeur/Barbier
Professeur/Animateur, Acteur/Mannequin, Dentiste/Orthodontiste, Facteur/Livreur, Serveur/Barman, Plombier/Électricien
Journaliste/Écrivain, Magicien/Clown, Pilote/Astronaute, Maire/Président, Mariage/Baptême, Anniversaire/Nouvel An
Noël/Pâques, Halloween/Carnaval, Vacances/Week-end, Réunion/Entretien d'embauche, Sieste/Grasse matinée
Rêve/Cauchemar, Rire/Sourire, Colère/Jalousie, Amour/Amitié, Frère/Cousin, Belle-mère/Grand-mère, Voisin/Colocataire
Bébé/Adolescent, Parfum/Déodorant, Tatouage/Piercing, Chewing-gum/Dentifrice`),
    p('soiree', 'Entre adultes', `Bisou/Câlin, Ex/Plan cul, Tinder/Speed dating, Mojito/Spritz, Tequila/Vodka, Bar/Boîte de nuit, Gueule de bois/Insomnie
Vin/Bière, Shot/Cocktail, Slip/Caleçon, String/Culotte, Bikini/Maillot une pièce, Coup de foudre/Coup d'un soir
Premier rendez-vous/Demande en mariage, Infidélité/Mensonge, Divorce/Rupture, Strip-tease/Pole dance
Enterrement de vie de garçon/Mariage, Sexto/Lettre d'amour, Ronflement/Mauvaise haleine, Massage/Sauna
Casino/Paris sportifs, Belle-famille/Collègues, Lune de miel/Saint-Valentin, Suçon/Coup de soleil, Impôts/Loyer
Naturisme/Plage, Aphrodisiaque/Chocolat, After/Before, Préservatif/Pilule`),
  ];
})();
if (typeof module !== 'undefined') module.exports = PACKS;
