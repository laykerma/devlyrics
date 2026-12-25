(function (global) {
    'use strict';

    const CLS = global.CodeLyricStudio = global.CodeLyricStudio || {};

    const STORAGE_KEY = 'code_lyric_studio_songs_v2';
    const LEGACY_STORAGE_KEY = 'code_lyric_studio_songs_v1';
    const LEGACY_DEMO_IDS = new Set(['demo-vet-thuong', 'demo-cho-doi', 'demo-noi-nay-co-anh']);
    const VALID_LANGS = new Set(['py', 'js', 'cpp', 'ts']);

    const DEMO_SONGS = [];

    const state = {
        songs: [],
        activeSongId: null,
        lines: [], // { text: string, pauseMs: number|null }
        currentLineIdx: 0,
        currentCharIdx: 0,
        isPlaying: false,
        isFinished: false,
        typingSpeed: 70,
        lineDelay: 700,
        timerId: null,
        countdownTimer: null,
        isRecordMode: false,
        useCountdown: true,
        hasAudio: false,
        bgBlur: 4,
        particleDensity: 40,
        bgObjectUrl: null,
        audioObjectUrl: null,
        lastFocusedBeforeDrawer: null,
        effects: {
            hearts: true,
            sparkles: true,
            depthBlur: true,
            reflection: true
        }
    };

    const els = {};

    let toastTimer = null;
    function showToast(msg, duration = 2200) {
        if (!els.toast) return;
        els.toast.textContent = msg;
        els.toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            els.toast.classList.remove('show');
            toastTimer = null;
        }, duration);
    }

    function slugifyVietnamese(str) {
        return String(str || 'bai_hat')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd')
            .replace(/Đ/g, 'D')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '') || 'bai_hat';
    }

    function formatTime(sec) {
        if (!isFinite(sec) || sec < 0) return '0:00';
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    }

    function escapeHTML(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    CLS.STORAGE_KEY = STORAGE_KEY;
    CLS.LEGACY_STORAGE_KEY = LEGACY_STORAGE_KEY;
    CLS.LEGACY_DEMO_IDS = LEGACY_DEMO_IDS;
    CLS.VALID_LANGS = VALID_LANGS;
    CLS.DEMO_SONGS = DEMO_SONGS;
    CLS.state = state;
    CLS.els = els;
    CLS.showToast = showToast;
    CLS.slugifyVietnamese = slugifyVietnamese;
    CLS.formatTime = formatTime;
    CLS.escapeHTML = escapeHTML;
})(typeof window !== 'undefined' ? window : globalThis);
