import {
    autocompletion,
    snippetCompletion,
    type Completion,
    type CompletionContext,
} from '@codemirror/autocomplete';
import { CompletionItem, InsertTextFormat } from 'vscode-languageserver-types';
import {
    sfmcLanguageService,
    type SfmcLanguageService,
    type DocumentContext,
} from 'sfmc-language-lsp';
import { offsetToPosition } from './position.js';
import { templateKindToLanguageId, detectTemplateLanguage } from './detect.js';

function lspItemToCompletion(item: CompletionItem): Completion {
    const base: Completion = {
        label: item.label,
        type: mapKind(item.kind),
        detail: item.detail,
    };
    const text = item.insertText ?? item.label;
    if (item.insertTextFormat === InsertTextFormat.Snippet) {
        return snippetCompletion(text, { label: item.label, detail: item.detail, type: base.type });
    }
    return { ...base, apply: text };
}

function mapKind(kind: CompletionItem['kind']): string | undefined {
    if (kind === undefined) return undefined;
    const k = kind as number;
    if (k === 3) return 'function';
    if (k === 6) return 'variable';
    if (k === 14) return 'keyword';
    return undefined;
}

export interface SfmcAutocompleteOptions {
    /** Defaults to the shared `sfmcLanguageService` singleton. */
    service?: SfmcLanguageService;
    activateOnTyping?: boolean;
}

/**
 * CodeMirror autocompletion source wired to `SfmcLanguageService`.
 * Only returns items when the template is detected as AMPscript or SSJS (same markers as VS Code).
 * @param options
 */
export function sfmcAutocomplete(options: SfmcAutocompleteOptions = {}) {
    const service = options.service ?? sfmcLanguageService;

    return autocompletion({
        activateOnTyping: options.activateOnTyping ?? true,
        override: [
            (context: CompletionContext) => {
                const text = context.state.doc.toString();
                const langId = templateKindToLanguageId(detectTemplateLanguage(text));
                if (!langId) {
                    return null;
                }
                const pos = offsetToPosition(text, context.pos);
                const doc: DocumentContext = {
                    text,
                    languageId: langId,
                    uri: 'template://embedded',
                };
                const items = service.getCompletions(doc, pos);
                if (!items.length) {
                    return null;
                }
                const word = context.matchBefore(/[\w@][\w.]*/);
                const from = word ? word.from : context.pos;
                return {
                    from,
                    options: items.map(lspItemToCompletion),
                };
            },
        ],
    });
}

export function resolveSfmcCompletion(
    service: SfmcLanguageService,
    item: CompletionItem
): CompletionItem {
    return service.resolveCompletion(item);
}
