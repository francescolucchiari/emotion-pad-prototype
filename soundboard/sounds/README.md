# Suoni

Metti qui i file audio della pulsantiera, poi collegali in `../sounds.js` con il campo `file`:

```js
{ id: 'bruh', label: 'Bruh', emoji: '😐', color: '#FFD166', file: 'sounds/bruh.mp3' },
```

- Formato consigliato: **mp3** (funziona ovunque, iOS compreso). Vanno bene anche m4a/aac e wav; ogg non funziona sui Safari più vecchi.
- Tieni i file corti e leggeri (qualche secondo, meno di 200 KB): vengono caricati tutti all'apertura della pagina.
- Nomi dei file senza spazi né accenti (`sad-trombone.mp3`, non `Sad Trombone!.mp3`).
- Se un file manca o non si carica, il pulsante usa il suono sintetizzato indicato in `synth` (il puntino in alto a sinistra segnala che è un segnaposto). Senza `synth` il pulsante appare spento.
