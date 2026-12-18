import { planLayout, overlaps } from '../calc/layout.ts';
import { roomMeasurements } from '../calc/measurements.ts';
import type { Plan } from '../calc/types.ts';

export const SCALE = 100; // px per meter
const fmt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const esc = (s: string) =>
	s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);

export interface Frame {
	/** metros */
	width: number;
	height: number;
	origin: { x: number; y: number };
}

export interface SvgOptions {
	mirrored?: boolean;
	/** clickable rooms (role=button), on the page */
	interactive?: boolean;
	/** dialog edit mode: dragging the room moves it, dragging the corner handle resizes it */
	editable?: boolean;
	/** highlighted room (being dragged or chosen in the table) */
	highlight?: string;
	/** pins the drawing's scale and origin during a drag */
	frame?: Frame;
	cls?: string;
}

/**
 * Floor plan SVG as text, used on the server (first paint) and in the browser.
 * One <path data-comodo> per room; in edit mode, one handle per room.
 */
export function planSvg(plan: Plan, options: SvgOptions = {}): string {
	const { mirrored = false, interactive = true, editable = false, highlight, frame, cls = '' } = options;
	const lay = planLayout(plan, mirrored && !editable, frame?.origin);
	const W = (frame?.width ?? lay.width) * SCALE;
	const H = (frame?.height ?? lay.height) * SCALE;
	const overlapping = new Set(overlaps(plan).flat());

	const paths: string[] = [];
	const labels: string[] = [];
	const extras: string[] = [];
	for (const r of lay.rooms) {
		const room = plan.rooms.find((c) => c.id === r.id)!;
		const [x, y, w, h] = [r.x, r.y, r.w, r.h].map((v) => Math.round(v * SCALE * 10) / 10);
		const area = fmt.format(roomMeasurements(room, plan).floor);
		const attrs = interactive
			? ` role="button" tabindex="0" aria-pressed="false" aria-label="${esc(room.name)}, ${area} metros quadrados"`
			: '';
		const classes = ['comodo', room.type, overlapping.has(room.id) && 'sobreposto', highlight === room.id && 'destaque']
			.filter(Boolean)
			.join(' ');
		paths.push(`<path d="M${x} ${y}h${w}v${h}h${-w}Z" data-comodo="${esc(room.id)}" class="${classes}"${attrs}/>`);

		// Narrow, long room (corridor): vertical label.
		const standing = w < 130 && h > w * 2;
		const small = w < 110 || h < 70;
		labels.push(
			`<g transform="translate(${x + w / 2} ${y + h / 2})${standing ? ' rotate(-90)' : ''}"><text text-anchor="middle">` +
				`<tspan class="nome" x="0" dy="${standing || small ? '0.35em' : '-0.2em'}">${esc(room.name)}</tspan>` +
				(standing || small ? '' : `<tspan class="area" x="0" dy="1.3em">${area} m²</tspan>`) +
				`</text></g>`,
		);

		if (editable) {
			const active = highlight === room.id;
			extras.push(
				`<g class="alca${active ? ' ativa' : ''}" data-alca="${esc(room.id)}">` +
					`<circle cx="${x + w}" cy="${y + h}" r="30" class="alca-toque"/>` +
					`<circle cx="${x + w}" cy="${y + h}" r="${active ? 14 : 11}" class="alca-ponto"/></g>`,
			);
			if (active) {
				const txt = `${fmt.format(room.width)} × ${fmt.format(room.length)} m`;
				extras.push(
					`<g class="medida-ativa" transform="translate(${x + w / 2} ${y - 14})"><rect x="-95" y="-26" width="190" height="34" rx="8"/>` +
						`<text text-anchor="middle" y="-3">${txt}</text></g>`,
				);
			}
		}
	}

	const top = editable ? 50 : 12;
	return (
		`<svg overflow="visible" viewBox="-12 ${-top} ${W + 24 + (editable ? 20 : 0)} ${H + top + (editable ? 32 : 12)}" ` +
		`class="planta-svg${editable ? ' editavel' : ''} ${cls}" role="group" ` +
		`aria-label="Planta do apartamento${interactive ? '. Toque em um cômodo para escolher os serviços.' : ''}">` +
		`<g>${paths.join('')}</g><g class="rotulos" aria-hidden="true">${labels.join('')}</g>` +
		(extras.length ? `<g aria-hidden="true">${extras.join('')}</g>` : '') +
		`</svg>`
	);
}
