/* 404 Runner v2.0 — Shared Constants, Stage Palettes & Rank Table */
(function () {
    'use strict';

    var R = window.Runner404 = window.Runner404 || {};

    var STAGES = [
        {
            name: 'LOCALHOST',
            minLines: 0,
            speedMul: 1.0,
            bg: '#090c10',
            rack: '#0f1822',
            grid: 'rgba(88, 166, 255, 0.45)',
            led: '#3fb950',
            accent: '#7ee787',
            route: '/localhost:3000'
        },
        {
            name: 'STAGING',
            minLines: 250,
            speedMul: 1.18,
            bg: '#090f18',
            rack: '#111b2e',
            grid: 'rgba(56, 189, 248, 0.50)',
            led: '#38bdf8',
            accent: '#58a6ff',
            route: '/staging/edge'
        },
        {
            name: 'PROD',
            minLines: 600,
            speedMul: 1.36,
            bg: '#110d18',
            rack: '#1d152b',
            grid: 'rgba(210, 168, 255, 0.48)',
            led: '#ffa657',
            accent: '#d2a8ff',
            route: '/prod/api/v2'
        },
        {
            name: 'DDOS',
            minLines: 1050,
            speedMul: 1.56,
            bg: '#170a0d',
            rack: '#281118',
            grid: 'rgba(255, 123, 114, 0.58)',
            led: '#ff7b72',
            accent: '#ff7b72',
            route: '/prod/waf-alert'
        }
    ];

    var OBSTACLE_SPECS = {
        ground: { kind: 'ground', codes: ['403', '404', '500'], w: 36, h: 24, color: '#ff7b72', fill: 'rgba(255, 123, 114, 0.16)' },
        tall:   { kind: 'tall',   codes: ['503'], w: 36, h: 36, color: '#d2a8ff', fill: 'rgba(210, 168, 255, 0.16)' },
        air:    { kind: 'air',    codes: ['504'], w: 40, h: 18, y: 126, color: '#ffa657', fill: 'rgba(255, 166, 87, 0.18)' },
        wide:   { kind: 'wide',   codes: ['502'], w: 50, h: 22, color: '#ff7b72', fill: 'rgba(255, 123, 114, 0.18)' }
    };

    /** Map final lines compiled to an engineering rank badge. */
    function getRank(score) {
        if (score >= 1200) return { grade: 'S', title: 'PRINCIPAL', color: '#7ee787' };
        if (score >= 700)  return { grade: 'A', title: 'STAFF',     color: '#58a6ff' };
        if (score >= 300)  return { grade: 'B', title: 'SRE',       color: '#ffa657' };
        return { grade: 'C', title: 'JUNIOR', color: '#d2a8ff' };
    }

    R.config = {
        CANVAS_W: 380,
        CANVAS_H: 200,
        GROUND_Y: 162,
        PLAYER_X: 60,
        PLAYER_W: 18,
        STAND_H: 24,
        DUCK_H: 10,
        DUCK_MIN_FRAMES: 14,
        GRAVITY: 0.50,
        FAST_FALL_GRAVITY: 1.05,
        JUMP_VEL: -8.6,
        DOUBLE_JUMP_VEL: -7.8,
        JUMP_CUT: 0.55,
        COYOTE_FRAMES: 6,
        JUMP_BUFFER_FRAMES: 6,
        HITSTOP_FRAMES: 4,
        INVULN_FRAMES: 60,
        BASE_SPEED: 2.6,
        MAX_SPEED: 6.2,
        TICK_RATE: 1000 / 60,
        HI_STORAGE_KEY: 'jun_404_runner_hi',
        SFX_STORAGE_KEY: 'jun_404_runner_sfx',
        STAGES: STAGES,
        OBSTACLE_SPECS: OBSTACLE_SPECS,
        getRank: getRank
    };
})();
