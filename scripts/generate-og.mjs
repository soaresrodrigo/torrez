// Generates the preview image (Open Graph) used on WhatsApp, Instagram, Facebook and Google.
// Usage: node scripts/generate-og.mjs  →  public/og/torre-z.png (1200×630)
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
	.flatMap((row, l) =>
		row.map((c, i) => `<rect x="${6.5 + i * 13}" y="${8 + l * 13}" width="9" height="9" rx="2" fill="${color[c]}"/>`),
	)
	.join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
	<defs>
		<linearGradient id="fundo" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#f0fdfa"/>
			<stop offset="1" stop-color="#ccfbf1"/>
		</linearGradient>
	</defs>
	<rect width="1200" height="630" fill="url(#fundo)"/>
	<rect x="0" y="590" width="1200" height="40" fill="#0f766e"/>
	<g transform="translate(110 125) scale(4.2)">
		<rect x="0" y="0" width="48" height="92" rx="6" fill="#0f766e"/>
		${building}
		<rect x="17" y="75" width="14" height="17" rx="2" fill="#ccfbf1"/>
	</g>
	<g font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif">
		<text x="400" y="250" font-size="104" font-weight="700" fill="#0f172a">Torre Z</text>
		<text x="404" y="330" font-size="40" fill="#0f766e" font-weight="700">Prestadores de serviço</text>
		<text x="404" y="382" font-size="40" fill="#0f766e" font-weight="700">e calculadora de reforma</text>
		<text x="404" y="450" font-size="30" fill="#334155">Salvador e Lauro de Freitas · grátis, sem cadastro</text>
		<text x="404" y="520" font-size="30" fill="#0f172a" font-weight="700">torrez.com.br</text>
	</g>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile('public/og/torre-z.png');
console.log('public/og/torre-z.png');
