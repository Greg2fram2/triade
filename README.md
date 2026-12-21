# Triade

Mini RTS 1v1 en ligne, dans le navigateur : https://greg2fram2.github.io/triade/

Tu ne contrôles pas tes unités, seulement ta stratégie : quoi recruter, quand améliorer la mine, attaquer ou défendre, et quand déclencher la Furie.

- Archers > Grunts > Catapultes > Archers
- L'or coule de plus en plus vite, mort subite à 3:00
- L'hôte crée une partie et envoie le lien, l'invité clique et ça démarre

Technique : une seule page statique. L'hôte simule la partie, l'invité reçoit l'état 20 fois par seconde en WebRTC (PeerJS, copie locale dans `peerjs.min.js`). Tous les réglages d'équilibrage sont en haut du script de `index.html` (`TYPES`, `MULT`, `SUDDEN`...).
