(function (global) {
    'use strict';

    const CLS = global.CodeLyricStudio = global.CodeLyricStudio || {};

    const SPARKLE_COLORS = ['#ffffff', '#fef08a', '#f472b6', '#7dd3fc', '#e879f9'];
    const HEART_COLORS = ['rgba(232, 121, 249, 0.55)', 'rgba(56, 189, 248, 0.5)', 'rgba(244, 114, 182, 0.5)'];

    let canvas = null;
    let ctx = null;
    let particles = [];
    let rafId = null;
    let resizeObserver = null;
    let stageWidth = 360;
    let stageHeight = 640;
    let reducedMotionQuery = null;
    let prefersReducedMotion = false;

    function shouldAnimate() {
        const { state } = CLS;
        if (prefersReducedMotion || document.hidden) return false;
        if (state.particleDensity <= 0) return false;
        return Boolean(state.effects.sparkles || state.effects.hearts);
    }

    function resizeCanvas() {
        if (!canvas || !ctx || !CLS.els.stage) return;
        const rect = CLS.els.stage.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        stageWidth = rect.width;
        stageHeight = rect.height;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetW = Math.round(rect.width * dpr);
        const targetH = Math.round(rect.height * dpr);

        if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticle(type, randomY = true) {
        const w = stageWidth || 360;
        const h = stageHeight || 640;

        if (type === 'sparkle') {
            return {
                type: 'sparkle',
                x: Math.random() * w,
                y: randomY ? Math.random() * h : h + 15,
                size: 2.5 + Math.random() * 5.2,
                speedY: 0.12 + Math.random() * 0.25,
                phase: Math.random() * Math.PI * 2,
                twinkleSpeed: 0.02 + Math.random() * 0.035,
                color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)]
            };
        }

        return {
            type: 'heart',
            x: Math.random() * w,
            y: randomY ? Math.random() * h : h + 24,
            size: 6 + Math.random() * 7,
            speedY: 0.22 + Math.random() * 0.32,
            driftX: (Math.random() - 0.5) * 0.25,
            phase: Math.random() * Math.PI * 2,
            color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)]
        };
    }

    function initParticles() {
        const density = Math.max(0, CLS.state.particleDensity || 0);
        particles = [];
        if (density === 0) {
            clearCanvas();
            return;
        }
        const sparkleCount = Math.round(density * 0.7);
        const heartCount = Math.round(density * 0.3);
        for (let i = 0; i < sparkleCount; i++) particles.push(createParticle('sparkle', true));
        for (let i = 0; i < heartCount; i++) particles.push(createParticle('heart', true));
    }

    function clearCanvas() {
        if (!ctx) return;
        ctx.clearRect(0, 0, stageWidth || 360, stageHeight || 640);
    }

    function drawFourPointStar(x, y, size, alpha, color) {
        ctx.save();
        ctx.translate(x, y);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = size * 2.2;
        ctx.beginPath();
        const inner = size * 0.22;
        for (let i = 0; i < 8; i++) {
            const r = i % 2 === 0 ? size : inner;
            const a = (i * Math.PI) / 4;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    function drawHollowHeart(x, y, size, alpha, color) {
        ctx.save();
        ctx.translate(x, y);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.25;
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        const s = size * 0.55;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.35);
        ctx.bezierCurveTo(0, -s * 0.4, -s * 1.1, -s * 0.4, -s * 1.1, s * 0.35);
        ctx.bezierCurveTo(-s * 1.1, s * 0.95, 0, s * 1.35, 0, s * 1.7);
        ctx.bezierCurveTo(0, s * 1.35, s * 1.1, s * 0.95, s * 1.1, s * 0.35);
        ctx.bezierCurveTo(s * 1.1, -s * 0.4, 0, -s * 0.4, 0, s * 0.35);
        ctx.stroke();
        ctx.restore();
    }

    function frame() {
        rafId = null;
        if (!shouldAnimate()) {
            clearCanvas();
            return;
        }

        const w = stageWidth || 360;
        const h = stageHeight || 640;
        const { effects } = CLS.state;
        ctx.clearRect(0, 0, w, h);

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.phase += p.type === 'sparkle' ? p.twinkleSpeed : 0.015;
            p.y -= p.speedY;
            if (p.type === 'heart') p.x += Math.sin(p.phase) * 0.22 + p.driftX;

            if (p.y < -30) {
                particles[i] = createParticle(p.type, false);
                continue;
            }

            if (p.type === 'sparkle' && effects.sparkles) {
                const alpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(p.phase));
                drawFourPointStar(p.x, p.y, p.size, alpha, p.color);
            } else if (p.type === 'heart' && effects.hearts) {
                const edgeFade = Math.min(1, p.y / 90, (h - p.y) / 90);
                drawHollowHeart(p.x, p.y, p.size, Math.max(0, 0.75 * edgeFade), p.color);
            }
        }

        rafId = requestAnimationFrame(frame);
    }

    function syncParticleLoop() {
        if (shouldAnimate()) {
            if (rafId === null) {
                rafId = requestAnimationFrame(frame);
            }
        } else {
            stopParticleLoop();
            clearCanvas();
        }
    }

    function stopParticleLoop() {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function initParticleSystem() {
        canvas = document.getElementById('particle-canvas');
        if (!canvas) return;
        ctx = canvas.getContext('2d');
        if (!ctx) return;

        if (window.matchMedia) {
            reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            prefersReducedMotion = reducedMotionQuery.matches;
            const onMotionChange = (e) => {
                prefersReducedMotion = e.matches;
                syncParticleLoop();
            };
            if (reducedMotionQuery.addEventListener) {
                reducedMotionQuery.addEventListener('change', onMotionChange);
            } else if (reducedMotionQuery.addListener) {
                reducedMotionQuery.addListener(onMotionChange);
            }
        }

        if (typeof ResizeObserver !== 'undefined' && CLS.els.stage) {
            if (resizeObserver) resizeObserver.disconnect();
            resizeObserver = new ResizeObserver(() => resizeCanvas());
            resizeObserver.observe(CLS.els.stage);
        }

        document.addEventListener('visibilitychange', syncParticleLoop);
        resizeCanvas();
        initParticles();
        syncParticleLoop();
    }

    CLS.resizeCanvas = resizeCanvas;
    CLS.initParticles = initParticles;
    CLS.syncParticleLoop = syncParticleLoop;
    CLS.stopParticleLoop = stopParticleLoop;
    CLS.initParticleSystem = initParticleSystem;
})(typeof window !== 'undefined' ? window : globalThis);
