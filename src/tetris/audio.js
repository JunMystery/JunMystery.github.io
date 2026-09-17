/* Tetris Compiler v3.0 — Zero-Asset Web Audio 8-Bit Chiptune Synth */
(function () {
    'use strict';

    var T = window.TetrisCompiler = window.TetrisCompiler || {};
    var cfg = T.config;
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

    T.audio = {
        isMuted: function () { return muted; },
        toggleMute: function () {
            muted = !muted;
            saveMutePref();
            if (!muted) ensureContext();
            return muted;
        },
        unlock: function () { ensureContext(); },
        move: function () { tone(240, 260, 0.025, 'triangle', 0.022, 0); },
        rotate: function () { tone(420, 580, 0.045, 'square', 0.028, 0); },
        hold: function () {
            tone(330, 440, 0.04, 'triangle', 0.035, 0);
            tone(520, 620, 0.05, 'triangle', 0.03, 0.035);
        },
        lock: function () { tone(150, 95, 0.05, 'triangle', 0.038, 0); },
        hardDrop: function () {
            tone(360, 110, 0.085, 'square', 0.05, 0);
            noise(0.045, 0.045);
        },
        clear: function (count, combo) {
            var pitch = 440 + Math.min(6, Math.max(0, combo || 0)) * 55;
            tone(pitch, pitch * 1.25, 0.07, 'square', 0.042, 0);
            if (count >= 2) tone(pitch * 1.25, pitch * 1.5, 0.08, 'square', 0.042, 0.055);
            if (count >= 4) tone(pitch * 1.5, pitch * 2.0, 0.14, 'square', 0.05, 0.11);
        },
        tspin: function () {
            tone(523, 659, 0.07, 'square', 0.045, 0);
            tone(784, 1046, 0.11, 'square', 0.045, 0.06);
        },
        surge: function () {
            tone(440, 880, 0.09, 'sawtooth', 0.04, 0);
            tone(660, 1320, 0.14, 'square', 0.045, 0.07);
        },
        levelUp: function () {
            tone(440, 440, 0.055, 'square', 0.038, 0);
            tone(554, 554, 0.055, 'square', 0.038, 0.055);
            tone(659, 880, 0.11, 'square', 0.042, 0.11);
        },
        gameOver: function () {
            noise(0.16, 0.07);
            tone(220, 62, 0.24, 'sawtooth', 0.055, 0);
        }
    };
})();
