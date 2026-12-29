import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { ABOVE_SECTION_PX, REDUCED_MOTION, TWO_COLUMNS, scrollToServices } from '../src/lib/ui/scroll-to-services.ts';

function run(active: string[], headerHeight = 81) {
	const calls: ScrollIntoViewOptions[] = [];
	const section = { style: { scrollMarginTop: '' }, scrollIntoView: (o: ScrollIntoViewOptions) => void calls.push(o) };
	scrollToServices(section, { offsetHeight: headerHeight }, (query) => active.includes(query));
	return { calls, margin: section.style.scrollMarginTop };
}

describe('tap on a room of the floor plan', () => {
	it('scrolls smoothly to the services on phones, below the sticky header', () => {
		const { calls, margin } = run([]);
		assert.deepEqual(calls, [{ block: 'start', behavior: 'smooth' }]);
		assert.equal(margin, `${81 + ABOVE_SECTION_PX}px`);
	});

	it('follows the header height of the screen', () => {
		assert.equal(run([], 150).margin, `${150 + ABOVE_SECTION_PX}px`);
	});

	it('does not scroll in the two-column layout', () => {
		assert.deepEqual(run([TWO_COLUMNS]).calls, []);
	});

	it('jumps without animation when the person asks for reduced motion', () => {
		assert.deepEqual(run([REDUCED_MOTION]).calls, [{ block: 'start', behavior: 'instant' }]);
	});
});
