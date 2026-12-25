(function (global) {
    'use strict';

    const CLS = global.CodeLyricStudio = global.CodeLyricStudio || {};

    function bootstrap() {
        CLS.initDOM();
        CLS.loadSongsFromStorage();
        CLS.bindEvents();
        CLS.initParticleSystem();
        if (CLS.state.songs.length > 0) {
            CLS.selectSong(CLS.state.songs[0].id, true);
        } else {
            CLS.selectSong(null, false);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap);
    } else {
        bootstrap();
    }
})(typeof window !== 'undefined' ? window : globalThis);
