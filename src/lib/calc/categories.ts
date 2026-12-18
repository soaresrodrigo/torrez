import type { Category, RoomType } from './types.ts';

export interface CategoryDef {
	id: Category;
	/** name in the picker and base for a new room's name */
	name: string;
	type: RoomType;
	doors: number;
	windows: number;
	/** size of a new room, in meters */
	width: number;
	length: number;
}

export const CATEGORIES: CategoryDef[] = [
	{ id: 'quarto', name: 'Quarto', type: 'seca', doors: 1, windows: 1, width: 2.5, length: 3 },
	{ id: 'sala', name: 'Sala', type: 'seca', doors: 1, windows: 1, width: 3, length: 3.5 },
	{ id: 'circulacao', name: 'Circulação', type: 'seca', doors: 0, windows: 0, width: 0.9, length: 2 },
	{ id: 'cozinha', name: 'Cozinha', type: 'molhada', doors: 0, windows: 1, width: 1.8, length: 3 },
	{ id: 'banheiro', name: 'Banheiro', type: 'molhada', doors: 1, windows: 1, width: 1.2, length: 2.2 },
	{ id: 'servico', name: 'Área de serviço', type: 'molhada', doors: 0, windows: 1, width: 1.2, length: 1.5 },
	{ id: 'varanda', name: 'Varanda', type: 'molhada', doors: 1, windows: 0, width: 2.5, length: 1.2 },
	{ id: 'outro', name: 'Cômodo', type: 'seca', doors: 1, windows: 0, width: 2, length: 2 },
];

export function categoryById(id: Category): CategoryDef {
	return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}
