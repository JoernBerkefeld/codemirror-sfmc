import { EditorView } from '@codemirror/view';

/**
 * Default dark-leaning token colors; override with CSS on the editor root if needed.
 */
export const sfmcEditorTheme = EditorView.theme(
    {
        '.sfmc-amp-block': {
            color: '#569cd6',
        },
        '.sfmc-amp-inline': {
            color: '#ce9178',
        },
        '.sfmc-ssjs-block': {
            color: '#c586c0',
        },
        '.sfmc-ampscript-script': {
            color: '#4ec9b0',
        },
        '.sfmc-html-bracket': {
            color: '#808080',
        },
    },
    { dark: true },
);
