# Triade

Mini RTS 1v1 en ligne, dans le navigateur : https://greg2fram2.github.io/triade/

Tu ne contrôles pas tes unités, seulement ta stratégie : quoi recruter, débloquer et améliorer, quoi récolter, quand fortifier le château, attaquer, ou défendre.

Aucun bonus de dégâts entre unités, les contres viennent du comportement :

- **Grunt** : costaud. En défense et immobile, son bouclier bloque 90 % des dégâts de flèches et 70 % des boulets.
- **Archer** : tire de loin et recule devant les grunts, gêné au contact : dégâts divisés par deux, et il rate un cavalier sur deux même arrêté.
- **Cavalier** : esquive la moitié des flèches au galop, percute et sonne sa cible. Une fois arrêté, il est vulnérable. En passant en défense, les cavaliers avancés décrochent aussitôt.
- **Catapulte** : dégâts de zone, boulet lent et précis sur les cibles immobiles, qui blesse aussi ses propres troupes. Sa portée dépasse un peu celle des tours. Ne tire ni au contact ni dans une mêlée, rate souvent ce qui bouge, et reste figée un instant après chaque tir.
- **Dragon** : vole, crache du feu (au niveau 2, touche aussi les voisins de la cible). Seuls les archers, les mages de niveau 2 et les tours du château peuvent le toucher.
- **Mage** : reste en retrait. Toutes les 5 s, il change un soldat mort de son camp en zombie : plus fragile, moins fort et plus lent qu'un grunt. Un zombie ne laisse pas de cadavre. Au niveau 2, le mage se bat aussi : il tire à distance, dragons compris. Les corps restent 14 s au sol, les catapultes ne se relèvent pas.
- **Paysan** : rapporte l'or et le bois. Il ne meurt pas : il court se cacher au château quand un ennemi approche et ressort quand la voie est libre. Les gisements s'épuisent, il faut aller de plus en plus loin. Il respecte toujours la consigne (or, mixte, bois) et ne change de ressource que si elle est épuisée de son côté.

Au départ, seulement paysans et grunts. Quatre technologies à acheter : archers + catapultes, cavaliers, dragons, mages. Niveau 2 : paysan 15 par voyage au lieu de 10, grunt +40 % de vie, archer +30 % de portée, cavalier +30 % de dégâts, catapulte 20 % plus rapide, dragon souffle de zone, mage qui se met à tirer à distance (dégâts de l'archer, portée un peu plus courte). À partir du niveau 2, le château a des douves qui blessent grunts et cavaliers au pied des murs.

**Garnison** : chaque paysan réfugié au château accélère les tirs des tours de 12 %.

**Château** : ses tours couvrent la ligne de défense et tuent un grunt en 3 tirs.

**Carte** : générée au début de chaque partie, toujours symétrique. Rivières au centre, devant les châteaux, ou nulle part ; gisements à des endroits et en quantités variables ; buissons qui coupent la vue ; parfois un puits central, qui se remplit à des moments aléatoires et donne 200 d'or au camp du premier qui le touche.

Chaque unité met un peu de temps à se former (de 2 s pour un grunt à 6 s pour un dragon), mais il n'y a pas de file : tout ce qui est payé se forme en même temps, dans la limite de 40.

Une rivière ralentit tout le monde sauf les dragons et casse l'élan des cavaliers. L'or coule de plus en plus vite, mort subite à 3:00 (plus d'amélioration d'unités à partir de là).

Une unité immobile et hors combat regagne 3 % de sa vie par seconde.

Le bot Expert joue avec les mêmes règles et le même or que toi, et ne voit que ce qui est visible à l'écran : il estime ton or, tes technologies et tes achats. Pour chaque option, il simule 34 secondes de la suite contre plusieurs réactions possibles, sur plusieurs coeurs du processeur (`bot.js`, `worker.js`).

## Le Siège, 2 contre 1 (`siege.html`)

Trois joueurs. À gauche, deux châteaux alliés : paysans, or, bois, troupes et améliorations comme au 1 contre 1, avec trois ordres (défendre, aider l'autre château, attaquer le portail), un don d'or et une pluie de feu. À droite, le méchant répartit ses points entre seize unités pour chacune de ses 8 vagues, vise un des deux châteaux et déclenche les deux événements de la carte. De petites unités sortent sans arrêt du portail. Les alliés gagnent s'ils tiennent les 8 vagues ou détruisent le portail, le méchant si les deux châteaux tombent. Les places vides, ou les joueurs déconnectés, sont jouées par l'ordi. L'équilibre favorise le méchant, sauf si les alliés jouent en équipe : leurs troupes côte à côte sont plus fortes (`UNI`) et deux pluies de feu lancées ensemble au même endroit deviennent une tempête (`STORM`). Mesuré entre ordis : environ 70 % de victoires du méchant contre des alliés chacun pour soi, 40 % contre des alliés coordonnés. Chaque ennemi tué rapporte un peu d'or, et des tas d'or apparaissent sur la carte : un clic y envoie les troupes les plus proches. Les améliorations sont très chères, il faut se spécialiser. Musique : `musique.js` enchaîne les phases de `musique/`, écrites dans `musique/compo.py` et rendues avec FluidSynth et la banque libre FluidR3 GM. Moteur et ordi : `war.js` (réglages en haut), affichage et réseau : `siege-ui.js`.

Technique : page statique (`index.html`), moteur sans affichage (`engine.js`). L'hôte simule la partie, l'invité reçoit l'état 20 fois par seconde en WebRTC (PeerJS, copie locale dans `peerjs.min.js`). Les réglages sont en haut de `engine.js` (`TYPES`, `TECH`, `LVCOST`, `WELL_GOLD`, `DEF`, `SUDDEN`...). Si le format des messages change, augmenter `VERSION`. À chaque publication, changer aussi le `?v=` des scripts.

Style graphique : « Illustré » (images dans `skins/`, affichage dans `skins.js`) ou « Épuré » (tout en formes vectorielles). Le choix est local à chaque joueur. Trois camps au choix (humains, orcs, morts-vivants), purement visuels ; l'adversaire voit le tien.
