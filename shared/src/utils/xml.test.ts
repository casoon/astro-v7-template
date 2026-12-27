import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { escapeXml } from './xml.js';

describe('escapeXml', () => {
  it('escapes all XML special characters', () => {
    assert.equal(escapeXml(`Q&A <"it's">`), 'Q&amp;A &lt;&quot;it&apos;s&quot;&gt;');
  });
});
