import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { CATEGORY_IDS } from '../src/data/categories.ts';
import { CHECKLIST, CHECKLIST_TIPS, CHECKLIST_WARNING } from '../src/data/checklist-vistoria.ts';
import { visibleProviders } from '../src/data/providers.ts';
import { buildChecklistPdf, wrap } from '../src/lib/checklist/pdf.ts';

const input = {
	title: 'Checklist de vistoria de apartamento',
	warning: CHECKLIST_WARNING,
	tips: CHECKLIST_TIPS,
	themes: CHECKLIST,
	guideUrl: 'https://example.com/guia-prestadores/',
	pageUrl: 'https://example.com/checklist-vistoria-apartamento/',
};

describe('inspection checklist content', () => {
	it('every theme points to an existing category that has cards', () => {
		const withCards = new Set(visibleProviders(false).flatMap((p) => p.categories));
		for (const t of CHECKLIST) {
			assert.ok(CATEGORY_IDS.includes(t.category), `${t.id}: ${t.category}`);
			assert.ok(withCards.has(t.category), `${t.id}: no card in ${t.category}`);
			assert.ok(t.items.length > 0, t.id);
		}
	});

	it('the page has no form and no input field', () => {
		const page = readFileSync(new URL('../src/pages/checklist-vistoria-apartamento.astro', import.meta.url), 'utf8');
		assert.doesNotMatch(page, /<(form|input|textarea|select)\b/i);
	});
});

describe('inspection checklist PDF', () => {
	const pdf = Buffer.from(buildChecklistPdf(input)).toString('latin1');

	it('is a PDF with a consistent cross-reference table', () => {
		assert.ok(pdf.startsWith('%PDF-1.4') && pdf.endsWith('%%EOF\n'));
		const xref = Number(/startxref\n(\d+)/.exec(pdf)![1]);
		assert.ok(pdf.slice(xref).startsWith('xref'));
		const offsets = [...pdf.slice(xref).matchAll(/^(\d{10}) 00000 n /gm)].map((m) => Number(m[1]));
		assert.ok(offsets.length > 0);
		offsets.forEach((o, i) => assert.ok(pdf.slice(o).startsWith(`${i + 1} 0 obj`), `object ${i + 1}`));
	});

	it('has every item and links to the guide', () => {
		const items = CHECKLIST.reduce((n, t) => n + t.items.length, 0);
		assert.equal(pdf.match(/ 9 9 re S/g)?.length, items);
		for (const t of CHECKLIST) assert.ok(pdf.includes(`/URI (${input.guideUrl}?cat=${t.category})`), t.id);
	});

	it('wraps long text without losing words', () => {
		const text = 'uma frase comprida '.repeat(20).trim();
		const lines = wrap(text, 10, 200);
		assert.ok(lines.length > 1);
		assert.equal(lines.join(' '), text);
	});
});
