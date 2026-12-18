import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import planJson from '../src/data/standard-plan.json' with { type: 'json' };
import { roundTo, roomMeasurements } from '../src/lib/calc/measurements.ts';
import { applyPackage } from '../src/lib/calc/services.ts';
import { calculateRenovation } from '../src/lib/calc/renovation.ts';
import { normalizeCovering, coveringParts, defaultCovering } from '../src/lib/calc/coverings.ts';
import type { Side, Covering } from '../src/lib/calc/coverings.ts';
import { readState, serializeState } from '../src/lib/calc/url.ts';
import { planLayout, overlaps } from '../src/lib/calc/layout.ts';
import {
	addRoom,
	setCeilingHeight,
	moveRoom,
	resizeRoom,
	removeRoom,
	renameRoom,
} from '../src/lib/calc/editing.ts';
import type { Plan, ReferencePrice, BuildingRule } from '../src/lib/calc/types.ts';

const plan = planJson as Plan;
const m = (id: string) => roomMeasurements(plan.rooms.find((c) => c.id === id)!, plan);
const sum = (ids: string[], field: 'floor' | 'grossWall' | 'netWall') =>
	roundTo(ids.reduce((s, id) => s + m(id)[field], 0));

const ref = (service: string, unit: ReferencePrice['unit'], min: number, max: number): ReferencePrice => ({
	id: service,
	service,
	description: service,
	unit,
	min,
	max,
	updated: '2026-11',
	source: 'teste',
});
const prices: ReferencePrice[] = [
	ref('pintura-parede', 'm2', 22, 45),
	ref('pintura-teto', 'm2', 12, 20),
	ref('box-vidro', 'unidade', 800, 1800),
];
const rules: BuildingRule[] = [
	{ id: 'soleira', text: 'Soleira branca', services: ['piso'] },
	{ id: 'grade', text: 'Sem grade', services: [] },
];
const data = { prices, rules };

// Expected totals of the default plan (see note 07 Regras de cálculo).
describe('check against the floor plan totals', () => {
	it('total floor 37.24 m²', () => {
		assert.equal(roundTo(sum(plan.rooms.map((c) => c.id), 'floor'), 2), 37.24);
	});
	it('floor without bathroom 34.93 m²', () => {
		assert.equal(sum(['q1', 'q2', 'sala', 'circ', 'coz'], 'floor'), 34.93);
	});
	it('bathroom up to the ceiling 16.64 m² gross', () => {
		assert.equal(m('ban').grossWall, 16.64);
	});
	it('kitchen 29.64 m² gross', () => {
		assert.equal(m('coz').grossWall, 29.64);
	});
	it('dry walls 115.2 m² gross and ~106.5 m² net', () => {
		const dryRooms = plan.rooms.filter((c) => c.type === 'seca').map((c) => c.id);
		assert.equal(roundTo(sum(dryRooms, 'grossWall'), 1), 115.2);
		const net = sum(dryRooms, 'netWall');
		assert.ok(net > 100 && net < 110, `parede seca líquida = ${net}`);
	});
});

describe('roomMeasurements', () => {
	it('subtracts a 0.80 × 2.10 door from the wall and 0.80 from the baseboard', () => {
		const q2 = m('q2'); // 2,00 × 3,50, 1 porta, 1 janela 1,20 × 1,00
		assert.equal(q2.perimeter, 11);
		assert.equal(q2.grossWall, 28.6);
		assert.equal(q2.netWall, roundTo(28.6 - 1.68 - 1.2));
		assert.equal(q2.baseboard, 10.2);
	});
	it('an open side reduces perimeter, wall and baseboard', () => {
		const sala = plan.rooms.find((c) => c.id === 'sala')!;
		const openRoom = roomMeasurements({ ...sala, openSide: 2.4 }, plan);
		assert.equal(openRoom.perimeter, roundTo(13.8 - 2.4));
	});
});

describe('calculateRenovation', () => {
	it('floor with 10% waste', () => {
		const r = calculateRenovation({ plan, selection: { sala: ['piso'], q1: ['piso'] } }, data);
		const floor = r.itemList.find((i) => i.service === 'piso')!;
		assert.equal(floor.quantity, 18.24);
		assert.equal(floor.withWaste, 20.06);
		assert.equal(r.total, null);
		assert.deepEqual(r.withoutPrice, ['Piso cerâmico ou porcelanato']);
	});

	it('ignores a service that does not apply to the room', () => {
		const r = calculateRenovation({ plan, selection: { ban: ['rodape', 'box-vidro'], xx: ['piso'] } }, data);
		assert.deepEqual(r.itemList.map((i) => i.service), ['box-vidro']);
	});

	it('price per m² multiplies the area without waste and rounds to the ten', () => {
		const r = calculateRenovation({ plan, selection: { q2: ['pintura-parede'] } }, data);
		// q2: 25,72 m² × 22 = 565,8 → 560; × 45 = 1157,4 → 1160
		assert.deepEqual([r.prices[0].min, r.prices[0].max], [560, 1160]);
		assert.equal(r.prices[0].service, 'pintura-parede');
	});

	it('per-apartment price is proportional to the selected area and adds a notice', () => {
		const apto = [ref('pintura-parede', 'apartamento', 2000, 3000)];
		const whole = calculateRenovation({ plan, selection: applyPackage(plan, 'basico') }, { prices: apto, rules });
		const full = whole.prices.find((p) => p.service === 'pintura-parede')!;
		assert.deepEqual([full.min, full.max, full.proportional], [2000, 3000, false]);
		const part = calculateRenovation({ plan, selection: { q2: ['pintura-parede'] } }, { prices: apto, rules });
		assert.ok(part.prices[0].proportional && part.prices[0].fraction < 0.3);
		assert.ok(part.notices.some((a) => a.includes('proporcionalmente')));
	});

	it('complete package sums what has a price and lists what is missing', () => {
		const r = calculateRenovation({ plan, selection: applyPackage(plan, 'completo') }, data);
		assert.deepEqual(
			r.prices.map((p) => p.service),
			['pintura-parede', 'pintura-teto', 'box-vidro'],
		);
		assert.equal(r.total!.min, r.prices.reduce((s, p) => s + p.min, 0));
		assert.ok(r.withoutPrice.includes('Piso cerâmico ou porcelanato') && r.withoutPrice.includes('Bancada da cozinha'));
	});

	it('building items: those of the selected service, general ones apart', () => {
		const r = calculateRenovation({ plan, selection: { sala: ['piso'] } }, data);
		assert.deepEqual(r.rules.map((x) => x.id), ['soleira']);
		assert.deepEqual(r.generalRules.map((x) => x.id), ['grade']);
		const r2 = calculateRenovation({ plan, selection: { sala: ['pintura-teto'] } }, data);
		assert.deepEqual(r2.rules, []);
	});

	it('editable waste', () => {
		const r = calculateRenovation({ plan, selection: { ban: ['piso'] }, waste: 0.15 }, data);
		assert.equal(r.itemList[0].withWaste, roundTo(2.31 * 1.15));
	});
});

describe('state in the URL', () => {
	it('round trip', () => {
		const state = { mirrored: true, selection: { sala: ['piso', 'pintura-parede'], q1: ['piso'] }, waste: 0.15 };
		const qs = serializeState(plan, state);
		assert.equal(qs, 'espelhada=1&q1=piso&sala=piso,pintura-parede&perda=15');
		assert.deepEqual(readState(plan, qs), state);
	});
	it('defaults stay out of the link and junk is ignored', () => {
		assert.equal(serializeState(plan, { mirrored: false, selection: {}, waste: 0.1 }), '');
		const e = readState(plan, '?espelhada=x&sala=piso,foo&q9=piso&perda=abc');
		assert.deepEqual(e, { mirrored: false, selection: { sala: ['piso'] }, waste: 0.1 });
	});
});

describe('edited plan in the link', () => {
	it('round trip with a new room, measurements and ceiling height', () => {
		let edited = resizeRoom(plan, 'q1', 2.5, 3.2);
		edited = addRoom(edited, 'varanda').plan;
		edited = setCeilingHeight(edited, 2.7);
		const state = { mirrored: false, selection: { q1: ['piso'], c1: ['piso'] }, waste: 0.1, plan: edited };
		const qs = serializeState(plan, state);
		assert.ok(qs.includes('p=') && qs.includes('pd=2.7') && qs.includes('c1=piso'), qs);
		assert.deepEqual(readState(plan, qs), state);
	});

	it('a plan equal to the default stays out of the link', () => {
		const qs = serializeState(plan, { mirrored: false, selection: {}, waste: 0.1, plan: { ...plan } });
		assert.equal(qs, '');
		assert.equal(readState(plan, '?pd=2.6').plan, undefined);
	});

	it('an invalid room in the link is dropped; none valid = default plan', () => {
		const e = readState(plan, '?p=q1~quarto~0~0~0.1~3~Q;xx~foguete~0~0~2~2~X;perda~sala~0~0~2~2~Y');
		assert.equal(e.plan, undefined);
		const e2 = readState(plan, '?p=' + encodeURIComponent('a1~quarto~0~0~3~3~Meu quarto'));
		assert.deepEqual(e2.plan!.rooms.map((c) => [c.id, c.name, c.type]), [['a1', 'Meu quarto', 'seca']]);
	});

	it('area and totals use the edited plan', () => {
		const edited = resizeRoom(plan, 'q1', 3, 4);
		const r = calculateRenovation({ plan: edited, selection: { q1: ['piso'] } }, data);
		assert.equal(r.itemList[0].quantity, 12);
	});
});

describe('plan editing', () => {
	const pos = (p: typeof plan, id: string) => {
		const c = p.rooms.find((x) => x.id === id)!;
		return [c.x, c.y, c.width, c.length];
	};

	it('default layout matches the original drawing and mirrors', () => {
		const lay = planLayout(plan);
		assert.equal(roundTo(lay.width, 2), 5.5);
		assert.equal(roundTo(lay.height, 2), 7.6);
		const q1 = planLayout(plan, true).rooms.find((c) => c.id === 'q1')!;
		assert.equal(roundTo(q1.x + q1.w, 2), 5.5);
	});

	it('widening a room pushes the rooms to its right that face it', () => {
		const p = resizeRoom(plan, 'q1', 3, 3.1);
		assert.deepEqual(pos(p, 'ban'), [3, 0, 1.1, 2.1]);
		assert.deepEqual(pos(p, 'q2'), [4.1, 0, 2, 3.5]);
		assert.deepEqual(pos(p, 'sala'), [0, 3.1, 2.4, 4.5]);
		assert.deepEqual(overlaps(p), []);
	});

	it('growing downwards only pushes the rooms below it', () => {
		const p = resizeRoom(plan, 'q2', 2, 3.6);
		assert.deepEqual(pos(p, 'coz'), [3.5, 3.6, 1.7, 4]);
		assert.deepEqual(pos(p, 'sala'), [0, 3.1, 2.4, 4.5]);
	});

	it('moving uses the 5 cm grid and snaps to the neighbor\'s edge', () => {
		const p = moveRoom(plan, 'ban', 2.47, 0.12);
		assert.deepEqual(pos(p, 'ban').slice(0, 2), [2.4, 0]);
		const far = moveRoom(plan, 'ban', 10.03, 10.02);
		assert.deepEqual(pos(far, 'ban').slice(0, 2), [10.05, 10]);
	});

	it('adding gives a new id and name, below the plan; removing takes it out', () => {
		const { plan: p, id } = addRoom(plan, 'quarto');
		const added = p.rooms.find((c) => c.id === id)!;
		assert.equal(id, 'c1');
		assert.equal(added.name, 'Quarto 3');
		assert.deepEqual([added.x, added.y], [0, 7.6]);
		assert.equal(addRoom(p, 'quarto').id, 'c2');
		assert.equal(removeRoom(p, id).rooms.length, plan.rooms.length);
	});

	it('services follow the new room\'s category', () => {
		const { plan: p, id } = addRoom(plan, 'banheiro');
		const r = calculateRenovation({ plan: p, selection: { [id]: ['box-vidro', 'piso-vinilico', 'rodape'] } }, data);
		assert.deepEqual(r.itemList.map((i) => i.service), ['box-vidro']);
	});

	it('renaming trims spaces and ignores an empty name', () => {
		assert.equal(renameRoom(plan, 'q1', '  Suíte   master ').rooms[0].name, 'Suíte master');
		assert.equal(renameRoom(plan, 'q1', '   ').rooms[0].name, 'Dormitório 01');
	});
});

describe('vinyl flooring', () => {
	it('shows up in dry rooms and the kitchen, not in the bathroom', () => {
		const r = calculateRenovation(
			{ plan, selection: { ban: ['piso-vinilico'], sala: ['piso-vinilico'], coz: ['piso-vinilico'] } },
			data,
		);
		assert.deepEqual(r.itemList.map((i) => [i.service, i.byRoom.map((c) => c.room)]), [['piso-vinilico', ['sala', 'coz']]]);
	});

	it('does not coexist with ceramic flooring in the same room', () => {
		const r = calculateRenovation({ plan, selection: { sala: ['piso-vinilico', 'piso'], q1: ['piso-vinilico'] } }, data);
		assert.deepEqual(r.itemList.map((i) => [i.service, i.byRoom.map((c) => c.room)]), [
			['piso', ['sala']],
			['piso-vinilico', ['q1']],
		]);
	});

	it('each floor type uses its own price', () => {
		const floorPrices = [ref('piso-assentamento', 'm2', 30, 60), ref('piso-vinilico', 'm2', 20, 50)];
		const r = calculateRenovation({ plan, selection: { sala: ['piso'], q1: ['piso-vinilico'] } }, { prices: floorPrices, rules });
		// sala 10,8 m² × 30–60; q1 7,44 m² × 20–50
		assert.deepEqual(r.prices.map((p) => [p.service, p.min, p.max]), [
			['piso', 320, 650],
			['piso-vinilico', 140, 380],
		]);
	});
});

describe('ideal work order', () => {
	const order = (selection: Record<string, string[]>) =>
		calculateRenovation({ plan, selection }, data).sequence.map((p) => p.services.map((s) => s.service));

	it('architect\'s example: removal → ceiling → laying → painting', () => {
		// selected out of order on purpose
		assert.deepEqual(order({ sala: ['pintura-parede', 'piso', 'gesso-teto', 'remocao-piso'] }), [
			['remocao-piso'],
			['gesso-teto'],
			['piso'],
			['pintura-parede'],
		]);
	});

	it('a service in several rooms becomes a single step listing the rooms', () => {
		const { sequence } = calculateRenovation({ plan, selection: { q1: ['gesso-teto', 'piso'], sala: ['gesso-teto'] } }, data);
		assert.equal(sequence.length, 2);
		assert.deepEqual(sequence[0].where, ['Dormitório 01', 'Estar/jantar']);
		assert.deepEqual(sequence.map((p) => p.order), [1, 2]);
	});

	it('services of the same stage come out together (ceiling + wall painting, installations)', () => {
		const steps = order({ q1: ['pintura-teto', 'pintura-parede'], apartamento: ['eletrica', 'gas'] });
		assert.deepEqual(steps, [['eletrica', 'gas'], ['pintura-parede', 'pintura-teto']]);
	});

	it('ART, transport and debris removal are not part of the sequence', () => {
		assert.deepEqual(order({ q1: ['piso'], apartamento: ['art', 'transporte', 'bota-fora'] }), [['piso']]);
	});

	it('nothing selected, no sequence', () => {
		assert.deepEqual(order({}), []);
	});
});

describe('wall coverings', () => {
	const coz = plan.rooms.find((c) => c.id === 'coz')!; // 1.70 × 4.00, 1 window: net wall 28.44 m²
	const strip = (side: Side = 'l', waste = 0.15): Covering => ({ shape: 'faixa', sides: [side], length: 1.8, height: 0.45, waste });

	it('without configuration, 1 covering on all 4 walls with 10% (as before)', () => {
		const [p] = coveringParts(coz, plan, [defaultCovering()]);
		assert.equal(p.quantity, 28.44);
		assert.equal(p.withWaste, 31.28);
	});

	it('only the 2 shorter walls: proportional to the selected length', () => {
		const [p] = coveringParts(coz, plan, [{ shape: 'paredes', sides: ['n', 's'] }]);
		assert.equal(p.quantity, 8.48); // 28,44 × 3,40 / 11,40
	});

	it('a strip on an already covered wall comes out of its area, with the waste the person typed', () => {
		const parts = coveringParts(coz, plan, [defaultCovering(), strip()]);
		assert.deepEqual(parts.map((p) => [p.quantity, p.waste, p.withWaste]), [
			[27.63, 0.1, 30.39], // 28,44 − 0,81
			[0.81, 0.15, 0.93], // 1,80 × 0,45
		]);
	});

	it('only the strip on the sink wall: the other walls keep their area', () => {
		const parts = coveringParts(coz, plan, [{ shape: 'paredes', sides: ['n', 's', 'o'] }, strip('l')]);
		assert.deepEqual(parts.map((p) => p.quantity), [18.46, 0.81]); // 28,44 × 7,40 / 11,40
	});

	it('each covering\'s own waste', () => {
		const [p] = coveringParts(coz, plan, [{ ...defaultCovering(), waste: 0.2 }]);
		assert.equal(p.withWaste, 34.13);
	});

	it('the result sums the room\'s coverings and shows each one', () => {
		const r = calculateRenovation(
			{ plan, selection: { coz: ['revestimento-parede'] }, coverings: { coz: [defaultCovering(), strip()] } },
			data,
		);
		const item = r.itemList.find((i) => i.service === 'revestimento-parede')!;
		assert.equal(item.quantity, 28.44);
		assert.equal(item.withWaste, 31.32);
		assert.equal(item.coverings?.[0].custom, true);
		assert.equal(item.coverings?.[0].parts.length, 2);
	});

	it('an external strip is capped at the wall size; 10% waste is the default', () => {
		const r = normalizeCovering({ shape: 'faixa', sides: ['n'], length: 9, height: 0.45, waste: 0.1 }, coz);
		assert.deepEqual(r, { shape: 'faixa', sides: ['n'], length: 1.7, height: 0.45 });
		assert.equal(normalizeCovering({ shape: 'x' as never, sides: [] }, coz), undefined);
	});
});

describe('coverings in the link', () => {
	it('round trip through the link; a link without coverings stays the same', () => {
		const coverings: Record<string, Covering[]> = {
			coz: [
				{ shape: 'paredes', sides: ['n', 's', 'o'] },
				{ shape: 'faixa', sides: ['l'], length: 1.8, height: 0.45, waste: 0.2 },
			],
		};
		const state = { mirrored: false, selection: { coz: ['revestimento-parede'] }, waste: 0.1, coverings };
		const qs = serializeState(plan, state);
		assert.match(qs, /r-coz=p~nso,f~l~20~1\.8~0\.45/);
		assert.deepEqual(readState(plan, qs).coverings, coverings);
		const plain = serializeState(plan, { ...state, coverings: undefined });
		assert.equal(plain, 'coz=revestimento-parede');
		assert.equal(readState(plan, plain).coverings, undefined);
	});

	it('ignores coverings of rooms without the service selected and invalid values', () => {
		assert.equal(readState(plan, 'coz=piso&r-coz=p~nso').coverings, undefined);
		const r = readState(plan, 'coz=revestimento-parede&r-coz=x~zz,f~n~999~50~9').coverings!;
		assert.deepEqual(r.coz, [{ shape: 'faixa', sides: ['n'], length: 1.7, height: 5, waste: 0.5 }]);
	});
});
