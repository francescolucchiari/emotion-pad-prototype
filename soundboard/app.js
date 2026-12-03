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

  // Il contesto audio nasce sospeso: si sblocca al primo tocco.
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = new AC({ latencyHint: 'interactive' });
  var master = ctx.createGain();
  master.connect(ctx.destination);

  var buffers = {};   // id -> AudioBuffer
  var playing = {};   // id -> { src, gain, start, duration }
  var pads = {};      // id -> elemento <button>
  var mode = readMode();
  var raf = 0;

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
      pad.disabled = false;
    }, function () {
      var pad = pads[s.id];
      pad.classList.remove('is-loading');
      pad.classList.add('is-error');
      pad.title = 'Suono non disponibile';
    });
  }

  // ---------- riproduzione ----------

  function unlock() {
    if (ctx.state !== 'running') ctx.resume();
  }

  function stop(id) {
    var p = playing[id];
    if (!p) return;
    p.src.onended = null;
    p.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.01);
    try { p.src.stop(ctx.currentTime + 0.05); } catch (e) {}
    delete playing[id];
    setPlaying(id, false);
  }

  function stopAll() {
    Object.keys(playing).forEach(stop);
  }

  function play(id) {
    var buf = buffers[id];
    if (!buf) return;
    unlock();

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
      var t = Math.min((ctx.currentTime - p.start) / p.duration, 1);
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
    b.disabled = true;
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
      play(s.id);
    });
    // Tastiera e screen reader (click senza puntatore).
    b.addEventListener('click', function (e) {
      if (e.detail === 0) play(s.id);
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

  // Sblocca l'audio al primo contatto in qualunque punto della pagina.
  document.addEventListener('pointerdown', unlock, { passive: true });

  // Scorciatoie da tastiera per provare da desktop: 1-9 suonano, Esc ferma tutto.
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if (e.key === 'Escape') { stopAll(); return; }
    var s = SOUNDS[Number(e.key) - 1];
    if (s && /^[1-9]$/.test(e.key)) play(s.id);
  });
})();
