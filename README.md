# Triade

Mini RTS 1v1 en ligne, dans le navigateur : https://greg2fram2.github.io/triade/

Tu ne contrôles pas tes unités, seulement ta stratégie : quoi recruter, quoi récolter, quand fortifier le château, attaquer, défendre ou déclencher la Furie.

Aucun bonus de dégâts entre unités, les contres viennent du comportement :

- **Grunt** : costaud. En défense et immobile, son bouclier bloque 75 % des dégâts de flèches.
- **Archer** : tire de loin et recule devant les grunts, fragile au contact.
- **Cavalier** : esquive la moitié des flèches au galop, percute et sonne sa cible. Une fois arrêté, il est vulnérable.
- **Catapulte** : dégâts de zone, portée supérieure aux tours. Ne tire ni au contact ni dans une mêlée, et rate souvent ce qui bouge.
- **Paysan** : rapporte l'or et le bois. Les gisements s'épuisent, il faut aller de plus en plus loin.

La rivière ralentit tout le monde et casse l'élan des cavaliers. L'or coule de plus en plus vite, mort subite à 3:00.

Technique : une seule page statique. L'hôte simule la partie, l'invité reçoit l'état 20 fois par seconde en WebRTC (PeerJS, copie locale dans `peerjs.min.js`). Les réglages sont en haut du script de `index.html` (`TYPES`, `NODES`, `DEF`, `SUDDEN`...). Si le format des messages change, augmenter `VERSION`.
