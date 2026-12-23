// Structured data of the "Sobre" page: AboutPage with the person behind the site (texts from the SEO agent).
// Only facts confirmed by the owner (name, photo, page). No job title, sameAs, e-mail, phone or worksFor.

export const ABOUT_PERSON = 'Rodrigo Soares';

export interface AboutInput {
	/** Absolute URL of the site home (ends with /). */
	site: string;
	/** Absolute URL of the page (e.g. https://torrez.com.br/sobre/). */
	pagina: string;
	/** Absolute URL of the 800 px photo. */
	foto: string;
}

export function aboutJsonLd({ site, pagina, foto }: AboutInput) {
	return {
		'@context': 'https://schema.org',
		'@type': 'AboutPage',
		'@id': `${pagina}#about`,
		url: pagina,
		name: 'Sobre o Torre Z',
		inLanguage: 'pt-BR',
		isPartOf: { '@id': `${site}#site` },
		mainEntity: {
			'@type': 'Person',
			name: ABOUT_PERSON,
			image: foto,
			url: pagina,
		},
	};
}
