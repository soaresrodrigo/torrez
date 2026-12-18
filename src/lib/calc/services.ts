import type { Category, Room, Plan, Selection, RoomType } from './types.ts';

/** Which room measurement the service uses. "unidade" = 1 per room (or 1 per apartment, for extras). */
export type ServiceBasis = 'floor' | 'ceiling' | 'netWall' | 'baseboard' | 'unit';

/** Selection key holding the whole-apartment extras (not a room). */
export const EXTRAS_ID = 'apartamento';

export interface ServiceDef {
	id: string;
	name: string;
	base: ServiceBasis;
	unit: 'm²' | 'm' | 'un';
	/** applies material waste (default 10%) */
	waste: boolean;
	/** room types where the service makes sense; missing = all */
	types?: RoomType[];
	/** room categories where the service exists (takes priority over `types`) */
	categories?: Category[];
	/** `comodo` (default) = selected in each room; `apartamento` = once, in the extras */
	scope?: 'comodo' | 'apartamento';
	/** `servico` in src/data/prices.ts that gives this service's price range */
	priceRef?: string;
	/** services that cannot be selected together in the same room (e.g. two floor types) */
	excludes?: string[];
	/**
	 * Position in the ideal work execution order (1 = first). Services with the same number
	 * come out together in the same step. Missing = not part of the sequence (e.g. ART, transport).
	 */
	stage?: number;
}

export const SERVICES: ServiceDef[] = [
	{
		id: 'piso',
		name: 'Piso cerâmico ou porcelanato',
		base: 'floor',
		unit: 'm²',
		waste: true,
		priceRef: 'piso-assentamento',
		excludes: ['piso-vinilico', 'confeccao-banheiro'],
		stage: 5,
	},
	{
		// Dry rooms and kitchen (glued or SPC model). Bathroom, laundry and balcony stay out.
		id: 'piso-vinilico',
		name: 'Piso vinílico',
		base: 'floor',
		unit: 'm²',
		waste: true,
		categories: ['quarto', 'sala', 'circulacao', 'outro', 'cozinha'],
		priceRef: 'piso-vinilico',
		excludes: ['piso'],
		stage: 8,
	},
	{ id: 'rodape', name: 'Rodapé', base: 'baseboard', unit: 'm', waste: true, types: ['seca'], priceRef: 'rodape-instalacao', stage: 9 },
	{
		id: 'pintura-parede',
		name: 'Pintura de parede (massa + tinta)',
		base: 'netWall',
		unit: 'm²',
		waste: false,
		types: ['seca'],
		priceRef: 'pintura-parede',
		stage: 7,
	},
	{
		id: 'pintura-teto',
		name: 'Pintura de teto',
		base: 'ceiling',
		unit: 'm²',
		waste: false,
		priceRef: 'pintura-teto',
		stage: 7,
	},
	{ id: 'gesso-teto', name: 'Gesso/forro no teto', base: 'ceiling', unit: 'm²', waste: true, priceRef: 'forro-gesso', stage: 3 },
	{
		id: 'revestimento-parede',
		name: 'Revestimento de parede (cerâmica)',
		base: 'netWall',
		unit: 'm²',
		waste: true,
		types: ['molhada'],
		priceRef: 'revestimento-assentamento',
		excludes: ['confeccao-banheiro'],
		stage: 4,
	},
	{ id: 'bancada', name: 'Bancada da cozinha', base: 'unit', unit: 'un', waste: false, categories: ['cozinha'], priceRef: 'bancada-granito', stage: 6 },
	{
		id: 'box-vidro',
		name: 'Box de vidro',
		base: 'unit',
		unit: 'un',
		waste: false,
		categories: ['banheiro'],
		priceRef: 'box-vidro',
		stage: 10,
	},
	{
		// Any room with a floor: useful in wet areas before replacing the covering.
		id: 'remocao-piso',
		name: 'Remoção de piso',
		base: 'floor',
		unit: 'm²',
		waste: false,
		priceRef: 'remocao-piso',
		stage: 1,
	},
	{
		// Bathroom package from the reference quote: floor, covering, threshold, toilet and counter together.
		id: 'confeccao-banheiro',
		name: 'Confecção do banheiro (piso, revestimento, soleira, vaso, bancada)',
		base: 'unit',
		unit: 'un',
		waste: false,
		categories: ['banheiro'],
		priceRef: 'confeccao-banheiro',
		excludes: ['piso', 'piso-vinilico', 'revestimento-parede'],
		stage: 4,
	},
	// Whole-apartment extras: selected once, in the "Apartamento todo" slide.
	{ id: 'eletrica', name: 'Instalação elétrica (LEDs, tomadas, luminária)', base: 'unit', unit: 'un', waste: false, scope: 'apartamento', priceRef: 'eletrica-apto', stage: 2 },
	{ id: 'hidraulica', name: 'Instalação hidráulica (chuveiro, pia, lavanderia)', base: 'unit', unit: 'un', waste: false, scope: 'apartamento', priceRef: 'hidraulica-apto', stage: 2 },
	{ id: 'gas', name: 'Instalação de gás', base: 'unit', unit: 'un', waste: false, scope: 'apartamento', priceRef: 'gas-apto', stage: 2 },
	{ id: 'art', name: 'ART (responsabilidade técnica)', base: 'unit', unit: 'un', waste: false, scope: 'apartamento', priceRef: 'art-apto' },
	{ id: 'bota-fora', name: 'Bota-fora de entulho', base: 'unit', unit: 'un', waste: false, scope: 'apartamento', priceRef: 'bota-fora-apto' },
	{ id: 'transporte', name: 'Transporte de material', base: 'unit', unit: 'un', waste: false, scope: 'apartamento', priceRef: 'transporte-apto' },
	{ id: 'limpeza-final', name: 'Limpeza final', base: 'unit', unit: 'un', waste: false, scope: 'apartamento', priceRef: 'limpeza-final-apto', stage: 11 },
];

export function serviceById(id: string): ServiceDef | undefined {
	return SERVICES.find((s) => s.id === id);
}

export function serviceApplies(service: ServiceDef, room: Room): boolean {
	if (service.scope === 'apartamento') return false;
	if (service.categories) return service.categories.includes(room.category);
	if (service.types) return service.types.includes(room.type);
	return true;
}

export function roomServices(room: Room): ServiceDef[] {
	return SERVICES.filter((s) => serviceApplies(s, room));
}

/** Services that apply to the whole apartment ("Apartamento todo" slide). */
export function apartmentServices(): ServiceDef[] {
	return SERVICES.filter((s) => s.scope === 'apartamento');
}

export interface Package {
	id: 'basico' | 'medio' | 'completo';
	name: string;
	description: string;
	services: string[];
}

const BASIC = ['piso', 'rodape', 'pintura-parede', 'pintura-teto'];
const MEDIUM = [...BASIC, 'gesso-teto'];
const COMPLETE = [...MEDIUM, 'bancada', 'box-vidro'];

export const PACKAGES: Package[] = [
	{ id: 'basico', name: 'Básico', description: 'Lixar e pintar + piso e rodapé', services: BASIC },
	{ id: 'medio', name: 'Médio', description: 'Básico + gesso no teto', services: MEDIUM },
	{ id: 'completo', name: 'Completo', description: 'Médio + bancada + box', services: COMPLETE },
];

/** Selects the package services in every room where they apply. */
export function applyPackage(plan: Plan, packageId: Package['id']): Selection {
	const pkg = PACKAGES.find((p) => p.id === packageId);
	if (!pkg) return {};
	const selection: Selection = {};
	for (const room of plan.rooms) {
		const ids = roomServices(room)
			.filter((s) => pkg.services.includes(s.id))
			.map((s) => s.id);
		if (ids.length) selection[room.id] = ids;
	}
	return selection;
}
