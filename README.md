# Emotion pad · prototipo

Prototipo interattivo di un pad bidimensionale (sensazione × energia) per il tracciamento emotivo.

Aprilo da telefono: https://francescolucchiari.github.io/emotion-pad-prototype/

Su Android (Chrome) il pad vibra a ogni scatto sulla griglia, al cambio di area e al rilascio. Su iOS il web non può attivare la vibrazione: resta il clic sonoro.

## Soundbox

Pulsantiera di suoni meme pensata per il telefono, nella cartella [`soundboard/`](soundboard/).

Aprila da telefono: https://francescolucchiari.github.io/emotion-pad-prototype/soundboard/

- Tocca un pulsante per far partire il suono; ritoccarlo lo fa ripartire da capo.
- **Sovrapponi / Uno alla volta**: decide se un nuovo suono si somma a quelli in corso o li ferma.
- **Stop** ferma tutto. Da desktop: tasti 1-9 per suonare, Esc per fermare.
- Si può aggiungere alla schermata Home (Condividi → Aggiungi a Home su iOS) e si apre a schermo intero.
- Su iOS suona anche con l'interruttore silenzioso attivo (Safari 17 o successivo).

Struttura:

| File | Cosa contiene |
| --- | --- |
| `soundboard/sounds.js` | L'elenco dei pulsanti: etichetta, emoji, colore, file audio. È l'unico file da toccare per cambiare i suoni. |
| `soundboard/sounds/` | I file audio (vedi il README nella cartella). |
| `soundboard/app.js` | Caricamento e riproduzione con Web Audio, griglia, modalità, stop. |
| `soundboard/synth.js` | Suoni segnaposto sintetizzati, usati finché un pulsante non ha il suo file. |
| `soundboard/style.css` | Stile mobile-first della pulsantiera. |
| `soundboard/manifest.webmanifest`, `soundboard/icons/` | Installazione come app sulla Home. |
