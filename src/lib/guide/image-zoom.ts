// Zoom of the full screen image ("Trabalhos" on a provider's own page): scale limits and position.
// Points are measured from the center of the stage (the area the image can use); `image` is the fitted size at 1x.

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
/** Added or removed by each press of the + and − buttons. */
export const ZOOM_STEP = 1;
/** Scale reached by a double tap or double click. */
export const DOUBLE_TAP_ZOOM = 2.5;
/** Horizontal distance, in px, that counts as a swipe to another image. */
export const SWIPE_PX = 50;

export interface Point {
	x: number;
	y: number;
}
export interface Size {
	width: number;
	height: number;
}
/** `x` and `y`: how far the image center is from the stage center. */
export interface View {
	scale: number;
	x: number;
	y: number;
}

export const START: View = { scale: MIN_ZOOM, x: 0, y: 0 };

const between = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
export const clampScale = (scale: number) => between(scale, MIN_ZOOM, MAX_ZOOM);

/** Keeps the scale in range and the image on screen: it stays centered on any side where it is smaller than the stage. */
export function clampView(view: View, stage: Size, image: Size): View {
	const scale = clampScale(view.scale);
	const maxX = Math.max(0, (image.width * scale - stage.width) / 2);
	const maxY = Math.max(0, (image.height * scale - stage.height) / 2);
	// "|| 0" turns -0 into 0.
	return { scale, x: between(view.x, -maxX, maxX) || 0, y: between(view.y, -maxY, maxY) || 0 };
}

/** Changes the scale keeping what is under `point` in the same place (as far as the limits allow). */
export function zoomAt(view: View, scale: number, point: Point, stage: Size, image: Size, to: Point = point): View {
	const next = clampScale(scale);
	const ratio = next / view.scale;
	return clampView({ scale: next, x: to.x - (point.x - view.x) * ratio, y: to.y - (point.y - view.y) * ratio }, stage, image);
}

const middle = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Two fingers: `from` is where they were when the gesture started (with `start`), `current` where they are now. */
export function pinch(start: View, from: [Point, Point], current: [Point, Point], stage: Size, image: Size): View {
	const scale = start.scale * (distance(...current) / Math.max(1, distance(...from)));
	return zoomAt(start, scale, middle(...from), stage, image, middle(...current));
}

/** Double tap or double click: from normal to enlarged at that point, and back. */
export function toggleZoom(view: View, point: Point, stage: Size, image: Size): View {
	return view.scale > MIN_ZOOM ? START : zoomAt(view, DOUBLE_TAP_ZOOM, point, stage, image);
}

/** A finger dragged by (dx, dy): 1 = next image, -1 = previous, 0 = not a swipe. */
export function swipeStep(dx: number, dy: number): -1 | 0 | 1 {
	if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return 0;
	return dx < 0 ? 1 : -1;
}
