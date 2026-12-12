/* Tetris Compiler v3.0 — Configuration, SRS Kick Tables, Stage Themes & Ranks */
(function () {
    'use strict';

    var T = window.TetrisCompiler = window.TetrisCompiler || {};

    var SHAPES = {
        I: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
        O: [[1, 1], [1, 1]],
        T: [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
        S: [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
        Z: [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
        J: [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
        L: [[0, 0, 1], [1, 1, 1], [0, 0, 0]]
    };

    var PALETTES = {
        I: { fill: '#38bdf8', light: '#bae6fd', dark: '#0369a1', glow: '#38bdf8' },
        O: { fill: '#fbbf24', light: '#fef08a', dark: '#b45309', glow: '#fbbf24' },
        T: { fill: '#c084fc', light: '#f3e8ff', dark: '#7e22ce', glow: '#c084fc' },
        S: { fill: '#4ade80', light: '#bbf7d0', dark: '#15803d', glow: '#4ade80' },
        Z: { fill: '#fb7185', light: '#fecdd3', dark: '#be123c', glow: '#fb7185' },
        J: { fill: '#60a5fa', light: '#dbeafe', dark: '#1d4ed8', glow: '#60a5fa' },
        L: { fill: '#fb923c', light: '#ffedd5', dark: '#c2410c', glow: '#fb923c' }
    };

    // Standard SRS kick offsets mapped to canvas coordinates (+y is down)
    var KICKS_JLSTZ = {
        '0>1': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
        '1>0': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
        '1>2': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
        '2>1': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
        '2>3': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
        '3>2': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
        '3>0': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
        '0>3': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]]
    };

    var KICKS_I = {
        '0>1': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
        '1>0': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
        '1>2': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
        '2>1': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
        '2>3': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
        '3>2': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
        '3>0': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
        '0>3': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]]
    };

    var STAGES = [
        {
            name: 'SYNTH NIGHT',
            bg: '#070b14',
            wellTop: '#0b1120',
            wellBot: '#0f1c33',
            grid: 'rgba(56, 189, 248, 0.10)',
            rim: '#38bdf8',
            accent: '#38bdf8'
        },
        {
            name: 'AMBER OVERCLOCK',
            bg: '#100a14',
            wellTop: '#160d1c',
            wellBot: '#241427',
            grid: 'rgba(251, 191, 36, 0.11)',
            rim: '#fbbf24',
            accent: '#ffa657'
        },
        {
            name: 'NEON CYBER',
            bg: '#090918',
            wellTop: '#0f0e28',
            wellBot: '#1d123b',
            grid: 'rgba(192, 132, 252, 0.12)',
            rim: '#c084fc',
            accent: '#d2a8ff'
        },
        {
            name: 'HYPER CORE',
            bg: '#140814',
            wellTop: '#1c0a1d',
            wellBot: '#2e0d24',
            grid: 'rgba(251, 113, 133, 0.13)',
            rim: '#fb7185',
            accent: '#ff7b72'
        }
    ];

    var GRAVITY_MS = [900, 760, 630, 520, 420, 340, 270, 210, 165, 130, 105, 85, 70, 58, 48];

    function getStageIdx(level) {
        if (level >= 10) return 3;
        if (level >= 7) return 2;
        if (level >= 4) return 1;
        return 0;
    }

    function getGravityMs(level, surgeActive) {
        var idx = Math.min(GRAVITY_MS.length - 1, Math.max(0, level - 1));
        var base = GRAVITY_MS[idx];
        return surgeActive ? Math.round(base * 1.45) : base;
    }

    function getRank(score) {
        if (score >= 20000) return { label: 'RANK S · COMPILER GOD', color: '#fbbf24' };
        if (score >= 10000) return { label: 'RANK A · ARCHITECT', color: '#c084fc' };
        if (score >= 4000) return { label: 'RANK B · ENGINEER', color: '#38bdf8' };
        return { label: 'RANK C · JUNIOR', color: '#7ee787' };
    }

    T.config = {
        CANVAS_W: 360,
        CANVAS_H: 480,
        COLS: 10,
        ROWS: 20,
        CELL: 23,
        BOARD_X: 8,
        BOARD_Y: 10,
        SURGE_X: 244,
        SURGE_W: 10,
        DOCK_X: 260,
        DOCK_W: 92,
        HOLD_HITBOX: { x: 260, y: 10, w: 92, h: 76 },
        STORAGE_HI_KEY: 'jun_tetris_compiler_hi',
        STORAGE_SFX_KEY: 'jun_tetris_compiler_sfx',
        TYPES: ['I', 'O', 'T', 'S', 'Z', 'J', 'L'],
        SHAPES: SHAPES,
        PALETTES: PALETTES,
        KICKS_JLSTZ: KICKS_JLSTZ,
        KICKS_I: KICKS_I,
        STAGES: STAGES,
        LOCK_DELAY_MS: 500,
        MAX_LOCK_RESETS: 15,
        CLEAR_ANIM_FRAMES: 22,
        SURGE_DURATION_FRAMES: 600,
        DAS_MS: 145,
        ARR_MS: 38,
        SOFT_DROP_MS: 42,
        CRASH_LOCK_MS: 450,
        FIXED_DT: 1000 / 60,
        getStageIdx: getStageIdx,
        getGravityMs: getGravityMs,
        getRank: getRank
    };
})();
