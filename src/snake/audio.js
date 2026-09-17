/* Developer Snake: Bio-Circuit v2.0 — Zero-Asset Web Audio 8-Bit Chiptune Synth */
(function () {
    'use strict';

    var S = window.SnakeCompiler = window.SnakeCompiler || {};
    var cfg = S.config;
    var ctx = null;

    function loadMutePref() {
        try {
            return localStorage.getItem(cfg.STORAGE_SFX_KEY) === 'muted';
        } catch (err) {
            return false;
        }
    }

    var muted = loadMutePref();

    function saveMutePref() {
        try {
            localStorage.setItem(cfg.STORAGE_SFX_KEY, muted ? 'muted' : 'on');
        } catch (err) {
            return;
        }
    }

    function ensureContext() {
        if (muted) return null;
        var AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return null;
        if (!ctx) ctx = new AudioCtor();
        if (ctx.state === 'suspended') {
            ctx.resume().catch(function () { return; });
        }
        return ctx;
    }

    function tone(f1, f2, dur, type, vol, delay) {
        var ac = ensureContext();
        if (!ac) return;
        var t0 = ac.currentTime + (delay || 0);
        var osc = ac.createOscillator();
        var gain = ac.createGain();
        osc.type = type || 'square';
        osc.frequency.setValueAtTime(f1, t0);
        if (f2 && f2 !== f1) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur);
        }
        gain.gain.setValueAtTime(vol || 0.04, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(t0);
        osc.stop(t0 + dur);
    }

    function noise(dur, vol) {
        var ac = ensureContext();
        if (!ac) return;
        var len = Math.max(1, Math.floor(ac.sampleRate * dur));
        var buf = ac.createBuffer(1, len, ac.sampleRate);
        var data = buf.getChannelData(0);
        for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        var src = ac.createBufferSource();
        var gain = ac.createGain();
        src.buffer = buf;
        gain.gain.setValueAtTime(vol || 0.06, ac.currentTime);
        src.connect(gain);
        gain.connect(ac.destination);
        src.start();
    }

    S.audio = {
        isMuted: function () { return muted; },
        toggleMute: function () {
            muted = !muted;
            saveMutePref();
            if (!muted) ensureContext();
            return muted;
        },
        unlock: function () { ensureContext(); },
        turn: function () { tone(210, 240, 0.02, 'triangle', 0.015, 0); },
        eat: function (combo) {
            var base = 420 + Math.min(8, Math.max(0, (combo || 1) - 1)) * 45;
            tone(base, base * 1.4, 0.065, 'square', 0.04, 0);
        },
        goldEat: function () {
            tone(587, 784, 0.065, 'square', 0.042, 0);
            tone(880, 1174, 0.09, 'square', 0.042, 0.055);
        },
        phase: function () {
            tone(740, 280, 0.12, 'sine', 0.048, 0);
            noise(0.055, 0.035);
        },
        boostStart: function () { tone(260, 420, 0.05, 'triangle', 0.025, 0); },
        surge: function () {
            tone(440, 880, 0.09, 'sawtooth', 0.04, 0);
            tone(660, 1320, 0.14, 'square', 0.045, 0.07);
        },
        stageUp: function () {
            tone(440, 440, 0.05, 'square', 0.036, 0);
            tone(554, 554, 0.05, 'square', 0.036, 0.05);
            tone(659, 880, 0.1, 'square', 0.04, 0.1);
        },
        gameOver: function () {
            noise(0.16, 0.075);
            tone(220, 58, 0.24, 'sawtooth', 0.055, 0);
        }
    };
})();
