/**
 * Developer Pacman Compiler v3.0 — Zero-Asset Web Audio 8-Bit Chiptune Synth
 */
(function (root) {
    'use strict';

    const ns = (root.PacmanCompiler = root.PacmanCompiler || {});
    const MUTE_KEY = 'pacmanCompilerMuted';

    function createAudio() {
        let ctx = null;
        let muted = false;

        try {
            muted = root.localStorage && root.localStorage.getItem(MUTE_KEY) === '1';
        } catch (_) {
            muted = false;
        }

        function ensureCtx() {
            if (muted) return null;
            if (!ctx && typeof root.AudioContext !== 'undefined') {
                ctx = new root.AudioContext();
            } else if (!ctx && typeof root.webkitAudioContext !== 'undefined') {
                ctx = new root.webkitAudioContext();
            }
            if (ctx && ctx.state === 'suspended') {
                ctx.resume().catch(() => {});
            }
            return ctx;
        }

        function tone(freq, endFreq, dur, type, vol, delay) {
            const c = ensureCtx();
            if (!c) return;
            const now = c.currentTime + (delay || 0);
            const osc = c.createOscillator();
            const gain = c.createGain();
            osc.type = type || 'square';
            osc.frequency.setValueAtTime(freq, now);
            if (endFreq && endFreq !== freq) {
                osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + dur);
            }
            gain.gain.setValueAtTime(vol || 0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
            osc.connect(gain);
            gain.connect(c.destination);
            osc.start(now);
            osc.stop(now + dur + 0.01);
        }

        return {
            isMuted: () => muted,
            unlock: () => { ensureCtx(); },
            toggleMute: () => {
                muted = !muted;
                try {
                    if (root.localStorage) root.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
                } catch (_) {}
                return muted;
            },
            waka: (alt) => tone(alt ? 340 : 460, alt ? 440 : 320, 0.055, 'triangle', 0.06),
            power: () => {
                tone(320, 640, 0.14, 'square', 0.08, 0);
                tone(520, 880, 0.16, 'square', 0.07, 0.09);
            },
            eatGhost: (streak) => {
                const base = 440 + (streak || 0) * 140;
                tone(base, base * 1.9, 0.16, 'sawtooth', 0.09);
            },
            overclock: () => {
                tone(380, 960, 0.15, 'sawtooth', 0.075);
            },
            emp: () => {
                tone(780, 140, 0.22, 'square', 0.09);
                tone(420, 110, 0.24, 'triangle', 0.08, 0.04);
            },
            patch: () => {
                tone(587, 880, 0.09, 'square', 0.08, 0);
                tone(880, 1175, 0.14, 'square', 0.08, 0.08);
            },
            waveClear: () => {
                [523, 659, 784, 1046].forEach((n, i) => tone(n, n * 1.02, 0.12, 'square', 0.08, i * 0.08));
            },
            loseLife: () => {
                tone(440, 160, 0.28, 'sawtooth', 0.09);
            },
            crash: () => {
                [390, 290, 210, 110].forEach((n, i) => tone(n, n * 0.72, 0.14, 'sawtooth', 0.09, i * 0.09));
            }
        };
    }

    ns.audio = createAudio;
})(typeof window !== 'undefined' ? window : globalThis);
