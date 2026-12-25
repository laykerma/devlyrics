(function (global) {
    'use strict';

    const CLS = global.CodeLyricStudio = global.CodeLyricStudio || {};

    function normalizeSong(raw, fallbackIndex = 0) {
        if (!raw || typeof raw !== 'object') return null;
        const lang = CLS.VALID_LANGS.has(raw.lang) ? raw.lang : 'py';
        const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title : 'BÀI HÁT MỚI';
        const artist = typeof raw.artist === 'string' && raw.artist.trim() ? raw.artist : 'TÁC GIẢ';
        const filename = typeof raw.filename === 'string' && raw.filename.trim()
            ? raw.filename
            : `${CLS.slugifyVietnamese(title)}.${lang}`;
        const id = typeof raw.id === 'string' && raw.id.trim()
            ? raw.id
            : `song-migrated-${Date.now()}-${fallbackIndex}`;

        return {
            id,
            title,
            artist,
            filename,
            lang,
            lyrics: typeof raw.lyrics === 'string' ? raw.lyrics : '',
            code: typeof raw.code === 'string' ? raw.code : ''
        };
    }

    function loadSongsFromStorage() {
        const { state, STORAGE_KEY, LEGACY_STORAGE_KEY, LEGACY_DEMO_IDS, DEMO_SONGS, showToast } = CLS;
        let hasSavedRaw = false;

        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                hasSavedRaw = true;
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) {
                    const validSongs = parsed
                        .map((item, idx) => normalizeSong(item, idx))
                        .filter(Boolean);
                    state.songs = validSongs;
                    return;
                }
                showToast('Dữ liệu bài hát đã lưu không hợp lệ, đang dùng danh sách trống.', 3000);
            } else if (LEGACY_STORAGE_KEY) {
                const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
                if (legacyRaw) {
                    const legacyParsed = JSON.parse(legacyRaw);
                    if (Array.isArray(legacyParsed)) {
                        const customSongs = legacyParsed
                            .map((item, idx) => normalizeSong(item, idx))
                            .filter(song => song && (!LEGACY_DEMO_IDS || !LEGACY_DEMO_IDS.has(song.id)));
                        state.songs = customSongs;
                        saveSongsToStorage(true);
                        return;
                    }
                }
            }
        } catch (e) {
            console.warn('Could not read localStorage:', e);
            if (hasSavedRaw) {
                showToast('Không thể đọc dữ liệu đã lưu (JSON lỗi). Giữ nguyên dữ liệu gốc.', 3200);
            }
        }

        state.songs = JSON.parse(JSON.stringify(DEMO_SONGS));
    }

    function saveSongsToStorage(silent = false) {
        const { state, STORAGE_KEY, showToast } = CLS;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.songs));
            return true;
        } catch (e) {
            console.warn('Could not save localStorage:', e);
            if (!silent) {
                showToast('Không thể lưu vào trình duyệt (hết dung lượng hoặc bị chặn).', 3200);
            }
            return false;
        }
    }

    function renderSongDropdown() {
        const { els, state } = CLS;
        els.songSelect.innerHTML = '';
        if (state.songs.length === 0) {
            const emptyOpt = document.createElement('option');
            emptyOpt.value = '';
            emptyOpt.textContent = 'Chưa có bài hát nào — bấm Tạo mới';
            emptyOpt.selected = true;
            els.songSelect.appendChild(emptyOpt);
            els.songCountBadge.textContent = '0 bài';
            return;
        }
        state.songs.forEach(song => {
            const opt = document.createElement('option');
            opt.value = song.id;
            opt.textContent = `${song.title || 'Chưa đặt tên'} — ${song.artist || 'Không rõ'}`;
            if (song.id === state.activeSongId) opt.selected = true;
            els.songSelect.appendChild(opt);
        });
        els.songCountBadge.textContent = `${state.songs.length} bài`;
    }

    function updateStageHeader() {
        const { els } = CLS;
        const rawTitle = els.inputTitle.value.trim();
        const title = (rawTitle || 'TÊN BÀI HÁT').toUpperCase();
        const artist = (els.inputArtist.value || 'CA SĨ').trim().toUpperCase();

        els.headerTitle.textContent = rawTitle ? `✦ ${title} ✦` : title;
        els.headerSubtitle.textContent = artist;
    }

    function selectSong(songId, autoPlay = true) {
        const { els, state, restart } = CLS;
        if (state.songs.length === 0) {
            state.activeSongId = null;
            els.inputTitle.value = '';
            els.inputArtist.value = '';
            els.selectLang.value = 'py';
            els.inputPlainLyrics.value = '';
            els.inputCode.value = '';
            els.deleteConfirmBox.classList.add('hidden');
            renderSongDropdown();
            updateStageHeader();
            restart(false);
            return;
        }

        const song = state.songs.find(s => s.id === songId) || state.songs[0];
        if (!song) return;

        state.activeSongId = song.id;
        els.inputTitle.value = song.title;
        els.inputArtist.value = song.artist;
        els.selectLang.value = CLS.VALID_LANGS.has(song.lang) ? song.lang : 'py';
        els.inputPlainLyrics.value = song.lyrics || '';
        els.inputCode.value = song.code || '';

        els.deleteConfirmBox.classList.add('hidden');
        renderSongDropdown();
        updateStageHeader();
        restart(autoPlay);
    }

    function saveCurrentSong(silent = false) {
        const { els, state, showToast } = CLS;
        const idx = state.songs.findIndex(s => s.id === state.activeSongId);
        const lang = CLS.VALID_LANGS.has(els.selectLang.value) ? els.selectLang.value : 'py';
        const title = els.inputTitle.value.trim() || 'BÀI HÁT MỚI';
        const updated = {
            id: state.activeSongId || 'song-' + Date.now(),
            title,
            artist: els.inputArtist.value.trim() || 'TÁC GIẢ',
            filename: `${CLS.slugifyVietnamese(title)}.${lang}`,
            lang,
            lyrics: els.inputPlainLyrics.value,
            code: els.inputCode.value
        };

        if (idx >= 0) {
            state.songs[idx] = updated;
        } else {
            state.songs.push(updated);
            state.activeSongId = updated.id;
        }

        const saved = saveSongsToStorage(silent);
        renderSongDropdown();
        if (!silent && saved) showToast('Đã lưu bài hát vào trình duyệt!');
    }

    function createNewSong() {
        const { state, showToast } = CLS;
        const newId = 'song-' + Date.now();
        const newSong = {
            id: newId,
            title: 'BÀI HÁT MỚI',
            artist: 'TÊN CA SĨ',
            filename: 'bai_hat_moi.py',
            lang: 'py',
            lyrics: 'Nhập lời bài hát của bạn vào đây\nMỗi câu một dòng để tự tạo code aesthetic',
            code: '# Bài hát mới\ndef giai_dieu():\n    print("Nhập lời bài hát của bạn vào đây") | 1.0\n    van_yeu("mãi không quên")'
        };
        state.songs.unshift(newSong);
        saveSongsToStorage();
        selectSong(newId, true);
        showToast('Đã tạo bài hát mới.');
    }

    function deleteCurrentSong() {
        const { els, state, showToast } = CLS;
        if (state.songs.length === 0 || !state.activeSongId) {
            els.deleteConfirmBox.classList.add('hidden');
            return;
        }
        state.songs = state.songs.filter(s => s.id !== state.activeSongId);
        saveSongsToStorage();
        if (state.songs.length > 0) {
            selectSong(state.songs[0].id, true);
        } else {
            selectSong(null, false);
        }
        showToast('Đã xóa bài hát.');
    }

    CLS.normalizeSong = normalizeSong;
    CLS.loadSongsFromStorage = loadSongsFromStorage;
    CLS.saveSongsToStorage = saveSongsToStorage;
    CLS.updateStageHeader = updateStageHeader;
    CLS.selectSong = selectSong;
    CLS.saveCurrentSong = saveCurrentSong;
    CLS.createNewSong = createNewSong;
    CLS.deleteCurrentSong = deleteCurrentSong;
})(typeof window !== 'undefined' ? window : globalThis);
