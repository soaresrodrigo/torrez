import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import planJson from '../src/data/standard-plan.json' with { type: 'json' };
import { prices } from '../src/data/prices.ts';
import { buildingRules } from '../src/data/building-rules.ts';
import { calculateRenovation, EXTRAS_ID, normalizeSelection, SERVICES, serviceApplies } from '../src/lib/calc/index.ts';
import type { Plan } from '../src/lib/calc/types.ts';

const standardPlan = planJson as Plan;

describe('whole-apartment extras', () => {
	it('count once, at the exact reference quote value', () => {
		const r = calculateRenovation(
			{ plan: standardPlan, selection: { [EXTRAS_ID]: ['limpeza-final', 'art'] } },
			{ prices, rules: buildingRules },
		);
		assert.equal(r.total?.min, 646);
		assert.equal(r.total?.max, 646);
	});

	it('do not show up in any room', () => {
		const extra = SERVICES.find((s) => s.id === 'limpeza-final')!;
		assert.ok(standardPlan.rooms.every((c) => !serviceApplies(extra, c)));
	});

	it('normalization keeps only valid extras', () => {
		const cleared = normalizeSelection(standardPlan, { [EXTRAS_ID]: ['limpeza-final', 'nao-existe', 'piso'] });
		assert.deepEqual(cleared, { [EXTRAS_ID]: ['limpeza-final'] });
	});

	it('bathroom build-out does not combine with flooring in the same bathroom', () => {
		const ban = standardPlan.rooms.find((c) => c.category === 'banheiro')!;
		const together = normalizeSelection(standardPlan, { [ban.id]: ['piso', 'confeccao-banheiro'] });
		assert.deepEqual(together[ban.id], ['piso']);
		const alone = normalizeSelection(standardPlan, { [ban.id]: ['confeccao-banheiro', 'box-vidro'] });
		assert.deepEqual(alone[ban.id], ['box-vidro', 'confeccao-banheiro']); // catalog order
	});
});
