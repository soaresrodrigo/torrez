// Minimal PDF writer for the checklist (A4, standard Helvetica, clickable links), so the file is built
// from the same data as the page, with no extra dependency. Pure: tested with node --test.
import type { ChecklistTheme } from '../../data/checklist-vistoria.ts';

export interface ChecklistPdfInput {
	title: string;
	warning: string;
	tips: string[];
	themes: ChecklistTheme[];
	/** Full address of the guide (https://.../guia-prestadores/). */
	guideUrl: string;
	/** Full address of the checklist page. */
	pageUrl: string;
}

const PAGE_W = 595;
const PAGE_H = 842;
const MARGIN = 48;
const BOTTOM = 66;
const TEAL = '0.06 0.46 0.43';
const DARK = '0.06 0.09 0.16';
const GRAY = '0.39 0.45 0.55';

/** Approximate Helvetica width in em: slightly generous, so lines never run past the margin. */
function textWidth(text: string, size: number, bold = false): number {
	let em = 0;
	for (const c of text) {
		if (/[iIjl.,:;'!|]/.test(c)) em += 0.29;
		else if (/[ frt()\-/]/.test(c)) em += 0.34;
		else if (/[mwMW]/.test(c)) em += 0.85;
		else if (/\p{Lu}/u.test(c)) em += 0.7;
		else em += 0.565;
	}
	return em * size * (bold ? 1.06 : 1);
}

export function wrap(text: string, size: number, width: number, bold = false): string[] {
	const lines: string[] = [];
	let line = '';
	for (const word of text.split(' ')) {
		const next = line ? `${line} ${word}` : word;
		if (line && textWidth(next, size, bold) > width) {
			lines.push(line);
			line = word;
		} else line = next;
	}
	if (line) lines.push(line);
	return lines;
}

const escape = (text: string) => text.replace(/[\\()]/g, '\\$&');

export function buildChecklistPdf(input: ChecklistPdfInput): Uint8Array<ArrayBuffer> {
	const pages: { ops: string[]; links: { rect: number[]; url: string }[] }[] = [];
	let y = 0;
	const page = () => pages[pages.length - 1];
	function newPage() {
		pages.push({ ops: [], links: [] });
		y = PAGE_H - MARGIN;
	}
	function write(text: string, x: number, atY: number, size: number, color = DARK, bold = false) {
		page().ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${color} rg ${x} ${atY.toFixed(1)} Td (${escape(text)}) Tj ET`);
	}
	function link(text: string, x: number, atY: number, size: number, url: string) {
		write(text, x, atY, size, TEAL);
		page().links.push({ rect: [x, atY - 3, x + textWidth(text, size), atY + size], url });
	}
	const ensure = (height: number) => {
		if (y - height < BOTTOM) newPage();
	};
	function paragraph(text: string, size: number, color = DARK, bold = false, x = MARGIN) {
		for (const line of wrap(text, size, PAGE_W - MARGIN - x, bold)) {
			ensure(size * 1.4);
			y -= size * 1.4;
			write(line, x, y, size, color, bold);
		}
	}

	newPage();
	paragraph(input.title, 18, DARK, true);
	y -= 4;
	paragraph(input.warning, 10.5, GRAY);
	y -= 6;
	for (const tip of input.tips) paragraph(tip, 10.5);

	for (const theme of input.themes) {
		y -= 12;
		// Keeps the theme title with its link and first item.
		ensure(70);
		paragraph(theme.title, 13, TEAL, true);
		y -= 13;
		link(`${theme.linkLabel}: ${input.guideUrl}?cat=${theme.category}`, MARGIN, y, 9, `${input.guideUrl}?cat=${theme.category}`);
		y -= 3;
		for (const item of theme.items) {
			const lines = wrap(item, 10.5, PAGE_W - 2 * MARGIN - 20);
			ensure(lines.length * 14.7 + 4);
			y -= 4;
			page().ops.push(`0.8 w ${GRAY} RG ${MARGIN + 1} ${(y - 12.5).toFixed(1)} 9 9 re S`);
			for (const line of lines) {
				y -= 14.7;
				write(line, MARGIN + 20, y + 3, 10.5);
			}
		}
	}

	pages.forEach((p, i) => {
		p.ops.push(`BT /F1 8.5 Tf ${GRAY} rg ${MARGIN} 34 Td (${escape(`${input.pageUrl}   |   página ${i + 1} de ${pages.length}`)}) Tj ET`);
		p.links.push({ rect: [MARGIN, 31, MARGIN + textWidth(input.pageUrl, 8.5), 43], url: input.pageUrl });
	});

	// Objects: 1 catalog, 2 page tree, 3 and 4 fonts, then per page: page, content and its link annotations.
	const objects: string[] = ['<< /Type /Catalog /Pages 2 0 R /Lang (pt-BR) >>', ''];
	const font = (name: string) => `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`;
	objects.push(font('Helvetica'), font('Helvetica-Bold'));
	const add = (body: string) => objects.push(body);
	const kids: string[] = [];
	for (const p of pages) {
		const annots = p.links.map(
			(l) => `${add(`<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect [${l.rect.map((n) => n.toFixed(1)).join(' ')}] /A << /S /URI /URI (${escape(l.url)}) >> >>`)} 0 R`,
		);
		const stream = p.ops.join('\n');
		const content = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
		const id = add(
			`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${content} 0 R /Annots [${annots.join(' ')}] >>`,
		);
		kids.push(`${id} 0 R`);
	}
	objects[1] = `<< /Type /Pages /Count ${kids.length} /Kids [${kids.join(' ')}] >>`;
	const info = add(`<< /Title (${escape(input.title)}) >>`);

	// Every character is Latin-1, so string length = byte length (needed for the xref offsets).
	let pdf = '%PDF-1.4\n';
	const offsets = objects.map((body, i) => {
		const offset = pdf.length;
		pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
		return offset;
	});
	const xref = pdf.length;
	pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
	pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;

	return Uint8Array.from(pdf, (c) => {
		const code = c.charCodeAt(0);
		if (code > 255) throw new Error(`checklist PDF: character outside Latin-1: ${c}`);
		return code;
	});
}
