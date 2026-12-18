import { z } from 'astro/zod';
import type { BuildingRule } from '../lib/calc/types.ts';

// Items for the person to check in their own building's bylaws before the work.
// These are generic reminders (each building has its own rules), not stated rules.
// `services` links the item to calculator services; empty = general.

const data: BuildingRule[] = [
	{
		id: 'porta-soleira',
		text: 'Cor da porta de entrada e da soleira, que muitos condomínios padronizam.',
		services: ['piso', 'piso-vinilico'],
	},
	{ id: 'horario-obra', text: 'Dias e horários permitidos para obra e barulho.', services: [] },
	{ id: 'aviso-obra', text: 'Se é preciso avisar a administração antes de começar, e com quais documentos.', services: [] },
	{ id: 'rede-protecao', text: 'Cor e modelo da rede de proteção das janelas.', services: [] },
	{ id: 'pelicula', text: 'Se película nas janelas é permitida, e em que cor.', services: [] },
	{ id: 'cortina', text: 'Cor de cortina ou persiana vista da fachada.', services: [] },
	{ id: 'grade', text: 'Se é permitido instalar grade nas janelas.', services: [] },
	{ id: 'gas', text: 'Regras para o gás (botijão ou gás encanado) na cozinha.', services: ['bancada'] },
];

const ruleSchema = z.object({ id: z.string(), text: z.string(), services: z.array(z.string()) });

export const buildingRules: BuildingRule[] = z.array(ruleSchema).parse(data);
