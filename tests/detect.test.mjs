import { test } from 'node:test';
import assert from 'node:assert';
import { detectTemplateLanguage, templateKindToLanguageId } from '../dist/detect.js';

test('detects ampscript from block delimiter', () => {
    assert.strictEqual(detectTemplateLanguage('<p>%%[ SET @x = 1 ]%%</p>'), 'ampscript');
});

test('detects ampscript from inline delimiter', () => {
    assert.strictEqual(detectTemplateLanguage('%%=Lowercase("A")=%%'), 'ampscript');
});

test('detects ssjs from runat server', () => {
    assert.strictEqual(
        detectTemplateLanguage(
            '<script runat="server">Platform.Variable.SetValue("a",1);</script>'
        ),
        'ssjs'
    );
});

test('ampscript wins over ssjs when both present', () => {
    const html = '%%[ SET @x = 1 ]%%<script runat="server">var x = 1;</script>';
    assert.strictEqual(detectTemplateLanguage(html), 'ampscript');
});

test('plain html returns none', () => {
    assert.strictEqual(detectTemplateLanguage('<html><body></body></html>'), 'none');
});

test('templateKindToLanguageId maps none to null', () => {
    assert.strictEqual(templateKindToLanguageId('none'), null);
});
