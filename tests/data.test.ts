import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { prices } from '../src/data/prices.ts';
import { buildingRules } from '../src/data/building-rules.ts';
import { SERVICES } from '../src/lib/calc/services.ts';

describe('site data', () => {
	it('every calculator service has a reference price', () => {
		const withoutPrice = SERVICES.filter((s) => !prices.some((p) => p.service === s.priceRef)).map((s) => s.id);
		assert.deepEqual(withoutPrice, []);
	});

	it('building items only reference existing services', () => {
		const ids = new Set(SERVICES.map((s) => s.id));
		for (const r of buildingRules) for (const s of r.services) assert.ok(ids.has(s), `${r.id} → ${s}`);
	});
});
