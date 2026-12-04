/*
 * Suoni segnaposto generati con Web Audio, così la pulsantiera funziona
 * anche prima di avere i file veri. Ogni funzione disegna il suono su un
 * OfflineAudioContext e restituisce un AudioBuffer.
 */
(function () {
  var SR = 44100;

  function render(duration, draw) {
    var Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    var ctx = new Offline(1, Math.ceil(SR * duration), SR);
    var out = ctx.createGain();
    out.gain.value = 0.8;
    out.connect(ctx.destination);
    draw(ctx, out);
    return ctx.startRendering();
  }

  function noiseBuffer(ctx, seconds) {
    var b = ctx.createBuffer(1, Math.ceil(SR * seconds), SR);
    var d = b.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }

  function tone(ctx, out, type, freq, t0, dur, peak) {
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(out);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
    return o;
  }

  function drum(ctx, out, t0, f0, f1, dur, peak) {
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(peak, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(out);
    o.start(t0);
    o.stop(t0 + dur);
  }

  function noise(ctx, out, t0, dur, peak, filterType, freq) {
    var s = ctx.createBufferSource();
    s.buffer = noiseBuffer(ctx, dur);
    var f = ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.value = freq;
    var g = ctx.createGain();
    g.gain.setValueAtTime(peak, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f).connect(g).connect(out);
    s.start(t0);
    return { src: s, filter: f, gain: g };
  }

  var SYNTHS = {
    rimshot: function () {
      return render(1.4, function (ctx, out) {
        drum(ctx, out, 0.0, 220, 110, 0.18, 0.9);
        drum(ctx, out, 0.18, 180, 90, 0.18, 0.9);
        noise(ctx, out, 0.42, 0.9, 0.5, 'highpass', 6000);
        drum(ctx, out, 0.42, 120, 50, 0.3, 0.8);
      });
    },

    sadTrombone: function () {
      return render(2.6, function (ctx, out) {
        var lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1400;
        lp.connect(out);
        var notes = [[293.66, 0, 0.45], [277.18, 0.5, 0.45], [261.63, 1.0, 0.45], [246.94, 1.5, 1.0]];
        notes.forEach(function (n, i) {
          var o = tone(ctx, lp, 'sawtooth', n[0], n[1], n[2], 0.5);
          if (i === notes.length - 1) {
            var lfo = ctx.createOscillator();
            var depth = ctx.createGain();
            lfo.frequency.value = 6;
            depth.gain.value = 6;
            lfo.connect(depth).connect(o.frequency);
            lfo.start(n[1]);
            lfo.stop(n[1] + n[2]);
          }
        });
      });
    },

    airhorn: function () {
      return render(1.6, function (ctx, out) {
        var bursts = [[0, 0.18], [0.24, 0.18], [0.48, 1.0]];
        bursts.forEach(function (b) {
          [440, 443, 554, 659].forEach(function (f) {
            var o = ctx.createOscillator();
            var g = ctx.createGain();
            o.type = 'sawtooth';
            o.frequency.setValueAtTime(f * 0.94, b[0]);
            o.frequency.linearRampToValueAtTime(f, b[0] + 0.05);
            g.gain.setValueAtTime(0.0001, b[0]);
            g.gain.linearRampToValueAtTime(0.14, b[0] + 0.02);
            g.gain.setValueAtTime(0.14, b[0] + b[1] - 0.04);
            g.gain.linearRampToValueAtTime(0.0001, b[0] + b[1]);
            o.connect(g).connect(out);
            o.start(b[0]);
            o.stop(b[0] + b[1] + 0.02);
          });
        });
      });
    },

    ding: function () {
      return render(1.8, function (ctx, out) {
        tone(ctx, out, 'sine', 1318.5, 0, 1.7, 0.6);
        tone(ctx, out, 'sine', 2637, 0, 0.8, 0.2);
        tone(ctx, out, 'sine', 3950, 0, 0.4, 0.08);
      });
    },

    boing: function () {
      return render(0.9, function (ctx, out) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(120, 0);
        o.frequency.exponentialRampToValueAtTime(520, 0.12);
        var lfo = ctx.createOscillator();
        var depth = ctx.createGain();
        lfo.frequency.setValueAtTime(18, 0);
        lfo.frequency.linearRampToValueAtTime(6, 0.85);
        depth.gain.setValueAtTime(140, 0.1);
        depth.gain.exponentialRampToValueAtTime(10, 0.85);
        lfo.connect(depth).connect(o.frequency);
        g.gain.setValueAtTime(0.7, 0);
        g.gain.exponentialRampToValueAtTime(0.0001, 0.85);
        o.connect(g).connect(out);
        o.start(0); lfo.start(0);
        o.stop(0.88); lfo.stop(0.88);
      });
    },

    buzzer: function () {
      return render(0.9, function (ctx, out) {
        var lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 900;
        lp.connect(out);
        [110, 116].forEach(function (f) {
          var o = ctx.createOscillator();
          var g = ctx.createGain();
          o.type = 'square';
          o.frequency.value = f;
          g.gain.setValueAtTime(0.3, 0);
          g.gain.setValueAtTime(0.3, 0.75);
          g.gain.linearRampToValueAtTime(0.0001, 0.85);
          o.connect(g).connect(lp);
          o.start(0);
          o.stop(0.88);
        });
      });
    },

    whoosh: function () {
      return render(1.0, function (ctx, out) {
        var n = noise(ctx, out, 0, 0.95, 0.9, 'bandpass', 300);
        n.filter.Q.value = 1.5;
        n.filter.frequency.setValueAtTime(300, 0);
        n.filter.frequency.exponentialRampToValueAtTime(4000, 0.45);
        n.filter.frequency.exponentialRampToValueAtTime(500, 0.95);
        n.gain.gain.cancelScheduledValues(0);
        n.gain.gain.setValueAtTime(0.0001, 0);
        n.gain.gain.exponentialRampToValueAtTime(0.9, 0.4);
        n.gain.gain.exponentialRampToValueAtTime(0.0001, 0.95);
      });
    },

    laser: function () {
      return render(0.8, function (ctx, out) {
        [0, 0.28].forEach(function (t0) {
          var o = ctx.createOscillator();
          var g = ctx.createGain();
          o.type = 'square';
          o.frequency.setValueAtTime(1800, t0);
          o.frequency.exponentialRampToValueAtTime(120, t0 + 0.25);
          g.gain.setValueAtTime(0.25, t0);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);
          o.connect(g).connect(out);
          o.start(t0);
          o.stop(t0 + 0.27);
        });
      });
    },

    tada: function () {
      return render(2.0, function (ctx, out) {
        [[523.25, 0], [659.25, 0.08], [783.99, 0.16], [1046.5, 0.24]].forEach(function (n) {
          tone(ctx, out, 'triangle', n[0], n[1], 1.6, 0.3);
          tone(ctx, out, 'sawtooth', n[0], n[1], 0.5, 0.05);
        });
      });
    },
  };

  window.SYNTHS = SYNTHS;
})();
