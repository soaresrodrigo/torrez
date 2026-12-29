// Calculator on phones: tapping a room in the floor plan brings "Serviços" into view. Pure rule, tested with node --test.

/** Same breakpoint as Tailwind `lg`: from here on the plan and the services sit side by side. */
export const TWO_COLUMNS = '(min-width: 64rem)';
export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
/** The step number sticks out 20px above the section border; the rest is breathing room. */
export const ABOVE_SECTION_PX = 28;

interface Section {
	style: { scrollMarginTop: string };
	scrollIntoView(options: ScrollIntoViewOptions): void;
}

/** Only in the one-column layout; stops right below the sticky header, whatever its height on this screen. */
export function scrollToServices(section: Section, stickyHeader: { offsetHeight: number }, matches: (query: string) => boolean): void {
	if (matches(TWO_COLUMNS)) return;
	section.style.scrollMarginTop = `${stickyHeader.offsetHeight + ABOVE_SECTION_PX}px`;
	section.scrollIntoView({ block: 'start', behavior: matches(REDUCED_MOTION) ? 'instant' : 'smooth' });
}
