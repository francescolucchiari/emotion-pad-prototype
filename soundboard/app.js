(function () {
  'use strict';

  var SOUNDS = window.SOUNDS || [];
  var SYNTHS = window.SYNTHS || {};
  var MODE_KEY = 'soundbox.mode';

  var grid = document.getElementById('grid');
  var stopBtn = document.getElementById('stop');
  var modeBtn = document.getElementById('mode');
  var status = document.getElementById('status');

  // Su iOS (Safari 17+) fa suonare anche con l'interruttore silenzioso attivo.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}

  // Un tocco che non può suonare subito (audio ancora bloccato o file in
  // caricamento) viene tenuto in attesa per questo tempo, poi scartato:
  // meglio perdere un suono che sentirlo partire in ritardo.
  var PENDING_MS = 1500;

  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx, master;

  var buffers = {};   // id -> AudioBuffer (vale per qualunque contesto)
  var playing = {};   // id -> { src, gain, start, duration }
  var pads = {};      // id -> elemento <button>
  var pending = null; // { id, at } tocco in attesa di poter suonare
  var resumeSince = 0; // da quando aspettiamo che il contesto riparta
  var mode = readMode();
  var raf = 0;

  // Il contesto audio nasce sospeso e il browser lo lascia partire solo
  // durante un gesto dell'utente. Su iOS può anche finire "interrotto"
  // (blocco schermo, chiamata, cambio app) o restare bloccato: in quel
  // caso lo si ricrea dentro un gesto.
  function createContext() {
    if (ctx && ctx.state !== 'closed') { stopAll(); try { ctx.close(); } catch (e) {} }
    ctx = new AC({ latencyHint: 'interactive' });
    master = ctx.createGain();
    master.connect(ctx.destination);
    ctx.onstatechange = flushPending;
    resumeSince = 0;
  }
  createContext();

  // ---------- caricamento ----------

  function decode(arrayBuffer) {
    return new Promise(function (resolve, reject) {
      // La forma a callback serve per Safari più vecchi.
      var p = ctx.decodeAudioData(arrayBuffer, resolve, reject);
      if (p && p.then) p.then(resolve, reject);
    });
  }

  function loadFile(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(r.status + ' ' + url);
      return r.arrayBuffer();
    }).then(decode);
  }

  function loadSound(s) {
    var fromFile = s.file ? loadFile(s.file) : Promise.reject(new Error('nessun file'));
    return fromFile.then(function (buf) {
      return { buf: buf, placeholder: false };
    }, function (err) {
      if (s.file) console.warn('[soundbox] ' + s.id + ': uso il segnaposto (' + err.message + ')');
      var synth = s.synth && SYNTHS[s.synth];
      if (!synth) throw err;
      return synth().then(function (buf) { return { buf: buf, placeholder: true }; });
    }).then(function (res) {
      buffers[s.id] = res.buf;
      var pad = pads[s.id];
      pad.classList.remove('is-loading');
      pad.classList.toggle('is-placeholder', res.placeholder);
      flushPending();
    }, function () {
      var pad = pads[s.id];
      pad.classList.remove('is-loading');
      pad.classList.add('is-error');
      pad.title = 'Suono non disponibile';
    });
  }

  // ---------- riproduzione ----------

  // Prova a far ripartire l'audio. Da chiamare dentro un gesto dell'utente.
  function unlock() {
    if (ctx.state === 'running') { resumeSince = 0; return; }
    var now = performance.now();
    // Se un tentativo precedente non è mai andato a buon fine, il contesto
    // è bloccato (succede su iOS): se ne crea uno nuovo durante il gesto.
    if (ctx.state === 'closed' || (resumeSince && now - resumeSince > 1000)) createContext();
    if (!resumeSince) resumeSince = now;
    var p = ctx.resume();
    if (p && p.then) p.then(flushPending, function () {});
  }

  // Suona il tocco in attesa appena è possibile, se non è troppo vecchio.
  function flushPending() {
    if (ctx.state === 'running') resumeSince = 0;
    if (!pending) return;
    if (performance.now() - pending.at > PENDING_MS) { pending = null; return; }
    if (ctx.state !== 'running' || !buffers[pending.id]) return;
    var id = pending.id;
    pending = null;
    play(id);
  }

  // Un dito ha toccato un pulsante.
  function trigger(id) {
    if (ctx.state === 'running' && buffers[id]) { pending = null; play(id); return; }
    pending = { id: id, at: performance.now() };
    unlock();
  }

  function stop(id) {
    var p = playing[id];
    if (!p) return;
    var t = p.src.context.currentTime;
    p.src.onended = null;
    p.gain.gain.setTargetAtTime(0, t, 0.01);
    try { p.src.stop(t + 0.05); } catch (e) {}
    delete playing[id];
    setPlaying(id, false);
  }

  function stopAll() {
    Object.keys(playing).forEach(stop);
  }

  function play(id) {
    var buf = buffers[id];
    if (!buf || ctx.state !== 'running') return;

    if (mode === 'solo') stopAll(); else stop(id);

    var s = SOUNDS.find(function (x) { return x.id === id; });
    var src = ctx.createBufferSource();
    var gain = ctx.createGain();
    src.buffer = buf;
    gain.gain.value = s && s.volume != null ? s.volume : 1;
    src.connect(gain).connect(master);
    src.start();

    var entry = { src: src, gain: gain, start: ctx.currentTime, duration: buf.duration };
    playing[id] = entry;
    src.onended = function () {
      if (playing[id] === entry) {
        delete playing[id];
        setPlaying(id, false);
      }
    };

    setPlaying(id, true);
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
  }

  function setPlaying(id, on) {
    var pad = pads[id];
    pad.classList.toggle('is-playing', on);
    if (!on) pad.style.setProperty('--p', 0);
    var any = Object.keys(playing).length > 0;
    stopBtn.disabled = !any;
    if (any && !raf) raf = requestAnimationFrame(tick);
  }

  function tick() {
    var ids = Object.keys(playing);
    ids.forEach(function (id) {
      var p = playing[id];
      var t = Math.min((p.src.context.currentTime - p.start) / p.duration, 1);
      pads[id].style.setProperty('--p', t.toFixed(3));
    });
    raf = ids.length ? requestAnimationFrame(tick) : 0;
  }

  // ---------- modalità ----------

  function readMode() {
    try { return localStorage.getItem(MODE_KEY) === 'solo' ? 'solo' : 'overlap'; } catch (e) { return 'overlap'; }
  }

  function renderMode() {
    var solo = mode === 'solo';
    modeBtn.setAttribute('aria-pressed', String(solo));
    modeBtn.querySelector('.mode-label').textContent = solo ? 'Uno alla volta' : 'Sovrapponi';
  }

  modeBtn.addEventListener('click', function () {
    mode = mode === 'solo' ? 'overlap' : 'solo';
    try { localStorage.setItem(MODE_KEY, mode); } catch (e) {}
    renderMode();
  });

  stopBtn.addEventListener('click', stopAll);

  // ---------- griglia ----------

  function buildPad(s, index) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pad is-loading';
    b.style.setProperty('--pad-color', s.color || '#ddd');
    b.dataset.id = s.id;
    if (index < 9) b.dataset.key = String(index + 1);
    b.innerHTML =
      '<span class="pad-progress" aria-hidden="true"></span>' +
      '<span class="pad-emoji" aria-hidden="true"></span>' +
      '<span class="pad-label"></span>';
    b.querySelector('.pad-emoji').textContent = s.emoji || '🔊';
    b.querySelector('.pad-label').textContent = s.label || s.id;

    // pointerdown invece di click: il suono parte appena il dito tocca.
    b.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      trigger(s.id);
    });
    // Tastiera e screen reader (click senza puntatore).
    b.addEventListener('click', function (e) {
      if (e.detail === 0) trigger(s.id);
    });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    pads[s.id] = b;
    return b;
  }

  SOUNDS.forEach(function (s, i) { grid.appendChild(buildPad(s, i)); });
  renderMode();

  Promise.all(SOUNDS.map(loadSound)).then(function () {
    var placeholders = SOUNDS.filter(function (s) { return pads[s.id].classList.contains('is-placeholder'); }).length;
    status.textContent = placeholders
      ? placeholders + ' suoni segnaposto: aggiungi i tuoi file in sounds/'
      : '';
  });

  // Un nuovo tocco annulla quello precedente rimasto in attesa: altrimenti,
  // se l'audio riparte proprio ora, suonerebbero tutti e due. Va registrato
  // prima di unlock, che può far suonare subito il tocco in attesa.
  document.addEventListener('pointerdown', function () { pending = null; }, { capture: true, passive: true });

  // Sblocca l'audio a ogni gesto. Su iOS il contatto del dito (pointerdown)
  // non basta: conta il rilascio (touchend / pointerup / click). Se il tocco
  // su un pulsante era rimasto in attesa, suona in quel momento.
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (type) {
    document.addEventListener(type, unlock, { capture: true, passive: true });
  });

  // Quando la pagina va in background il sistema taglia l'audio:
  // si azzera lo stato dei pulsanti per non lasciarli "accesi".
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { pending = null; stopAll(); }
  });

  // Aggancio per il debug da console: window.__soundbox.context().state
  window.__soundbox = { context: function () { return ctx; } };

  // Scorciatoie da tastiera per provare da desktop: 1-9 suonano, Esc ferma tutto.
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if (e.key === 'Escape') { stopAll(); return; }
    var s = SOUNDS[Number(e.key) - 1];
    if (s && /^[1-9]$/.test(e.key)) trigger(s.id);
  });
})();
