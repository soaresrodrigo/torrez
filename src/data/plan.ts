import { z } from 'astro/zod';
import type { Plan } from '../lib/calc/types.ts';
import json from './standard-plan.json';

// The plan is imported directly (not through a Content Collection) so it does not depend on
// the `astro dev` content cache. Validation happens here: bad JSON breaks the build.

const opening = z.object({ width: z.number().positive(), height: z.number().positive() });

export const planSchema = z.object({
	id: z.string(),
	name: z.string(),
	mirrored: z.string().optional(),
	ceilingHeight: z.number().min(2).max(4),
	rooms: z
		.array(
			z.object({
				id: z.string(),
				name: z.string(),
				category: z.enum(['quarto', 'sala', 'circulacao', 'cozinha', 'banheiro', 'servico', 'varanda', 'outro']),
				x: z.number(),
				y: z.number(),
				width: z.number().positive(),
				length: z.number().positive(),
				type: z.enum(['seca', 'molhada']),
				doors: z.number().int().min(0),
				windows: z.number().int().min(0),
				openSide: z.number().min(0).default(0),
			}),
		)
		.min(1),
	defaultOpenings: z.object({ door: opening, window: opening }),
	provisional: z.array(z.string()).default([]),
	source: z.string().optional(),
});

export const standardPlan: Plan = planSchema.parse(json);
