/**
 * Detect SFMC template language from raw text (same rules as vscode-sfmc-language client).
 * No CodeMirror imports — safe to bundle without @codemirror/*.
 */

export type TemplateMarkerKind = 'ampscript' | 'ssjs' | 'none';

const AMPSCRIPT_MARKERS: (string | RegExp)[] = [
    '%%[',
    '%%=',
    /<script\s[^>]*language\s*=\s*["']ampscript["']/i,
];

/** Matches any <script runat="server"> tag, regardless of language attribute. */
const SSJS_MARKER = /<script\s[^>]*runat\s*=\s*["']server["']/i;

function matchesAny(text: string, markers: (string | RegExp)[]): boolean {
    return markers.some((marker) =>
        typeof marker === 'string' ? text.includes(marker) : marker.test(text)
    );
}

/**
 * Whether the template contains AMPscript or SSJS markers (VS Code switches HTML document language the same way).
 * @param text
 */
export function detectTemplateLanguage(text: string): TemplateMarkerKind {
    if (matchesAny(text, AMPSCRIPT_MARKERS)) {
        return 'ampscript';
    }
    if (SSJS_MARKER.test(text)) {
        return 'ssjs';
    }
    return 'none';
}

/**
 * Map detection to `sfmc-language-lsp` document language ids.
 * Returns `null` when there is no AMPscript/SSJS context (plain HTML).
 * @param kind
 */
export function templateKindToLanguageId(kind: TemplateMarkerKind): 'ampscript' | 'ssjs' | null {
    if (kind === 'none') {
        return null;
    }
    return kind;
}
