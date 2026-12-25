(function (global) {
    'use strict';

    const CLS = global.CodeLyricStudio = global.CodeLyricStudio || {};

    const MOOD_FUNCTIONS = [
        'van_yeu', 'nho_em', 'ky_uc', 'quay_lai', 'cho_doi',
        'xot_xa', 'giu_lai', 'lang_im', 'yeu_thuong', 'tim_lai'
    ];

    function convertLyricsToCode(rawLyrics, lang, title, artist) {
        const lines = String(rawLyrics ?? '')
            .replace(/\r\n?/g, '\n')
            .split('\n')
            .map(l => l.trim())
            .filter(Boolean);

        if (lines.length === 0) {
            return '# Hãy nhập ít nhất 1 câu lời bài hát';
        }

        const slugify = CLS.slugifyVietnamese || (s => String(s || 'ky_uc'));
        const fnSlug = slugify(title).slice(0, 18) || 'ky_uc';
        const cleanLines = lines.map(l => l.replace(/\\/g, '\\\\').replace(/"/g, '\\"'));
        const safeTitle = String(title || 'BÀI HÁT').trim();
        const safeArtist = String(artist || 'CA SĨ').trim();
        const out = [];

        if (lang === 'py') {
            out.push('import time');
            out.push(`# ${safeTitle} - ${safeArtist}`);
            out.push(`def ${fnSlug}():`);
            cleanLines.forEach((line, i) => {
                const fn = MOOD_FUNCTIONS[i % MOOD_FUNCTIONS.length];
                if (i === 0) {
                    out.push(`    try:  # ${line}`);
                    out.push(`        ${fn}("${line}") | 1.0`);
                } else if (i === cleanLines.length - 1) {
                    out.push('    while True:');
                    out.push(`        print("${line}") | 1.4`);
                } else if (i === Math.floor(cleanLines.length / 2)) {
                    out.push('    except Heartbreak:');
                    out.push(`        ${fn}("${line}") | 1.1`);
                } else {
                    out.push(`        ${fn}("${line}")`);
                }
            });
        } else if (lang === 'js' || lang === 'ts') {
            const typeNote = lang === 'ts' ? ': Promise<void>' : '';
            out.push(`// ${safeTitle} - ${safeArtist}`);
            out.push("import { ky_uc } from 'thoi_gian';");
            out.push(`async function ${fnSlug}()${typeNote} {`);
            cleanLines.forEach((line, i) => {
                const fn = MOOD_FUNCTIONS[i % MOOD_FUNCTIONS.length];
                if (i === 0) {
                    out.push('  try {');
                    out.push(`    await ${fn}("${line}"); | 1.0`);
                } else if (i === cleanLines.length - 1) {
                    out.push('  while (true) {');
                    out.push(`    console.log("${line}"); | 1.4`);
                    out.push('  }');
                } else if (i === Math.floor(cleanLines.length / 2)) {
                    out.push('  } catch (noi_nho) {');
                    out.push(`    ${fn}("${line}"); | 1.1`);
                    out.push('  }');
                } else {
                    out.push(`    ${fn}("${line}");`);
                }
            });
            out.push('}');
        } else if (lang === 'cpp') {
            out.push('#include <yeu_thuong>');
            out.push(`// ${safeTitle} - ${safeArtist}`);
            out.push('int main() {');
            cleanLines.forEach((line, i) => {
                const fn = MOOD_FUNCTIONS[i % MOOD_FUNCTIONS.length];
                if (i === cleanLines.length - 1) {
                    out.push('    while (true) {');
                    out.push(`        std::cout << "${line}"; | 1.4`);
                    out.push('    }');
                } else {
                    out.push(`    ${fn}("${line}"); | 1.0`);
                }
            });
            out.push('    return 0;');
            out.push('}');
        } else {
            return convertLyricsToCode(rawLyrics, 'py', safeTitle, safeArtist);
        }

        return out.join('\n');
    }

    CLS.convertLyricsToCode = convertLyricsToCode;
})(typeof window !== 'undefined' ? window : globalThis);
