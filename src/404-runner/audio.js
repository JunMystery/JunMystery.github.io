/* 404 Runner v2.0 — Zero-Asset Web Audio 8-Bit Synth */
(function () {
    'use strict';

    var R = window.Runner404 = window.Runner404 || {};
    var cfg = R.config;
    var ctx = null;

    function loadMutePref() {
        try {
            return localStorage.getItem(cfg.SFX_STORAGE_KEY) === 'muted';
        } catch (err) {
            return false;
        }
    }

    var muted = loadMutePref();

    function saveMutePref() {
        try {
            localStorage.setItem(cfg.SFX_STORAGE_KEY, muted ? 'muted' : 'on');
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
        gain.gain.setValueAtTime(vol || 0.05, t0);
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
        gain.gain.setValueAtTime(vol || 0.07, ac.currentTime);
        src.connect(gain);
        gain.connect(ac.destination);
        src.start();
    }

    R.audio = {
        isMuted: function () { return muted; },
        toggleMute: function () {
            muted = !muted;
            saveMutePref();
            if (!muted) ensureContext();
            return muted;
        },
        unlock: function () { ensureContext(); },
        jump: function () { tone(240, 480, 0.08, 'square', 0.045, 0); },
        doubleJump: function () { tone(360, 740, 0.10, 'square', 0.05, 0); },
        duck: function () { tone(190, 110, 0.06, 'triangle', 0.04, 0); },
        collect200: function (streak) {
            var base = 520 + Math.min(4, streak || 1) * 55;
            tone(base, base * 1.15, 0.06, 'square', 0.045, 0);
            tone(base * 1.25, base * 1.5, 0.09, 'square', 0.045, 0.055);
        },
        shieldPickup: function () {
            tone(440, 587, 0.07, 'triangle', 0.05, 0);
            tone(659, 880, 0.11, 'triangle', 0.05, 0.06);
        },
        shieldBreak: function () {
            noise(0.12, 0.06);
            tone(420, 150, 0.14, 'sawtooth', 0.045, 0);
        },
        stageUp: function () {
            tone(440, 440, 0.06, 'square', 0.04, 0);
            tone(554, 554, 0.06, 'square', 0.04, 0.06);
            tone(659, 880, 0.12, 'square', 0.045, 0.12);
        },
        crash: function () {
            noise(0.18, 0.08);
            tone(210, 65, 0.22, 'sawtooth', 0.06, 0);
        }
    };
})();
