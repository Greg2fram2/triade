# Triade

Mini RTS 1v1 en ligne, dans le navigateur : https://greg2fram2.github.io/triade/

Tu ne contrôles pas tes unités, seulement ta stratégie : quoi recruter, débloquer et améliorer, quoi récolter, quand fortifier le château, attaquer, ou défendre.

Aucun bonus de dégâts entre unités, les contres viennent du comportement :

- **Grunt** : costaud. En défense et immobile, son bouclier bloque 90 % des dégâts de flèches et 70 % des boulets.
- **Archer** : tire de loin et recule devant les grunts, gêné au contact : dégâts divisés par deux, et il rate un cavalier sur deux même arrêté.
- **Cavalier** : esquive la moitié des flèches au galop, percute et sonne sa cible. Une fois arrêté, il est vulnérable. En passant en défense, les cavaliers avancés décrochent aussitôt.
- **Catapulte** : dégâts de zone, boulet lent et précis sur les cibles immobiles, qui blesse aussi ses propres troupes. Sa portée dépasse un peu celle des tours. Ne tire ni au contact ni dans une mêlée, et rate souvent ce qui bouge.
- **Dragon** : vole, crache du feu (au niveau 2, touche aussi les voisins de la cible). Seuls les archers et les tours du château peuvent le toucher.
- **Paysan** : rapporte l'or et le bois. Il ne meurt pas : il court se cacher au château quand un ennemi approche et ressort quand la voie est libre. Les gisements s'épuisent, il faut aller de plus en plus loin.

Au départ, seulement paysans et grunts. Trois technologies à acheter : archers + catapultes, cavaliers, dragons. Niveau 2 : paysan 15 par voyage au lieu de 10, grunt +40 % de vie, archer +30 % de portée, cavalier +30 % de dégâts, catapulte 20 % plus rapide, dragon souffle de zone. À partir du niveau 2, le château a des douves qui blessent grunts et cavaliers au pied des murs.

**Garnison** : chaque paysan réfugié au château accélère les tirs des tours de 12 %.

**Château** : ses tours couvrent la ligne de défense et tuent un grunt en 3 tirs.

La rivière ralentit tout le monde sauf les dragons et casse l'élan des cavaliers. L'or coule de plus en plus vite, mort subite à 3:00 (plus d'amélioration d'unités à partir de là).

Une unité immobile et hors combat regagne 3 % de sa vie par seconde.

Le bot Expert joue avec les mêmes règles et le même or que toi, et ne voit que ce qui est visible à l'écran : il estime ton or, tes technologies et tes achats. Pour chaque option, il simule 34 secondes de la suite contre plusieurs réactions possibles, sur plusieurs coeurs du processeur (`bot.js`, `worker.js`).

Technique : page statique (`index.html`), moteur sans affichage (`engine.js`). L'hôte simule la partie, l'invité reçoit l'état 20 fois par seconde en WebRTC (PeerJS, copie locale dans `peerjs.min.js`). Les réglages sont en haut de `engine.js` (`TYPES`, `TECH`, `LVCOST`, `NODES`, `DEF`, `SUDDEN`...). Si le format des messages change, augmenter `VERSION`. À chaque publication, changer aussi le `?v=` des scripts.
