import type { APIRoute } from 'astro';
import { prestadoresVisiveis } from '../data/prestadores.ts';
import { serviceCityPages } from '../data/service-city.ts';

// Sitemap gerado no build, sem dependência extra. Pega as páginas de src/pages
// (ignora as que começam com _ e as rotas dinâmicas).
const paginas = import.meta.glob('./**/*.astro');

export const GET: APIRoute = ({ site }) => {
	const rotas = Object.keys(paginas)
		.filter((p) => !p.split('/').some((parte) => parte.startsWith('_') || parte.includes('[')))
		.filter((p) => !/\/(404|simulador-reforma)\.astro$/.test(p))
		.map((p) => p.replace(/^\.\//, '').replace(/\.astro$/, '').replace(/(^|\/)index$/, ''))
		.sort();
	// Páginas próprias (plano pago) do guia: uma rota por prestador.
	const proprias = prestadoresVisiveis(false)
		.filter((p) => p.plano === 'pagina')
		.map((p) => `guia-prestadores/${p.slug}`);
	rotas.push(...proprias);
	// Service + city pages (/pintor-em-salvador/), only those with enough providers.
	rotas.push(...serviceCityPages(prestadoresVisiveis(false)).map((p) => p.slug));
	const prioridade = (r: string) => (r === '' ? '1.0' : r === 'guia-prestadores' ? '0.9' : r === 'privacidade' ? '0.3' : r.startsWith('guia-prestadores/') ? '0.7' : '0.8');
	const urls = rotas
		.map((r) => {
			// Com barra no fim: é a URL que o GitHub Pages serve e a canônica das páginas.
			const loc = new URL(r ? `/${r}/` : '/', site).href;
			// No <lastmod>: the build date changed on every URL at each deploy, and Google ignores a lastmod that isn't real.
			return `  <url><loc>${loc}</loc><priority>${prioridade(r)}</priority></url>`;
		})
		.join('\n');
	const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
	return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
