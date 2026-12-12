/**
 * Developer Pacman Compiler v3.0 — Maze, Wave & Classic Cobalt CRT Config
 */
(function (root) {
    'use strict';

    const ns = (root.PacmanCompiler = root.PacmanCompiler || {});

    const COLS = 28;
    const ROWS = 28;
    const CELL_SIZE = 14;
    const TUNNEL_ROW = 13;
    const CANVAS_SIZE = COLS * CELL_SIZE;

    // 0: pellet (;), 1: wall, 2: ghost house, 3: power orbital ({}), 4: empty lane
    const MAZE = [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,1,1,1,1,0,1,1,1,1,1,0,1,1,0,1,1,1,1,1,0,1,1,1,1,0,1],
        [1,3,1,1,1,1,0,1,1,1,1,1,0,1,1,0,1,1,1,1,1,0,1,1,1,1,3,1],
        [1,0,1,1,1,1,0,1,1,1,1,1,0,1,1,0,1,1,1,1,1,0,1,1,1,1,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,1,1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,0,1],
        [1,0,1,1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,1,1,1,1,1,0,1,1,1,1,1,0,1,1,0,1,1,1,1,1,0,1,1,1,1,1,1],
        [1,1,1,1,1,1,0,1,1,4,4,4,4,4,4,4,4,4,4,1,1,0,1,1,1,1,1,1],
        [1,1,1,1,1,1,0,1,1,4,1,1,1,2,2,1,1,1,4,1,1,0,1,1,1,1,1,1],
        [1,1,1,1,1,1,0,1,1,4,1,2,2,2,2,2,2,1,4,1,1,0,1,1,1,1,1,1],
        [4,4,4,4,4,4,0,0,0,4,1,2,2,2,2,2,2,1,4,0,0,0,4,4,4,4,4,4],
        [1,1,1,1,1,1,0,1,1,4,1,2,2,2,2,2,2,1,4,1,1,0,1,1,1,1,1,1],
        [1,1,1,1,1,1,0,1,1,4,1,1,1,1,1,1,1,1,4,1,1,0,1,1,1,1,1,1],
        [1,1,1,1,1,1,0,1,1,4,1,1,1,1,1,1,1,1,4,1,1,0,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,0,0,4,4,4,4,4,4,4,4,4,4,0,0,0,0,0,0,0,0,1],
        [1,0,1,1,1,1,0,1,1,1,1,1,0,1,1,0,1,1,1,1,1,0,1,1,1,1,0,1],
        [1,0,1,1,1,1,0,1,1,1,1,1,0,1,1,0,1,1,1,1,1,0,1,1,1,1,0,1],
        [1,3,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,3,1],
        [1,1,1,0,1,1,0,1,1,0,1,1,1,1,1,1,1,1,0,1,1,0,1,1,0,1,1,1],
        [1,1,1,0,1,1,0,1,1,0,1,1,1,1,1,1,1,1,0,1,1,0,1,1,0,1,1,1],
        [1,0,0,0,0,0,0,1,1,0,0,0,0,1,1,0,0,0,0,1,1,0,0,0,0,0,0,1],
        [1,0,1,1,1,1,1,1,1,1,1,1,0,1,1,0,1,1,1,1,1,1,1,1,1,1,0,1],
        [1,0,1,1,1,1,1,1,1,1,1,1,0,1,1,0,1,1,1,1,1,1,1,1,1,1,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ];

    const CRT_THEME = {
        bg: '#000310',
        wallStroke: '#2563eb',
        wallInner: '#061138',
        wallAlt: '#3b82f6',
        gate: '#f472b6',
        dot: '#fed7aa',
        power: '#facc15',
        pac: '#facc15',
        overclock: '#fb923c',
        emp: '#38bdf8',
        fright: '#2563eb',
        frightFlash: '#e6edf3'
    };

    const GHOST_SPECS = [
        { name: 'syntax_err', tag: 'SYN', color: '#ff3b5c', gx: 13, gy: 10, speedMul: 1.0, state: 'SCATTER', delay: 0, personality: 'blinky' },
        { name: 'type_err', tag: 'TYP', color: '#ff7dd2', gx: 12, gy: 13, speedMul: 0.96, state: 'HOUSE', delay: 45, personality: 'pinky' },
        { name: 'link_err', tag: 'LNK', color: '#38bdf8', gx: 14, gy: 13, speedMul: 0.92, state: 'HOUSE', delay: 95, personality: 'inky' },
        { name: 'runtime_err', tag: 'RUN', color: '#fb923c', gx: 13, gy: 12, speedMul: 0.88, state: 'HOUSE', delay: 145, personality: 'clyde' }
    ];

    const PATCH_TIERS = [
        { label: '<FIX>', points: 300, color: '#34d399' },
        { label: '<GIT>', points: 500, color: '#38bdf8' },
        { label: '<API>', points: 750, color: '#d2a8ff' },
        { label: '<SRC>', points: 1000, color: '#facc15' }
    ];

    const RANKS = [
        { min: 15000, label: 'RANK S · PRINCIPAL', color: '#facc15' },
        { min: 8000, label: 'RANK A · ARCHITECT', color: '#38bdf8' },
        { min: 3500, label: 'RANK B · COMPILER', color: '#34d399' },
        { min: 0, label: 'RANK C · JUNIOR', color: '#ff7b72' }
    ];

    function getModeSchedule(wave) {
        const w = Math.max(1, wave);
        if (w === 1) {
            return [
                { mode: 'SCATTER', ticks: 420 }, { mode: 'CHASE', ticks: 1200 },
                { mode: 'SCATTER', ticks: 420 }, { mode: 'CHASE', ticks: 1200 },
                { mode: 'SCATTER', ticks: 300 }, { mode: 'CHASE', ticks: 1200 },
                { mode: 'SCATTER', ticks: 300 }, { mode: 'CHASE', ticks: Infinity }
            ];
        }
        const s1 = w >= 5 ? 300 : 420;
        const c3 = w >= 5 ? 62220 : 61980;
        return [
            { mode: 'SCATTER', ticks: s1 }, { mode: 'CHASE', ticks: 1200 },
            { mode: 'SCATTER', ticks: s1 }, { mode: 'CHASE', ticks: 1200 },
            { mode: 'SCATTER', ticks: 300 }, { mode: 'CHASE', ticks: c3 },
            { mode: 'SCATTER', ticks: 1 }, { mode: 'CHASE', ticks: Infinity }
        ];
    }

    function getElroyConfig(wave) {
        const w = Math.max(1, wave);
        const tier1Dots = Math.min(40, 20 + (w - 1) * 5);
        return { tier1Dots, tier2Dots: Math.floor(tier1Dots / 2), tier1Mul: 1.05, tier2Mul: 1.10 };
    }

    function getHouseDotLimits(wave) {
        const w = Math.max(1, wave);
        return { blinky: 0, pinky: 0, inky: w === 1 ? 30 : 0, clyde: w === 1 ? 60 : w === 2 ? 50 : 0 };
    }

    function getWaveConfig(wave) {
        const w = Math.max(1, wave);
        const speed = Math.min(1.22, 0.94 + (w - 1) * 0.055);
        const frightTicks = Math.max(200, 420 - (w - 1) * 35);
        const scatterTicks = Math.max(180, 320 - (w - 1) * 20);
        const chaseTicks = 660 + (w - 1) * 45;
        const patch = PATCH_TIERS[Math.min(PATCH_TIERS.length - 1, Math.floor((w - 1) / 2))];
        return { wave: w, speed, frightTicks, scatterTicks, chaseTicks, patch };
    }

    function getRank(score) {
        return RANKS.find(r => score >= r.min) || RANKS[RANKS.length - 1];
    }

    ns.config = {
        COLS,
        ROWS,
        CELL_SIZE,
        TUNNEL_ROW,
        CANVAS_SIZE,
        MAZE,
        CRT_THEME,
        GHOST_SPECS,
        RANKS,
        HI_KEY: 'pacmanCompilerHiScore',
        TICK_RATE: 1000 / 60,
        PAC_SPEED: 1.12,
        OVERCLOCK_MULT: 1.65,
        OVERCLOCK_TICKS: 96,
        OVERCLOCK_COOLDOWN: 260,
        EMP_RADIUS: 78,
        EMP_STUN_TICKS: 80,
        EMP_COOLDOWN: 320,
        COOLDOWN_DOT_REDUCE: 2,
        CORNER_TOL: 4.5,
        INITIAL_LIVES: 3,
        SPAWN_PAC: { gx: 13, gy: 17 },
        PATCH_SPAWN: { gx: 13, gy: 17 },
        RESPAWN_TICKS: 54,
        WAVE_BANNER_TICKS: 75,
        HOUSE_INACTIVITY_TICKS: 240,
        TUNNEL_SPEED_MUL: 0.55,
        NO_UP_TILES: [{ x: 12, y: 10 }, { x: 15, y: 10 }],
        getModeSchedule,
        getElroyConfig,
        getHouseDotLimits,
        getWaveConfig,
        getRank
    };
})(typeof window !== 'undefined' ? window : globalThis);
