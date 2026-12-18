/** Shared types of the renovation calculator. Plain TypeScript, no Astro. */

export type RoomType = 'seca' | 'molhada';

/** Which room it is: sets the type (dry/wet), default doors and windows and the possible services. */
export type Category = 'quarto' | 'sala' | 'circulacao' | 'cozinha' | 'banheiro' | 'servico' | 'varanda' | 'outro';

export interface Room {
	id: string;
	name: string;
	category: Category;
	/** meters, top-left corner on the plan (not mirrored) */
	x: number;
	y: number;
	/** metros */
	width: number;
	/** metros */
	length: number;
	type: RoomType;
	doors: number;
	windows: number;
	/** linear meters of perimeter without a wall (opening into another room) */
	openSide?: number;
}

export interface Opening {
	width: number;
	height: number;
}

export interface Plan {
	id: string;
	name: string;
	mirrored?: string;
	/** metros */
	ceilingHeight: number;
	rooms: Room[];
	defaultOpenings: { door: Opening; window: Opening };
	provisional?: string[];
	source?: string;
}

export type PriceUnit = 'apartamento' | 'm2' | 'm' | 'unidade';

/** Reference price range (web search), fixed and reviewed from time to time. */
export interface ReferencePrice {
	id: string;
	/** chave usada em `ServicoDef.precoRef` */
	service: string;
	description: string;
	unit: PriceUnit;
	min: number;
	max: number;
	/** AAAA-MM */
	updated: string;
	source: string;
	url?: string;
}

export interface BuildingRule {
	id: string;
	text: string;
	/** services the rule applies to; empty = general rule */
	services: string[];
}

/** room → services selected in it */
export type Selection = Record<string, string[]>;
