(function (global) {
    'use strict';

    const CLS = global.CodeLyricStudio = global.CodeLyricStudio || {};

    function initDOM() {
        const { els } = CLS;
        els.body = document.body;
        els.stage = document.getElementById('stage');
        els.codeStage = document.getElementById('code-stage');
        els.codeTrack = document.getElementById('code-track');
        els.reflectionContainer = document.getElementById('reflection-container');
        els.reflectionLine = document.getElementById('reflection-line');
        els.headerTitle = document.getElementById('header-title');
        els.headerSubtitle = document.getElementById('header-subtitle');
        els.countdownOverlay = document.getElementById('countdown-overlay');
        els.countdownNumber = document.getElementById('countdown-number');
        els.recordExitZone = document.getElementById('record-exit-zone');
        els.toast = document.getElementById('toast');

        // Media & Audio
        els.bgImage = document.getElementById('bg-image');
        els.bgVideo = document.getElementById('bg-video');
        els.bgDim = document.getElementById('bg-dim-overlay');
        els.bgAudio = document.getElementById('bg-audio');
        els.audioBar = document.getElementById('audio-bar');
        els.audioScrubber = document.getElementById('audio-scrubber');
        els.audioTimeCur = document.getElementById('audio-time-cur');
        els.audioTimeDur = document.getElementById('audio-time-dur');

        // Playback & Stage Controls
        els.btnPlay = document.getElementById('btn-play');
        els.iconPlay = document.getElementById('icon-play');
        els.iconPause = document.getElementById('icon-pause');
        els.textPlay = document.getElementById('text-play');
        els.btnRestart = document.getElementById('btn-restart');
        els.btnRecord = document.getElementById('btn-record');
        els.btnRatio916 = document.getElementById('btn-ratio-916');
        els.btnRatio169 = document.getElementById('btn-ratio-169');
        els.btnFullscreen = document.getElementById('btn-fullscreen');

        // Mobile Panel
        els.controlPanel = document.getElementById('control-panel');
        els.mobileBackdrop = document.getElementById('mobile-backdrop');
        els.btnOpenMobilePanel = document.getElementById('btn-open-mobile-panel');
        els.btnCloseMobilePanel = document.getElementById('btn-close-mobile-panel');
        els.panelTabBtns = Array.from(document.querySelectorAll('.panel-tab-btn'));
        els.panelTabContents = Array.from(document.querySelectorAll('.panel-tab-content'));
        els.themeBtns = Array.from(document.querySelectorAll('.theme-btn'));

        // Song Manager
        els.songSelect = document.getElementById('song-select');
        els.songCountBadge = document.getElementById('song-count-badge');
        els.btnNewSong = document.getElementById('btn-new-song');
        els.btnSaveSong = document.getElementById('btn-save-song');
        els.btnDeleteSong = document.getElementById('btn-delete-song');
        els.deleteConfirmBox = document.getElementById('delete-confirm-box');
        els.btnConfirmDelete = document.getElementById('btn-confirm-delete');
        els.btnCancelDelete = document.getElementById('btn-cancel-delete');
        els.inputTitle = document.getElementById('input-title');
        els.inputArtist = document.getElementById('input-artist');
        els.selectLang = document.getElementById('select-lang');
        els.toggleCountdown = document.getElementById('toggle-countdown');

        // Editor
        els.subtabBtnLyrics = document.getElementById('subtab-btn-lyrics');
        els.subtabBtnCode = document.getElementById('subtab-btn-code');
        els.subtabLyrics = document.getElementById('subtab-lyrics');
        els.subtabCode = document.getElementById('subtab-code');
        els.inputPlainLyrics = document.getElementById('input-plain-lyrics');
        els.btnConvertLyrics = document.getElementById('btn-convert-lyrics');
        els.inputCode = document.getElementById('input-code');
        els.btnApplyCode = document.getElementById('btn-apply-code');

        // Style & Media Inputs
        els.sliderSpeed = document.getElementById('slider-speed');
        els.valSpeed = document.getElementById('val-speed');
        els.sliderDelay = document.getElementById('slider-delay');
        els.valDelay = document.getElementById('val-delay');
        els.sliderFontsize = document.getElementById('slider-fontsize');
        els.valFontsize = document.getElementById('val-fontsize');
        els.sliderParticles = document.getElementById('slider-particles');
        els.valParticles = document.getElementById('val-particles');
        els.toggleHearts = document.getElementById('toggle-hearts');
        els.toggleSparkles = document.getElementById('toggle-sparkles');
        els.toggleDepth = document.getElementById('toggle-depth');
        els.toggleReflection = document.getElementById('toggle-reflection');
        els.inputBgFile = document.getElementById('input-bg-file');
        els.bgFileLabel = document.getElementById('bg-file-label');
        els.btnClearBg = document.getElementById('btn-clear-bg');
        els.sliderDim = document.getElementById('slider-dim');
        els.valDim = document.getElementById('val-dim');
        els.sliderBlur = document.getElementById('slider-blur');
        els.valBlur = document.getElementById('val-blur');
        els.inputAudioFile = document.getElementById('input-audio-file');
        els.audioFileLabel = document.getElementById('audio-file-label');
        els.btnClearAudio = document.getElementById('btn-clear-audio');
    }

    function revokeBgObjectUrl() {
        const { state } = CLS;
        if (state.bgObjectUrl) {
            URL.revokeObjectURL(state.bgObjectUrl);
            state.bgObjectUrl = null;
        }
    }

    function revokeAudioObjectUrl() {
        const { state } = CLS;
        if (state.audioObjectUrl) {
            URL.revokeObjectURL(state.audioObjectUrl);
            state.audioObjectUrl = null;
        }
    }

    function isMobileDrawerOpen() {
        return CLS.els.controlPanel.classList.contains('mobile-open');
    }

    function openMobilePanel() {
        const { els, state } = CLS;
        state.lastFocusedBeforeDrawer = document.activeElement;
        els.controlPanel.classList.add('mobile-open');
        els.mobileBackdrop.classList.add('mobile-open');
        els.btnOpenMobilePanel.setAttribute('aria-expanded', 'true');
        if (els.btnCloseMobilePanel) {
            els.btnCloseMobilePanel.focus();
        }
    }

    function closeMobilePanel(restoreFocus = true) {
        const { els, state } = CLS;
        if (!isMobileDrawerOpen()) return;
        els.controlPanel.classList.remove('mobile-open');
        els.mobileBackdrop.classList.remove('mobile-open');
        els.btnOpenMobilePanel.setAttribute('aria-expanded', 'false');

        if (restoreFocus) {
            const target = state.lastFocusedBeforeDrawer && typeof state.lastFocusedBeforeDrawer.focus === 'function'
                ? state.lastFocusedBeforeDrawer
                : els.btnOpenMobilePanel;
            target.focus();
        }
        state.lastFocusedBeforeDrawer = null;
    }

    function trapDrawerFocus(e) {
        if (e.key !== 'Tab' || !isMobileDrawerOpen()) return;
        const focusable = CLS.els.controlPanel.querySelectorAll(
            'button:not([disabled]):not(.hidden), input:not([disabled]):not(.hidden), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        const visibleFocusable = Array.from(focusable).filter(el => el.offsetParent !== null);
        if (visibleFocusable.length === 0) return;

        const first = visibleFocusable[0];
        const last = visibleFocusable[visibleFocusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    }

    function enterRecordMode() {
        const { els, state, clearCountdownTimer, restart, play, resizeCanvas, showToast } = CLS;
        clearCountdownTimer();
        state.isRecordMode = true;
        els.body.classList.add('record-mode');
        closeMobilePanel(false);
        resizeCanvas();

        if (state.useCountdown) {
            restart(false);
            let count = 3;
            els.countdownNumber.textContent = String(count);
            els.countdownOverlay.classList.add('active');

            state.countdownTimer = setInterval(() => {
                count--;
                if (count > 0) {
                    els.countdownNumber.textContent = String(count);
                } else {
                    clearCountdownTimer();
                    els.countdownOverlay.classList.remove('active');
                    play();
                }
            }, 900);
        } else {
            showToast('Nhấn Space để Phát/Dừng, R để chạy lại, chạm góc trên phải hoặc Esc để thoát', 2400);
        }
    }

    function exitRecordMode() {
        const { els, state, clearCountdownTimer, resizeCanvas } = CLS;
        if (!state.isRecordMode) return;
        state.isRecordMode = false;
        clearCountdownTimer();
        els.countdownOverlay.classList.remove('active');
        els.body.classList.remove('record-mode');
        resizeCanvas();
        if (els.btnRecord) els.btnRecord.focus();
    }

    function setAspectRatio(is169) {
        const { els, resizeCanvas } = CLS;
        els.stage.classList.toggle('ratio-16-9', is169);

        const activeCls = 'px-2.5 py-1 rounded-md bg-fuchsia-600/80 text-white font-medium transition';
        const inactiveCls = 'px-2.5 py-1 rounded-md text-slate-300 hover:text-white transition';

        els.btnRatio169.className = is169 ? activeCls : inactiveCls;
        els.btnRatio916.className = is169 ? inactiveCls : activeCls;
        els.btnRatio169.setAttribute('aria-pressed', String(is169));
        els.btnRatio916.setAttribute('aria-pressed', String(!is169));
        resizeCanvas();
    }

    function clearBackgroundMedia() {
        const { els } = CLS;
        els.bgImage.style.display = 'none';
        els.bgImage.removeAttribute('src');
        els.bgVideo.pause();
        els.bgVideo.style.display = 'none';
        els.bgVideo.removeAttribute('src');
        els.bgVideo.load();
        revokeBgObjectUrl();
        els.inputBgFile.value = '';
        els.bgFileLabel.textContent = 'Chọn ảnh hoặc video (MP4/JPG/PNG)';
        els.btnClearBg.classList.add('hidden');
    }

    function clearAudioMedia() {
        const { els, state } = CLS;
        els.bgAudio.pause();
        els.bgAudio.removeAttribute('src');
        els.bgAudio.load();
        revokeAudioObjectUrl();
        state.hasAudio = false;
        els.inputAudioFile.value = '';
        els.audioFileLabel.textContent = 'Tải nhạc từ máy để khớp nhịp';
        els.btnClearAudio.classList.add('hidden');
        els.audioBar.classList.add('hidden');
        els.audioBar.classList.remove('flex');
        els.audioScrubber.value = '0';
        els.audioScrubber.max = '100';
        els.audioTimeCur.textContent = '0:00';
        els.audioTimeDur.textContent = '0:00';
    }

    function bindEvents() {
        const { els, state, showToast } = CLS;

        // Playback
        els.btnPlay.addEventListener('click', CLS.togglePlay);
        els.btnRestart.addEventListener('click', () => CLS.restart(true));
        els.btnRecord.addEventListener('click', enterRecordMode);
        els.recordExitZone.addEventListener('click', exitRecordMode);

        // Aspect Ratio & Fullscreen
        els.btnRatio916.addEventListener('click', () => setAspectRatio(false));
        els.btnRatio169.addEventListener('click', () => setAspectRatio(true));
        els.btnFullscreen.addEventListener('click', () => {
            if (!document.fullscreenEnabled && !document.fullscreenElement) {
                showToast('Trình duyệt không hỗ trợ hoặc đã chặn Toàn màn hình.');
                return;
            }
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(() => {
                    showToast('Không thể bật chế độ toàn màn hình.');
                });
            } else {
                document.exitFullscreen().catch(() => {});
            }
        });

        // Mobile Drawer
        els.btnOpenMobilePanel.addEventListener('click', openMobilePanel);
        els.btnCloseMobilePanel.addEventListener('click', () => closeMobilePanel(true));
        els.mobileBackdrop.addEventListener('click', () => closeMobilePanel(true));

        // Main Panel Tabs
        els.panelTabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.panelTab;
                els.panelTabBtns.forEach(b => {
                    const isActive = b === btn;
                    b.className = isActive
                        ? 'panel-tab-btn py-2 rounded-lg bg-white/10 text-white border border-white/15 transition'
                        : 'panel-tab-btn py-2 rounded-lg text-slate-400 hover:text-white transition';
                    b.setAttribute('aria-selected', String(isActive));
                });

                els.panelTabContents.forEach(c => {
                    c.classList.toggle('hidden', c.id !== `tab-${target}`);
                });
            });
        });

        // Editor Sub-tabs
        els.subtabBtnLyrics.addEventListener('click', () => {
            els.subtabLyrics.classList.remove('hidden');
            els.subtabCode.classList.add('hidden');
            els.subtabBtnLyrics.className = 'py-1.5 rounded-md bg-white/10 text-white font-medium transition';
            els.subtabBtnCode.className = 'py-1.5 rounded-md text-slate-400 hover:text-white transition';
            els.subtabBtnLyrics.setAttribute('aria-selected', 'true');
            els.subtabBtnCode.setAttribute('aria-selected', 'false');
        });
        els.subtabBtnCode.addEventListener('click', () => {
            els.subtabCode.classList.remove('hidden');
            els.subtabLyrics.classList.add('hidden');
            els.subtabBtnCode.className = 'py-1.5 rounded-md bg-white/10 text-white font-medium transition';
            els.subtabBtnLyrics.className = 'py-1.5 rounded-md text-slate-400 hover:text-white transition';
            els.subtabBtnCode.setAttribute('aria-selected', 'true');
            els.subtabBtnLyrics.setAttribute('aria-selected', 'false');
        });

        // Song Manager
        els.songSelect.addEventListener('change', (e) => CLS.selectSong(e.target.value, true));
        els.btnNewSong.addEventListener('click', CLS.createNewSong);
        els.btnSaveSong.addEventListener('click', () => CLS.saveCurrentSong(false));
        els.btnDeleteSong.addEventListener('click', () => els.deleteConfirmBox.classList.remove('hidden'));
        els.btnCancelDelete.addEventListener('click', () => els.deleteConfirmBox.classList.add('hidden'));
        els.btnConfirmDelete.addEventListener('click', CLS.deleteCurrentSong);

        // Realtime Header Inputs
        els.inputTitle.addEventListener('input', CLS.updateStageHeader);
        els.inputArtist.addEventListener('input', CLS.updateStageHeader);

        els.toggleCountdown.addEventListener('change', (e) => {
            state.useCountdown = e.target.checked;
        });

        // Smart Lyric-to-Code Convert
        els.btnConvertLyrics.addEventListener('click', () => {
            const generated = CLS.convertLyricsToCode(
                els.inputPlainLyrics.value,
                els.selectLang.value,
                els.inputTitle.value || 'BÀI HÁT',
                els.inputArtist.value || 'CA SĨ'
            );
            els.inputCode.value = generated;
            CLS.saveCurrentSong(true);
            CLS.restart(true);
            showToast('Đã tạo code từ lời bài hát!');
        });

        els.btnApplyCode.addEventListener('click', () => {
            CLS.saveCurrentSong(true);
            CLS.restart(true);
            showToast('Đã cập nhật code!');
        });

        // Theme Picker
        els.themeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const theme = btn.dataset.themeVal;
                els.body.setAttribute('data-theme', theme);
                els.themeBtns.forEach(b => {
                    const isActive = b === btn;
                    b.className = isActive
                        ? 'theme-btn flex flex-col items-center gap-1 p-1.5 rounded-lg border border-fuchsia-400 bg-white/15'
                        : 'theme-btn flex flex-col items-center gap-1 p-1.5 rounded-lg border border-white/10 bg-white/5';
                    b.setAttribute('aria-pressed', String(isActive));
                });
            });
        });

        // Sliders
        els.sliderSpeed.addEventListener('input', (e) => {
            state.typingSpeed = parseInt(e.target.value, 10);
            els.valSpeed.textContent = `${state.typingSpeed} ms/ký tự`;
        });
        els.sliderDelay.addEventListener('input', (e) => {
            state.lineDelay = parseInt(e.target.value, 10);
            els.valDelay.textContent = `${state.lineDelay} ms`;
        });
        els.sliderFontsize.addEventListener('input', (e) => {
            const sz = parseFloat(e.target.value);
            els.valFontsize.textContent = `${sz} px`;
            document.documentElement.style.setProperty('--code-font-size', `${sz}px`);
        });
        els.sliderParticles.addEventListener('input', (e) => {
            state.particleDensity = parseInt(e.target.value, 10);
            els.valParticles.textContent = state.particleDensity === 0 ? 'Tắt' : `${state.particleDensity} hạt`;
            CLS.initParticles();
            CLS.syncParticleLoop();
        });

        // Effect Toggles
        els.toggleHearts.addEventListener('change', (e) => {
            state.effects.hearts = e.target.checked;
            CLS.syncParticleLoop();
        });
        els.toggleSparkles.addEventListener('change', (e) => {
            state.effects.sparkles = e.target.checked;
            CLS.syncParticleLoop();
        });
        els.toggleDepth.addEventListener('change', (e) => {
            state.effects.depthBlur = e.target.checked;
            els.codeStage.classList.toggle('no-depth-blur', !state.effects.depthBlur);
        });
        els.toggleReflection.addEventListener('change', (e) => {
            state.effects.reflection = e.target.checked;
            els.reflectionContainer.style.opacity = state.effects.reflection ? '1' : '0';
            if (!state.effects.reflection) {
                const refInner = els.reflectionLine.firstElementChild || els.reflectionLine;
                refInner.innerHTML = '';
            } else {
                CLS.renderCurrentLine(state.isPlaying);
            }
        });

        // Background Media
        els.inputBgFile.addEventListener('change', (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            if (typeof URL === 'undefined' || !URL.createObjectURL) {
                showToast('Trình duyệt không hỗ trợ tải file cục bộ.');
                return;
            }
            revokeBgObjectUrl();
            const url = URL.createObjectURL(file);
            state.bgObjectUrl = url;
            els.bgFileLabel.textContent = file.name;
            els.btnClearBg.classList.remove('hidden');

            if (file.type.startsWith('video/')) {
                els.bgImage.style.display = 'none';
                els.bgImage.removeAttribute('src');
                els.bgVideo.src = url;
                els.bgVideo.style.display = 'block';
                els.bgVideo.style.filter = `blur(${state.bgBlur}px)`;
                els.bgVideo.play().catch(() => {});
            } else {
                els.bgVideo.pause();
                els.bgVideo.style.display = 'none';
                els.bgVideo.removeAttribute('src');
                els.bgVideo.load();
                els.bgImage.src = url;
                els.bgImage.style.display = 'block';
                els.bgImage.style.filter = `blur(${state.bgBlur}px)`;
            }
            showToast('Đã cập nhật ảnh/video nền!');
        });

        els.btnClearBg.addEventListener('click', clearBackgroundMedia);

        els.bgImage.addEventListener('error', () => {
            if (els.bgImage.getAttribute('src')) {
                showToast('Không thể tải ảnh nền đã chọn.');
                clearBackgroundMedia();
            }
        });
        els.bgVideo.addEventListener('error', () => {
            if (els.bgVideo.getAttribute('src')) {
                showToast('Không thể phát video nền đã chọn.');
                clearBackgroundMedia();
            }
        });

        els.sliderDim.addEventListener('input', (e) => {
            const v = parseInt(e.target.value, 10);
            els.valDim.textContent = `${v}%`;
            els.bgDim.style.opacity = (v / 100).toFixed(2);
        });
        els.sliderBlur.addEventListener('input', (e) => {
            state.bgBlur = parseInt(e.target.value, 10);
            els.valBlur.textContent = `${state.bgBlur}px`;
            els.bgImage.style.filter = `blur(${state.bgBlur}px)`;
            els.bgVideo.style.filter = `blur(${state.bgBlur}px)`;
        });

        // Audio Upload & Scrubber
        els.inputAudioFile.addEventListener('change', (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            if (typeof URL === 'undefined' || !URL.createObjectURL) {
                showToast('Trình duyệt không hỗ trợ tải file nhạc.');
                return;
            }
            revokeAudioObjectUrl();
            const url = URL.createObjectURL(file);
            state.audioObjectUrl = url;
            els.bgAudio.src = url;
            state.hasAudio = true;
            els.audioFileLabel.textContent = file.name;
            els.btnClearAudio.classList.remove('hidden');
            els.audioBar.classList.remove('hidden');
            els.audioBar.classList.add('flex');
            els.audioScrubber.value = '0';
            els.audioTimeCur.textContent = '0:00';
            els.audioTimeDur.textContent = '0:00';
            showToast('Đã thêm nhạc nền — bấm Phát để chạy đồng bộ!');
        });

        els.btnClearAudio.addEventListener('click', clearAudioMedia);

        const syncAudioDuration = () => {
            const dur = els.bgAudio.duration;
            if (isFinite(dur) && dur > 0) {
                els.audioScrubber.max = String(dur);
                els.audioTimeDur.textContent = CLS.formatTime(dur);
            } else {
                els.audioScrubber.max = '100';
                els.audioTimeDur.textContent = '0:00';
            }
        };

        els.bgAudio.addEventListener('loadedmetadata', syncAudioDuration);
        els.bgAudio.addEventListener('durationchange', syncAudioDuration);
        els.bgAudio.addEventListener('timeupdate', () => {
            const cur = els.bgAudio.currentTime;
            if (isFinite(cur) && cur >= 0) {
                els.audioScrubber.value = String(cur);
                els.audioTimeCur.textContent = CLS.formatTime(cur);
            }
        });
        els.bgAudio.addEventListener('error', () => {
            if (els.bgAudio.getAttribute('src')) {
                showToast('Không thể phát tệp nhạc đã chọn.');
                clearAudioMedia();
            }
        });
        els.audioScrubber.addEventListener('input', (e) => {
            const dur = els.bgAudio.duration;
            const targetTime = parseFloat(e.target.value);
            if (state.hasAudio && isFinite(dur) && dur > 0 && isFinite(targetTime)) {
                els.bgAudio.currentTime = Math.min(Math.max(0, targetTime), dur);
            }
        });

        // Keyboard Shortcuts & Drawer Accessibility
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (isMobileDrawerOpen()) {
                    e.preventDefault();
                    closeMobilePanel(true);
                    return;
                }
                if (state.isRecordMode) {
                    e.preventDefault();
                    exitRecordMode();
                    return;
                }
            }

            trapDrawerFocus(e);

            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

            if (e.code === 'Space') {
                e.preventDefault();
                CLS.togglePlay();
            } else if (e.key === 'r' || e.key === 'R') {
                e.preventDefault();
                CLS.restart(true);
            }
        });

        window.addEventListener('resize', CLS.resizeCanvas);

        window.addEventListener('pagehide', () => {
            CLS.clearTypingTimer();
            CLS.clearCountdownTimer();
            CLS.stopParticleLoop();
            revokeBgObjectUrl();
            revokeAudioObjectUrl();
        });
    }

    CLS.initDOM = initDOM;
    CLS.bindEvents = bindEvents;
    CLS.openMobilePanel = openMobilePanel;
    CLS.closeMobilePanel = closeMobilePanel;
    CLS.enterRecordMode = enterRecordMode;
    CLS.exitRecordMode = exitRecordMode;
})(typeof window !== 'undefined' ? window : globalThis);
