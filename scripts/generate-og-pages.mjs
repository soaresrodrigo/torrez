// Open Graph preview images for the main pages, in the same design as the site-wide preview.
// Usage: node scripts/generate-og-pages.mjs  →  one JPG per page in public/og/ (1200×630)
// The text on the images is in Portuguese (it is what people see when the link is shared).
import sharp from 'sharp';

const windows = [
	['a', 'a', 'a'],
	['t', 't', 'a'],
	['t', 'a', 't'],
	['a', 't', 't'],
	['a', 'a', 'a'],
];
const color = { a: '#fbbf24', t: '#358b85' };
const building = windows
	.flatMap((row, l) => row.map((c, i) => `<rect x="${6.5 + i * 13}" y="${8 + l * 13}" width="9" height="9" rx="2" fill="${color[c]}"/>`))
	.join('');

const pages = [
	{
		file: 'public/og/guia.jpg',
		title: 'Guia de prestadores',
		rows: ['Pintor, eletricista, pedreiro,', 'gesseiro, encanador e mais'],
		footer: 'Salvador e Lauro de Freitas · contato direto no WhatsApp',
	},
	{
		file: 'public/og/calculadora.jpg',
		title: 'Calculadora de reforma',
		size: 54,
		rows: ['Quanto material comprar e', 'quanto custa a mão de obra'],
		footer: 'Grátis, sem cadastro · resultado em link para compartilhar',
	},
	{
		file: 'public/og/checklist-vistoria.jpg',
		title: 'Checklist de vistoria',
		size: 54,
		rows: ['O que conferir antes de', 'receber as chaves'],
		footer: 'Entrega de apartamento · PDF grátis para baixar',
	},
];

for (const p of pages) {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
	<defs><linearGradient id="f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0fdfa"/><stop offset="1" stop-color="#ccfbf1"/></linearGradient></defs>
	<rect width="1200" height="630" fill="url(#f)"/>
	<rect x="0" y="590" width="1200" height="40" fill="#0f766e"/>
	<g transform="translate(110 125) scale(4.2)">
		<rect x="0" y="0" width="48" height="92" rx="6" fill="#0f766e"/>
		${building}
		<rect x="17" y="75" width="14" height="17" rx="2" fill="#ccfbf1"/>
	</g>
	<g font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif">
		<text x="400" y="200" font-size="34" font-weight="700" fill="#0f766e">Torre Z</text>
		<text x="400" y="285" font-size="${p.size ?? 64}" font-weight="700" fill="#0f172a">${p.title}</text>
		<text x="404" y="360" font-size="38" fill="#0f766e" font-weight="700">${p.rows[0]}</text>
		<text x="404" y="410" font-size="38" fill="#0f766e" font-weight="700">${p.rows[1]}</text>
		<text x="404" y="475" font-size="26" fill="#334155">${p.footer}</text>
		<text x="404" y="540" font-size="30" fill="#0f172a" font-weight="700">torrez.com.br</text>
	</g>
</svg>`;
	await sharp(Buffer.from(svg)).jpeg({ quality: 86, mozjpeg: true }).toFile(p.file);
	console.log(p.file);
}
