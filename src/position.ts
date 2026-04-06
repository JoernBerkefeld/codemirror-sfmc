import type { Position } from 'vscode-languageserver-types';

/** Character offset in `text` → LSP position (UTF-16 code units, same as VS Code). */
export function offsetToPosition(text: string, offset: number): Position {
    const clamped = Math.max(0, Math.min(offset, text.length));
    const before = text.slice(0, clamped);
    const lines = before.split('\n');
    return {
        line: lines.length - 1,
        character: lines[lines.length - 1].length,
    };
}
