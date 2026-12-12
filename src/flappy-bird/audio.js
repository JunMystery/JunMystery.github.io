/* Flappy Compiler v2.0 — Zero-Asset Web Audio 8-Bit Synth */
(function () {
    'use strict';

    var F = window.FlappyCompiler = window.FlappyCompiler || {};
    var cfg = F.config;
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
        gain.gain.setValueAtTime(vol || 0.045, t0);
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

    F.audio = {
        isMuted: function () { return muted; },
        toggleMute: function () {
            muted = !muted;
            saveMutePref();
            if (!muted) ensureContext();
            return muted;
        },
        unlock: function () { ensureContext(); },
        flap: function () { tone(260, 520, 0.07, 'square', 0.04, 0); },
        dash: function () {
            tone(680, 240, 0.12, 'triangle', 0.055, 0);
            tone(920, 1320, 0.09, 'square', 0.035, 0.02);
        },
        semicolon: function (streak) {
            var base = 540 + Math.min(5, streak || 1) * 50;
            tone(base, base * 1.15, 0.055, 'square', 0.04, 0);
            tone(base * 1.25, base * 1.5, 0.08, 'square', 0.04, 0.05);
        },
        score: function () { tone(660, 740, 0.05, 'triangle', 0.035, 0); },
        nearMiss: function () { tone(880, 1180, 0.07, 'square', 0.04, 0); },
        stageUp: function () {
            tone(440, 440, 0.06, 'square', 0.04, 0);
            tone(554, 554, 0.06, 'square', 0.04, 0.06);
            tone(659, 880, 0.12, 'square', 0.045, 0.12);
        },
        crash: function () {
            noise(0.18, 0.08);
            tone(220, 65, 0.22, 'sawtooth', 0.06, 0);
        }
    };
})();
