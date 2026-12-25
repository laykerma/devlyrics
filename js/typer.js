(function (global) {
    'use strict';

    const CLS = global.CodeLyricStudio = global.CodeLyricStudio || {};

    let lineEls = [];
    let cachedLineHeight = 44;

    function refreshLineHeight() {
        if (typeof getComputedStyle === 'undefined') return;
        const val = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--line-height'));
        if (isFinite(val) && val > 0) cachedLineHeight = val;
    }

    function parseCodeLines(rawText) {
        const normalized = String(rawText ?? '').replace(/\r\n?/g, '\n');
        const rawLines = normalized.split('\n');
        return rawLines.map(line => {
            // Support optional per-line pause at end: `code | 2.5` (seconds)
            const match = line.match(/^(.*?)\s*\|\s*(\d+(?:\.\d+)?)\s*$/);
            if (match) {
                const seconds = parseFloat(match[2]);
                return {
                    text: match[1],
                    pauseMs: isFinite(seconds) ? Math.round(seconds * 1000) : null
                };
            }
            return { text: line, pauseMs: null };
        });
    }

    function buildCodeTrack() {
        const { els, state } = CLS;
        refreshLineHeight();
        els.codeTrack.innerHTML = '';
        lineEls = [];

        const fragment = document.createDocumentFragment();
        state.lines.forEach((_, idx) => {
            const div = document.createElement('div');
            div.className = 'code-line depth-hidden';
            div.dataset.index = String(idx);
            const inner = document.createElement('span');
            inner.className = 'code-line-inner';
            div.appendChild(inner);
            fragment.appendChild(div);
            lineEls.push(div);
        });

        els.codeTrack.appendChild(fragment);
        updateTrackPosition(0, true);
    }

    function updateTrackPosition(activeIdx, instant = false) {
        const { els } = CLS;
        const offsetY = -(activeIdx * cachedLineHeight + cachedLineHeight / 2);

        if (instant) {
            els.codeTrack.style.transition = 'none';
            els.codeTrack.style.transform = `translateY(${offsetY}px)`;
            void els.codeTrack.offsetHeight;
            els.codeTrack.style.transition = '';
        } else {
            els.codeTrack.style.transform = `translateY(${offsetY}px)`;
        }

        for (let i = 0; i < lineEls.length; i++) {
            const node = lineEls[i];
            const diff = activeIdx - i;
            node.classList.remove('active-line', 'depth-1', 'depth-2', 'depth-3', 'depth-4', 'depth-hidden');
            if (diff === 0) node.classList.add('active-line');
            else if (diff === 1) node.classList.add('depth-1');
            else if (diff === 2) node.classList.add('depth-2');
            else if (diff === 3) node.classList.add('depth-3');
            else if (diff === 4) node.classList.add('depth-4');
            else node.classList.add('depth-hidden');
        }
    }

    function fitLineFontSize(lineEl, innerEl) {
        if (!lineEl || !innerEl) return '';
        innerEl.style.fontSize = '';
        if (innerEl.scrollHeight <= cachedLineHeight) return '';

        const baseSize = parseFloat(getComputedStyle(lineEl).fontSize) || 14.5;
        let size = baseSize;
        while (size > 9.5 && innerEl.scrollHeight > cachedLineHeight) {
            size = Math.max(9.5, size - 0.5);
            innerEl.style.fontSize = `${size}px`;
        }
        return innerEl.style.fontSize;
    }

    function renderCurrentLine(isActivelyTyping = true) {
        const { els, state, highlightCode } = CLS;
        const idx = state.currentLineIdx;
        const lineObj = state.lines[idx];
        if (!lineObj) return;

        const partial = lineObj.text.slice(0, state.currentCharIdx);
        const cursorClass = isActivelyTyping ? 'typing-cursor typing-active' : 'typing-cursor';
        const html = `${highlightCode(partial)}<span class="${cursorClass}"></span>`;

        const lineEl = lineEls[idx];
        const innerEl = lineEl ? (lineEl.firstElementChild || lineEl) : null;
        let fittedSize = '';
        if (innerEl) {
            innerEl.innerHTML = html;
            fittedSize = fitLineFontSize(lineEl, innerEl);
        }

        if (state.effects.reflection) {
            const refInner = els.reflectionLine.firstElementChild || els.reflectionLine;
            refInner.innerHTML = html;
            refInner.style.fontSize = fittedSize;
        }
    }

    function finalizeLine(idx) {
        const { state, highlightCode } = CLS;
        const lineObj = state.lines[idx];
        const lineEl = lineEls[idx];
        const innerEl = lineEl ? (lineEl.firstElementChild || lineEl) : null;
        if (lineObj && innerEl) {
            innerEl.innerHTML = highlightCode(lineObj.text);
            fitLineFontSize(lineEl, innerEl);
        }
    }

    function clearTypingTimer() {
        const { state } = CLS;
        if (state.timerId !== null) {
            clearTimeout(state.timerId);
            state.timerId = null;
        }
    }

    function clearCountdownTimer() {
        const { state } = CLS;
        if (state.countdownTimer !== null) {
            clearInterval(state.countdownTimer);
            state.countdownTimer = null;
        }
    }

    function updatePlayButtonUI() {
        const { els, state } = CLS;
        if (state.isPlaying) {
            els.iconPlay.classList.add('hidden');
            els.iconPause.classList.remove('hidden');
            els.textPlay.textContent = 'Tạm dừng';
            els.btnPlay.setAttribute('aria-label', 'Tạm dừng');
        } else {
            els.iconPlay.classList.remove('hidden');
            els.iconPause.classList.add('hidden');
            els.textPlay.textContent = state.isFinished ? 'Chạy lại' : 'Phát';
            els.btnPlay.setAttribute('aria-label', state.isFinished ? 'Chạy lại' : 'Phát');
        }
    }

    function finishPlayback() {
        const { state } = CLS;
        if (state.isFinished) return;
        clearTypingTimer();
        state.isPlaying = false;
        state.isFinished = true;
        renderCurrentLine(false);
        updatePlayButtonUI();
    }

    function typeStep() {
        const { state } = CLS;
        if (!state.isPlaying) return;

        const lineObj = state.lines[state.currentLineIdx];
        if (!lineObj) {
            finishPlayback();
            return;
        }

        if (state.currentCharIdx < lineObj.text.length) {
            state.currentCharIdx++;
            renderCurrentLine(true);
            const jitter = state.typingSpeed * (0.85 + Math.random() * 0.3);
            state.timerId = setTimeout(typeStep, jitter);
        } else {
            renderCurrentLine(false);
            if (state.currentLineIdx < state.lines.length - 1) {
                const pauseDuration = lineObj.pauseMs !== null ? lineObj.pauseMs : state.lineDelay;
                state.timerId = setTimeout(() => {
                    if (!state.isPlaying) return;
                    finalizeLine(state.currentLineIdx);
                    state.currentLineIdx++;
                    state.currentCharIdx = 0;
                    updateTrackPosition(state.currentLineIdx, false);
                    renderCurrentLine(false);
                    state.timerId = setTimeout(typeStep, 180);
                }, pauseDuration);
            } else {
                finishPlayback();
            }
        }
    }

    function play() {
        const { els, state } = CLS;
        if (state.isFinished) {
            restart(true);
            return;
        }
        if (state.isPlaying) return;

        clearTypingTimer();
        state.isPlaying = true;
        updatePlayButtonUI();

        if (state.hasAudio && els.bgAudio.src) {
            els.bgAudio.play().catch(() => {});
        }

        if (state.currentLineIdx === 0 && state.currentCharIdx === 0) {
            updateTrackPosition(0, true);
            renderCurrentLine(false);
            state.timerId = setTimeout(typeStep, 220);
        } else {
            typeStep();
        }
    }

    function pause() {
        const { els, state } = CLS;
        state.isPlaying = false;
        clearTypingTimer();
        updatePlayButtonUI();
        renderCurrentLine(false);
        if (state.hasAudio) {
            els.bgAudio.pause();
        }
    }

    function togglePlay() {
        if (CLS.state.isPlaying) pause();
        else play();
    }

    function restart(autoPlay = true) {
        const { els, state } = CLS;
        clearTypingTimer();
        clearCountdownTimer();
        els.countdownOverlay.classList.remove('active');

        state.isPlaying = false;
        state.isFinished = false;
        state.currentLineIdx = 0;
        state.currentCharIdx = 0;
        state.lines = parseCodeLines(els.inputCode.value);

        buildCodeTrack();
        renderCurrentLine(false);

        if (state.hasAudio) {
            try {
                els.bgAudio.currentTime = 0;
            } catch (_) {}
            if (!autoPlay) els.bgAudio.pause();
        }

        updatePlayButtonUI();
        if (autoPlay) play();
    }

    CLS.parseCodeLines = parseCodeLines;
    CLS.refreshLineHeight = refreshLineHeight;
    CLS.renderCurrentLine = renderCurrentLine;
    CLS.clearTypingTimer = clearTypingTimer;
    CLS.clearCountdownTimer = clearCountdownTimer;
    CLS.play = play;
    CLS.pause = pause;
    CLS.togglePlay = togglePlay;
    CLS.restart = restart;
})(typeof window !== 'undefined' ? window : globalThis);
