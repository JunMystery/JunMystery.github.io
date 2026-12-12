/* Flappy Compiler v2.0 — Shared Constants, City Stages & Rank Table */
(function () {
    'use strict';

    var F = window.FlappyCompiler = window.FlappyCompiler || {};

    var STAGES = [
        {
            name: 'DUSK CITY',
            minScore: 0,
            speedMul: 1.0,
            moveChance: 0,
            skyStops: ['#070b14', '#0f172a', '#1e293b'],
            farSil: '#0d1424',
            midSil: '#131d31',
            midWin: 'rgba(148, 197, 255, 0.28)',
            towerA: '#131b29',
            towerB: '#1f2d42',
            rim: '#38bdf8',
            accent: '#58a6ff',
            winColors: ['#fbbf24', '#38bdf8', '#e2e8f0'],
            floorBg: '#0d1320',
            stars: true,
            sun: false,
            rain: false
        },
        {
            name: 'GOLDEN HOUR',
            minScore: 8,
            speedMul: 1.15,
            moveChance: 0.35,
            skyStops: ['#1b1035', '#7c2d56', '#f59e0b'],
            farSil: '#2b163c',
            midSil: '#3b1d45',
            midWin: 'rgba(253, 224, 71, 0.34)',
            towerA: '#1f162e',
            towerB: '#372347',
            rim: '#fbbf24',
            accent: '#ffa657',
            winColors: ['#fde047', '#fb923c', '#f8fafc'],
            floorBg: '#191024',
            stars: false,
            sun: true,
            rain: false
        },
        {
            name: 'CYBER RAIN',
            minScore: 18,
            speedMul: 1.32,
            moveChance: 0.55,
            skyStops: ['#050811', '#0b1626', '#112a38'],
            farSil: '#08111e',
            midSil: '#0d1c2e',
            midWin: 'rgba(45, 212, 191, 0.35)',
            towerA: '#0b1522',
            towerB: '#152a3d',
            rim: '#22d3ee',
            accent: '#22d3ee',
            winColors: ['#22d3ee', '#f472b6', '#a5f3fc'],
            floorBg: '#071019',
            stars: false,
            sun: false,
            rain: true
        },
        {
            name: 'OVERDRIVE',
            minScore: 30,
            speedMul: 1.50,
            moveChance: 0.72,
            skyStops: ['#140716', '#280d22', '#451428'],
            farSil: '#1d0a1c',
            midSil: '#2c1026',
            midWin: 'rgba(251, 113, 133, 0.35)',
            towerA: '#1b0c1e',
            towerB: '#351430',
            rim: '#ff7b72',
            accent: '#ff7b72',
            winColors: ['#fb7185', '#fbbf24', '#38bdf8'],
            floorBg: '#150814',
            stars: true,
            sun: false,
            rain: true
        }
    ];

    /** Map final commits pushed to an engineering rank badge. */
    function getRank(score) {
        if (score >= 40) return { grade: 'S', title: 'PRINCIPAL', color: '#7ee787' };
        if (score >= 22) return { grade: 'A', title: 'SENIOR', color: '#58a6ff' };
        if (score >= 10) return { grade: 'B', title: 'MID', color: '#ffa657' };
        return { grade: 'C', title: 'JUNIOR', color: '#d2a8ff' };
    }

    F.config = {
        CANVAS_W: 380,
        CANVAS_H: 420,
        FLOOR_H: 26,
        BIRD_X: 92,
        BIRD_HIT_R: 9,
        GRAVITY: 0.22,
        MAX_FALL: 6.2,
        FLAP_VEL: -4.45,
        BASE_SPEED: 2.05,
        MAX_SPEED: 3.9,
        TOWER_W: 56,
        TOWER_SPACING: 196,
        BASE_GAP: 122,
        MIN_GAP: 96,
        DASH_MAX: 3,
        DASH_START: 1,
        DASH_FRAMES: 22,
        DASH_GRACE_FRAMES: 10,
        DASH_SPEED_MUL: 2.65,
        HITSTOP_FRAMES: 4,
        TICK_RATE: 1000 / 60,
        HI_STORAGE_KEY: 'jun_flappy_compiler_hi',
        SFX_STORAGE_KEY: 'jun_flappy_compiler_sfx',
        STAGES: STAGES,
        getRank: getRank
    };
})();
