// Home mosaic: each photo is a real link to its service page (or to the guide filtered by category).
import { categoryName, type Category } from '../data/categories.ts';
import { DEFAULT_CITY } from '../data/cities.ts';
import type { ServiceCityPage } from '../data/service-city.ts';

export interface MosaicPhoto {
	/** Category id (also the part after "home-foto/" in the click metric). */
	category: Category;
	/** Unsplash photo id, without the "photo-" prefix. */
	photo: string;
	alt: string;
	label: string;
}

export interface MosaicTile extends MosaicPhoto {
	/** Path built with `sitePath`. */
	href: string;
	/** Accessible name of the link; starts with the visible label (WCAG label in name). */
	linkName: string;
}

/** Order on the home page. Marcenaria has a single provider, so it stays out of the home (it is still in the guide). */
export const MOSAIC_PHOTOS: MosaicPhoto[] = [
	{ category: 'pintura', photo: '1562259949-e8e7689d7828', alt: 'Parede sendo pintada com rolo', label: 'Pintura' },
	{ category: 'eletrica', photo: '1621905251189-08b45d6a269e', alt: 'Eletricista trabalhando em um quadro de luz', label: 'Elétrica' },
	{ category: 'hidraulica', photo: '1749532125405-70950966b0e5', alt: 'Encanador de costas consertando a tubulação de um banheiro', label: 'Hidráulica' },
	{ category: 'festas', photo: '1530103862676-de8c9debad1d', alt: 'Balões coloridos de festa', label: 'Festas' },
];

/**
 * Link of each tile: the service + city page for Salvador when it exists (it only exists with enough providers),
 * else the guide filtered by the category. Nothing is hard-coded, so a page that disappears never leaves a broken link.
 */
export function mosaicTiles(pages: Pick<ServiceCityPage, 'slug' | 'city' | 'copy'>[], sitePath: (p: string) => string, photos: MosaicPhoto[] = MOSAIC_PHOTOS): MosaicTile[] {
	return photos.map((f) => {
		const page = pages.find((p) => p.copy.category === f.category && p.city === DEFAULT_CITY);
		return {
			...f,
			href: page ? sitePath(page.slug) : `${sitePath('guia-prestadores')}?cat=${encodeURIComponent(f.category)}`,
			linkName: page ? `${f.label}: ver ${page.copy.plural} em Salvador` : `${f.label}: ver prestadores de ${categoryName(f.category).toLowerCase()}`,
		};
	});
}
