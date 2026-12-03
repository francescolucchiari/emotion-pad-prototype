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
 *   color  colore di sfondo del pulsante
 *   file   percorso del file audio (relativo a questa cartella)
 *   synth  suono sintetizzato di riserva, usato finché `file` manca o non si carica
 *          (valori: rimshot, sadTrombone, airhorn, ding, boing, buzzer, whoosh, laser, tada)
 *   volume opzionale, da 0 a 1 (default 1)
 *
 * L'ordine dell'array è l'ordine dei pulsanti nella griglia.
 */
window.SOUNDS = [
  { id: 'rimshot',  label: 'Ba dum tss', emoji: '🥁', color: '#FFB703', synth: 'rimshot' },
  { id: 'fail',     label: 'Fail',       emoji: '🎺', color: '#8ECAE6', synth: 'sadTrombone' },
  { id: 'airhorn',  label: 'Airhorn',    emoji: '📯', color: '#FB8500', synth: 'airhorn' },
  { id: 'ding',     label: 'Ding',       emoji: '🛎️', color: '#A7C957', synth: 'ding' },
  { id: 'boing',    label: 'Boing',      emoji: '🤸', color: '#F4A3C4', synth: 'boing' },
  { id: 'buzzer',   label: 'Sbagliato',  emoji: '❌', color: '#E76F51', synth: 'buzzer' },
  { id: 'whoosh',   label: 'Whoosh',     emoji: '💨', color: '#B8B8FF', synth: 'whoosh' },
  { id: 'laser',    label: 'Pew pew',    emoji: '🔫', color: '#90E0EF', synth: 'laser' },
  { id: 'tada',     label: 'Tadaa',      emoji: '🎉', color: '#FFD6A5', synth: 'tada' },
];
