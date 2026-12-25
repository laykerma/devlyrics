(function (global) {
    'use strict';

    const CLS = global.CodeLyricStudio = global.CodeLyricStudio || {};
    const MAX_CACHE_SIZE = 500;
    const highlightCache = new Map();

    const KEYWORDS = new Set([
        'import', 'from', 'as', 'def', 'class', 'try', 'except', 'finally', 'catch',
        'if', 'elif', 'else', 'while', 'for', 'in', 'return', 'yield', 'async', 'await',
        'function', 'const', 'let', 'var', 'true', 'false', 'True', 'False', 'None',
        'null', 'undefined', 'and', 'or', 'not', 'int', 'auto', 'void', 'std', 'cout',
        'include', 'Promise', 'Heartbreak'
    ]);

    function escapeHTML(str) {
        if (CLS.escapeHTML) return CLS.escapeHTML(str);
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function highlightCode(code) {
        const input = String(code ?? '');
        if (input.length === 0) return '';

        const cached = highlightCache.get(input);
        if (cached !== undefined) return cached;

        let html = '';
        let i = 0;
        const len = input.length;

        while (i < len) {
            const ch = input[i];

            // #include directive
            if (ch === '#' && input.startsWith('#include', i)) {
                html += '<span class="tok-kw">#include</span>';
                i += 8;
                continue;
            }

            // Comments: # (Python) or // (JS/C++)
            if (ch === '#') {
                html += `<span class="tok-cmt">${escapeHTML(input.slice(i))}</span>`;
                break;
            }
            if (ch === '/' && input[i + 1] === '/') {
                html += `<span class="tok-cmt">${escapeHTML(input.slice(i))}</span>`;
                break;
            }

            // Strings ("..." or '...')
            if (ch === '"' || ch === "'") {
                const quote = ch;
                let j = i + 1;
                while (j < len) {
                    if (input[j] === '\\' && j + 1 < len) {
                        j += 2;
                        continue;
                    }
                    if (input[j] === quote) {
                        j++;
                        break;
                    }
                    j++;
                }
                html += `<span class="tok-str">${escapeHTML(input.slice(i, j))}</span>`;
                i = j;
                continue;
            }

            // Identifiers / Keywords / Functions
            if (/[a-zA-Z_\u00C0-\u1EF9]/.test(ch)) {
                let j = i + 1;
                while (j < len && /[a-zA-Z0-9_\u00C0-\u1EF9]/.test(input[j])) j++;
                const word = input.slice(i, j);
                let k = j;
                while (k < len && input[k] === ' ') k++;
                const isFuncCall = input[k] === '(';

                if (KEYWORDS.has(word)) {
                    html += `<span class="tok-kw">${escapeHTML(word)}</span>`;
                } else if (isFuncCall) {
                    html += `<span class="tok-fn">${escapeHTML(word)}</span>`;
                } else {
                    html += `<span class="tok-plain">${escapeHTML(word)}</span>`;
                }
                i = j;
                continue;
            }

            // Numbers
            if (/[0-9]/.test(ch)) {
                let j = i + 1;
                while (j < len && /[0-9.]/.test(input[j])) j++;
                html += `<span class="tok-num">${escapeHTML(input.slice(i, j))}</span>`;
                i = j;
                continue;
            }

            // Operators & Brackets
            if (/[()\[\]{}:.,=+\-*/<>!;]/.test(ch)) {
                html += `<span class="tok-op">${escapeHTML(ch)}</span>`;
                i++;
                continue;
            }

            html += escapeHTML(ch);
            i++;
        }

        if (highlightCache.size >= MAX_CACHE_SIZE) {
            const firstKey = highlightCache.keys().next().value;
            highlightCache.delete(firstKey);
        }
        highlightCache.set(input, html);
        return html;
    }

    function clearHighlightCache() {
        highlightCache.clear();
    }

    CLS.highlightCode = highlightCode;
    CLS.clearHighlightCache = clearHighlightCache;
})(typeof window !== 'undefined' ? window : globalThis);
