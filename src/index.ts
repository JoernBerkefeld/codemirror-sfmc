/**
 * CodeMirror 6 extensions for SFMC HTML templates (AMPscript / SSJS).
 */

import type { Extension } from '@codemirror/state';
import { sfmcTemplateHighlightPlugin } from './highlight.js';
import { sfmcEditorTheme } from './theme.js';
import { sfmcAutocomplete, type SfmcAutocompleteOptions } from './autocomplete.js';

export * from './detect.js';
export { sfmcTemplateHighlightPlugin } from './highlight.js';
export { sfmcEditorTheme } from './theme.js';
export {
    sfmcAutocomplete,
    resolveSfmcCompletion,
    type SfmcAutocompleteOptions,
} from './autocomplete.js';
export { offsetToPosition } from './position.js';

/**
 * Default bundle: highlight + theme + autocompletion.
 * @param options
 */
export function sfmcTemplateExtensions(options?: SfmcAutocompleteOptions): Extension[] {
    return [sfmcTemplateHighlightPlugin, sfmcEditorTheme, sfmcAutocomplete(options)];
}
