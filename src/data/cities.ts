// Cities where providers work. The showcase filter shows these, in list order.
// The state (uf) is stored already: a state filter only comes in when there is a city in another state.
export const CITIES = [
	{ id: 'salvador', name: 'Salvador', uf: 'BA' },
	{ id: 'lauro-de-freitas', name: 'Lauro de Freitas', uf: 'BA' },
	{ id: 'simoes-filho', name: 'Simões Filho', uf: 'BA' },
] as const;

export type City = (typeof CITIES)[number]['id'];
export const CITY_IDS = CITIES.map((c) => c.id) as [City, ...City[]];

/** City selected when the showcase opens. */
export const DEFAULT_CITY: City = 'salvador';

/** Providers who did not say where they work stay in Salvador (everyone works there); Lauro de Freitas only for those who confirmed. */
export const CITIES_WHEN_UNKNOWN: City[] = ['salvador'];

export const cityName = (id: City) => CITIES.find((c) => c.id === id)!.name;
