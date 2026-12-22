# Triade

Mini RTS 1v1 en ligne, dans le navigateur : https://greg2fram2.github.io/triade/

Tu ne contrôles pas tes unités, seulement ta stratégie : quoi recruter, débloquer et améliorer, quoi récolter, quand fortifier le château, attaquer, défendre ou sonner l'alerte milice.

Aucun bonus de dégâts entre unités, les contres viennent du comportement :

- **Grunt** : costaud. En défense et immobile, son bouclier bloque 75 % des dégâts de flèches.
- **Archer** : tire de loin et recule devant les grunts, gêné au contact : dégâts divisés par deux, et il rate un cavalier sur deux même arrêté.
- **Cavalier** : esquive la moitié des flèches au galop, percute et sonne sa cible. Une fois arrêté, il est vulnérable.
- **Catapulte** : dégâts de zone, boulet lent et précis sur les cibles immobiles, qui blesse aussi ses propres troupes. Contre un château, elle tire de plus loin que les tours. Ne tire ni au contact ni dans une mêlée, et rate souvent ce qui bouge.
- **Dragon** : vole, crache du feu (au niveau 2, touche aussi les voisins de la cible). Seuls les archers et les tours du château peuvent le toucher.
- **Paysan** : rapporte l'or et le bois. Il ne meurt pas : il court se cacher au château quand un ennemi approche et ressort quand la voie est libre. Les gisements s'épuisent, il faut aller de plus en plus loin.

Au départ, seulement paysans et grunts. Trois technologies à acheter : archers + catapultes, cavaliers, dragons. Chaque unité peut passer au niveau 2 (+15 % de vie et de dégâts). À partir du niveau 2, le château a des douves qui blessent grunts et cavaliers au pied des murs.

**Alerte milice** : tous les paysans deviennent des grunts qui défendent le camp, sans suivre l'ordre d'attaque. Ils peuvent mourir. Après 5 s sans combat pour tout le groupe, les survivants redeviennent paysans. Recharge : 30 s.

**Château** : ses tours couvrent la ligne de défense et tuent un grunt en 3 tirs.

La rivière ralentit tout le monde sauf les dragons et casse l'élan des cavaliers. L'or coule de plus en plus vite, mort subite à 3:00.

Une unité immobile et hors combat regagne 3 % de sa vie par seconde.

Le bot Expert joue avec les mêmes règles et le même or que toi. Pour chaque option, il simule environ 26 secondes de la suite sur une copie de la partie et garde la meilleure (section `Bot Expert`, réglages dans `BOT`).

Technique : une seule page statique. L'hôte simule la partie, l'invité reçoit l'état 20 fois par seconde en WebRTC (PeerJS, copie locale dans `peerjs.min.js`). Les réglages sont en haut du script de `index.html` (`TYPES`, `TECH`, `LVCOST`, `NODES`, `DEF`, `SUDDEN`...). Si le format des messages change, augmenter `VERSION`.
