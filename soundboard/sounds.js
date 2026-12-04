/*
 * Configurazione della pulsantiera.
 *
 * Per aggiungere o sostituire un suono:
 *   1. metti il file audio (mp3, m4a/aac, wav, ogg) in soundboard/sounds/
 *   2. aggiungi o modifica una voce qui sotto, con `file: 'sounds/nome-file.mp3'`
 *
 * Campi:
 *   id     identificativo univoco (senza spazi)
 *   label  testo sul pulsante
 *   emoji  icona sul pulsante
 *   color  opzionale, colore della superficie del tasto (default bianco)
 *   file   percorso del file audio (relativo a questa cartella)
 *   synth  suono sintetizzato di riserva, usato finché `file` manca o non si carica
 *          (valori: rimshot, sadTrombone, airhorn, ding, boing, buzzer, whoosh, laser, tada)
 *   volume opzionale, da 0 a 1 (default 1)
 *
 * L'ordine dell'array è l'ordine dei pulsanti nella griglia.
 */
window.SOUNDS = [
  { id: 'faaah',      label: 'Faaah',          emoji: '😩', file: 'sounds/faaah.mp3' },
  { id: 'huh-cat',    label: 'Huh?',           emoji: '🐱', file: 'sounds/huh-cat.mp3', volume: 0.5 },
  { id: 'spiderman',  label: 'Spiderman',      emoji: '🕷️', file: 'sounds/spiderman.mp3' },
  { id: 'sad-violin', label: 'Violino triste', emoji: '🎻', file: 'sounds/sad-violin.mp3' },
  { id: 'alert',      label: 'Alert!',         emoji: '❗', file: 'sounds/metal-gear-alert.mp3' },
  { id: 'thud',       label: 'Thud',           emoji: '🗿', file: 'sounds/vine-boom.mp3', volume: 0.5 },
  { id: 'explosion',  label: 'Esplosione',     emoji: '💥', file: 'sounds/minecraft-explosion.mp3' },
  { id: 'screech',    label: 'Stridio',        emoji: '😱', file: 'sounds/violin-screech.mp3' },
];
