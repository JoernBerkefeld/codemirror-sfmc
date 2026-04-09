import { RangeSetBuilder } from '@codemirror/state';
import {
    Decoration,
    type DecorationSet,
    EditorView,
    ViewPlugin,
    type ViewUpdate,
} from '@codemirror/view';

type ClassName =
    | 'sfmc-amp-block'
    | 'sfmc-amp-inline'
    | 'sfmc-ssjs-block'
    | 'sfmc-ampscript-script'
    | 'sfmc-html-bracket';

interface Span {
    from: number;
    to: number;
    className: ClassName;
}

function collectSpans(text: string): Span[] {
    const spans: Span[] = [];

    const add = (from: number, to: number, className: ClassName) => {
        if (to > from) {
            spans.push({ from, to, className });
        }
    };

    let m: RegExpExecArray | null;
    const ampBlockClosed = /%%\[[\s\S]*?\]%%/g;
    while ((m = ampBlockClosed.exec(text)) !== null) {
        add(m.index, m.index + m[0].length, 'sfmc-amp-block');
    }

    const ampInlineClosed = /%%=[\s\S]*?=%%/g;
    while ((m = ampInlineClosed.exec(text)) !== null) {
        add(m.index, m.index + m[0].length, 'sfmc-amp-inline');
    }

    const ssjsScript = /<script\s[^>]*runat\s*=\s*["']server["'][^>]*>[\s\S]*?<\/script>/gi;
    let sm: RegExpExecArray | null;
    while ((sm = ssjsScript.exec(text)) !== null) {
        add(sm.index, sm.index + sm[0].length, 'sfmc-ssjs-block');
    }

    const ampScript = /<script\s[^>]*language\s*=\s*["']ampscript["'][^>]*>[\s\S]*?<\/script>/gi;
    while ((sm = ampScript.exec(text)) !== null) {
        add(sm.index, sm.index + sm[0].length, 'sfmc-ampscript-script');
    }

    // Light HTML tag emphasis (angle brackets only — fast pass)
    const tag = /<\/?[a-zA-Z][a-zA-Z0-9:._-]*(?:\s[^<>]*)?\/?>/g;
    let tm: RegExpExecArray | null;
    while ((tm = tag.exec(text)) !== null) {
        add(tm.index, tm.index + tm[0].length, 'sfmc-html-bracket');
    }

    spans.sort((a, b) => a.from - b.from || b.to - a.to);
    return mergeOverlapping(spans);
}

/**
 * Drop overlaps by keeping the first span (already sorted).
 * @param spans
 */
function mergeOverlapping(spans: Span[]): Span[] {
    const out: Span[] = [];
    let lastEnd = -1;
    for (const s of spans) {
        if (s.from >= lastEnd) {
            out.push(s);
            lastEnd = s.to;
        }
    }
    return out;
}

function buildDecorationSet(text: string): DecorationSet {
    const b = new RangeSetBuilder<Decoration>();
    for (const s of collectSpans(text)) {
        b.add(s.from, s.to, Decoration.mark({ class: s.className }));
    }
    return b.finish();
}

/** ViewPlugin that paints AMPscript / SSJS / light HTML tag highlights. */
export const sfmcTemplateHighlightPlugin = ViewPlugin.fromClass(
    class {
        decorations: DecorationSet;

        constructor(view: EditorView) {
            this.decorations = buildDecorationSet(view.state.doc.toString());
        }

        update(update: ViewUpdate) {
            if (update.docChanged) {
                this.decorations = buildDecorationSet(update.state.doc.toString());
            }
        }
    },
    {
        decorations: (v) => v.decorations,
    }
);
