/* Developer Snake: Bio-Circuit v2.0 — Configuration, Stage Palettes & Tuning */
(function () {
    'use strict';

    var S = window.SnakeCompiler = window.SnakeCompiler || {};

    var STAGES = [
        {
            id: 1,
            name: 'NODE GREEN',
            minScore: 0,
            maxFirewalls: 0,
            bgTop: '#060c14',
            bgBottom: '#0a1420',
            grid: 'rgba(52, 211, 153, 0.08)',
            trace: 'rgba(56, 189, 248, 0.14)',
            primary: '#34d399',
            tail: '#059669',
            accent: '#38bdf8',
            bug: '#fb7185',
            firewall: '#f43f5e'
        },
        {
            id: 2,
            name: 'BUS AMBER',
            minScore: 250,
            maxFirewalls: 4,
            bgTop: '#0f0b06',
            bgBottom: '#1a1208',
            grid: 'rgba(251, 191, 36, 0.08)',
            trace: 'rgba(251, 146, 60, 0.15)',
            primary: '#fbbf24',
            tail: '#d97706',
            accent: '#fb7185',
            bug: '#38bdf8',
            firewall: '#ef4444'
        },
        {
            id: 3,
            name: 'CYBER CYAN',
            minScore: 650,
            maxFirewalls: 6,
            bgTop: '#060b18',
            bgBottom: '#0c1328',
            grid: 'rgba(34, 211, 238, 0.09)',
            trace: 'rgba(167, 139, 250, 0.15)',
            primary: '#22d3ee',
            tail: '#0284c7',
            accent: '#a78bfa',
            bug: '#f472b6',
            firewall: '#fb7185'
        },
        {
            id: 4,
            name: 'CORE CRIMSON',
            minScore: 1200,
            maxFirewalls: 8,
            bgTop: '#13050c',
            bgBottom: '#1f0813',
            grid: 'rgba(244, 63, 94, 0.09)',
            trace: 'rgba(253, 224, 71, 0.15)',
            primary: '#fb7185',
            tail: '#be123c',
            accent: '#fde047',
            bug: '#34d399',
            firewall: '#fb923c'
        }
    ];

    var RANKS = [
        { min: 1800, label: 'RANK S · ARCHITECT', color: '#fde047' },
        { min: 1000, label: 'RANK A · PRINCIPAL', color: '#34d399' },
        { min: 450, label: 'RANK B · SENIOR', color: '#38bdf8' },
        { min: 0, label: 'RANK C · JUNIOR', color: '#fb923c' }
    ];

    var DIRS = {
        up: { dx: 0, dy: -1 },
        down: { dx: 0, dy: 1 },
        left: { dx: -1, dy: 0 },
        right: { dx: 1, dy: 0 }
    };

    function getStage(score) {
        var active = STAGES[0];
        for (var i = 1; i < STAGES.length; i++) {
            if (score >= STAGES[i].minScore) active = STAGES[i];
        }
        return active;
    }

    function getRank(score) {
        for (var i = 0; i < RANKS.length; i++) {
            if (score >= RANKS[i].min) return RANKS[i];
        }
        return RANKS[RANKS.length - 1];
    }

    S.config = {
        GRID_COLS: 20,
        GRID_ROWS: 20,
        CELL_SIZE: 20,
        CANVAS_W: 400,
        CANVAS_H: 400,
        BASE_STEP_MS: 132,
        MIN_STEP_MS: 64,
        STEP_SPEED_BONUS: 1.6,
        BOOST_FACTOR: 0.54,
        MIN_BOOST_MS: 38,
        SURGE_STEP_FACTOR: 0.88,
        PHASE_FRAMES: 84,
        PHASE_COOLDOWN: 300,
        PHASE_EAT_REDUCE: 45,
        COMBO_WINDOW: 260,
        SURGE_MAX: 100,
        SURGE_FRAMES: 420,
        BUG_POINTS: 10,
        GOLD_POINTS: 50,
        SURGE_GAIN_BUG: 20,
        SURGE_GAIN_GOLD: 35,
        GOLD_SPAWN_EVERY: 5,
        GOLD_TTL_FRAMES: 480,
        FIREWALL_WARN_FRAMES: 120,
        FIREWALL_LIFE_FRAMES: 720,
        FIREWALL_SPAWN_INTERVAL: 240,
        STORAGE_HI_KEY: 'jun_snake_v2_hi',
        STORAGE_SFX_KEY: 'jun_snake_v2_sfx',
        DIRS: DIRS,
        STAGES: STAGES,
        getStage: getStage,
        getRank: getRank
    };
})();
