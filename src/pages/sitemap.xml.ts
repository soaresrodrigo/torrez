import type { APIRoute } from 'astro';
import { visibleProviders } from '../data/providers.ts';
import { serviceCityPages } from '../data/service-city.ts';

// Sitemap generated at build time, no extra dependency. Takes the pages from src/pages
// (ignores those starting with _ and dynamic routes).
const pages = import.meta.glob('./**/*.astro');

export const GET: APIRoute = ({ site }) => {
	const routes = Object.keys(pages)
		.filter((p) => !p.split('/').some((part) => part.startsWith('_') || part.includes('[')))
		.filter((p) => !/\/(404|simulador-reforma|obrigado)\.astro$/.test(p))
		.map((p) => p.replace(/^\.\//, '').replace(/\.astro$/, '').replace(/(^|\/)index$/, ''))
		.sort();
	// Own pages (paid tier) of the guide: one route per provider.
	const ownPages = visibleProviders(false)
		.filter((p) => p.tier === 'pagina')
		.map((p) => `guia-prestadores/${p.slug}`);
	routes.push(...ownPages);
	// Service + city pages (/pintor-em-salvador/), only those with enough providers.
	routes.push(...serviceCityPages(visibleProviders(false)).map((p) => p.slug));
	const priority = (r: string) => (r === '' ? '1.0' : r === 'guia-prestadores' ? '0.9' : r === 'privacidade' ? '0.3' : r === 'sobre' ? '0.5' : r.startsWith('guia-prestadores/') ? '0.7' : '0.8');
	const urls = routes
		.map((r) => {
			// With a trailing slash: that is the URL GitHub Pages serves and the pages' canonical.
			const loc = new URL(r ? `/${r}/` : '/', site).href;
			// No <lastmod>: the build date changed on every URL at each deploy, and Google ignores a lastmod that isn't real.
			return `  <url><loc>${loc}</loc><priority>${priority(r)}</priority></url>`;
		})
		.join('\n');
	const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
	return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
