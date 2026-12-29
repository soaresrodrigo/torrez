// Thumbnails of "Trabalhos" on the site owner's page: screenshots of the made-up websites in
// examples/sites.mjs, plus a real screenshot of Torre Z, taken with the Firefox already installed.
//
// Usage: start the preview (npm run build && npx astro preview), then
//   node scripts/generate-examples.mjs            → every image
//   node scripts/generate-examples.mjs brasa      → only the files whose name has "brasa"
// Writes public/prestadores/<name>.webp (1200×750) and the -400 version that every photo there has
// (tests/photo-set.test.ts). ampliado/<name>.webp (2400×1500) is loaded only when the image is opened in full
// screen, so the text stays sharp with zoom. FIREFOX and TORREZ_URL change the browser and the page shot for Torre Z.
//
// Photos in examples/photos/ (Unsplash License, free; resized, some cropped):
//   bolo          https://unsplash.com/photos/baked-strawberry-cake-8LtrMQfeDkQ
//   brigadeiro    https://unsplash.com/photos/brown-cookies-on-white-paper-V8Bc1BhXGvE
//   fatia         https://unsplash.com/photos/a-piece-of-cake-with-white-frosting-and-strawberries-on-top-n6IUwF9XeXo
//   cabelo        https://unsplash.com/photos/woman-in-white-dress-shirt-rXQTWJFPDn4
//   fisioterapia  https://unsplash.com/photos/a-couple-of-people-that-are-holding-hands-ohMu8-iQfmY
//   hamburguer    https://unsplash.com/photos/burger-with-lettuce-and-cheese-73_obA0IB_0
//   x-salada      https://unsplash.com/photos/burger-with-lettuce-and-tomato-dXeBXaThv4U
//   batata        https://unsplash.com/photos/a-basket-of-golden-french-fries-AQO133kB9fc
//   suco          https://unsplash.com/photos/a-glass-of-orange-juice-on-a-table-MIPUEtnidco
//   lavagem       https://unsplash.com/photos/a-man-washing-a-car-with-a-sponge-phP5Qa0CauQ
//   barbearia     https://unsplash.com/photos/green-leather-barber-chair-with-chrome-vZ0pKq9e7Jg
//   cachorro      https://unsplash.com/photos/brown-and-black-yorkshire-terrier-puppy-9WMoaz8kDrU
//   halteres      https://unsplash.com/photos/a-row-of-dumbs-in-a-gym-m4Jqyv5VwqY
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { sites, torreZ } from './examples/sites.mjs';

const root = new URL('../', import.meta.url);
const inRoot = (file) => new URL(file, root);
const SNAP = '/snap/firefox/current/usr/lib/firefox/firefox';
const FIREFOX = process.env.FIREFOX ?? (existsSync(SNAP) ? SNAP : 'firefox');
const TORREZ_URL = process.env.TORREZ_URL ?? 'http://127.0.0.1:4321/calculadora-de-reforma/';
const only = process.argv[2] ?? '';
const all = { 'trabalho-torre-z': torreZ, ...sites };

// Local pages for the browser: the mock sites, their photos and the Torre Z screenshot.
let torreZShot;
const server = createServer(async (req, res) => {
	const url = req.url.slice(1);
	const send = (type, body) => res.writeHead(200, { 'content-type': type }).end(body);
	try {
		if (url === 'logo.svg') {
			// The site's header shows the building icon followed by "Torre Z" in text: keep only the icon here.
			const logo = await readFile(inRoot('public/logo-torre-z.svg'), 'utf8');
			return send('image/svg+xml', logo.replace(/<text[\s\S]*?<\/text>/g, '').replace('viewBox="0 0 280 100"', 'viewBox="0 2 52 96"'));
		}
		if (url === 'torre-z.png') return send('image/png', torreZShot);
		if (/^photos\/[a-z-]+\.jpg$/.test(url)) return send('image/jpeg', await readFile(inRoot(`scripts/examples/${url}`)));
		if (Object.hasOwn(all, url)) return send('text/html; charset=utf-8', all[url]());
	} catch (error) {
		console.error(error.message);
	}
	res.writeHead(404).end();
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const local = `http://127.0.0.1:${server.address().port}`;

// Headless Firefox with a throwaway profile, driven through WebDriver BiDi.
const profile = await mkdtemp(path.join(tmpdir(), 'exemplos-'));
await writeFile(path.join(profile, 'user.js'), 'user_pref("app.update.disabledForTesting", true);\nuser_pref("datareporting.policy.dataSubmissionEnabled", false);\n');
const firefox = spawn(FIREFOX, ['--headless', '--no-remote', '--profile', profile, '--remote-debugging-port', '0'], { stdio: ['ignore', 'ignore', 'pipe'] });

try {
	const endpoint = await new Promise((ok, no) => {
		const timer = setTimeout(() => no(new Error('Firefox did not start')), 60_000);
		firefox.on('error', no);
		firefox.stderr.on('data', (data) => {
			const found = /WebDriver BiDi listening on (ws:\/\/\S+)/.exec(String(data));
			if (found) (clearTimeout(timer), ok(found[1]));
		});
	});
	const ws = new WebSocket(`${endpoint}/session`);
	await new Promise((ok, no) => ((ws.onopen = ok), (ws.onerror = () => no(new Error('no BiDi connection')))));
	let id = 0;
	const waiting = new Map();
	ws.onmessage = ({ data }) => {
		const message = JSON.parse(data);
		const promise = waiting.get(message.id);
		if (!promise) return;
		waiting.delete(message.id);
		message.type === 'error' ? promise[1](new Error(`${message.error}: ${message.message}`)) : promise[0](message.result);
	};
	const send = (method, params = {}) => new Promise((ok, no) => (waiting.set(++id, [ok, no]), ws.send(JSON.stringify({ id, method, params }))));
	await send('session.new', { capabilities: {} });
	// A tab of our own: the first tab of a new profile can be a browser page, which BiDi may not navigate.
	const { context } = await send('browsingContext.create', { type: 'tab' });
	const run = (expression) => send('script.evaluate', { expression, target: { context }, awaitPromise: true });
	const shot = async (url, width, height, prepare = 'true') => {
		await send('browsingContext.setViewport', { context, viewport: { width, height }, devicePixelRatio: 2.4 });
		await send('browsingContext.navigate', { context, url, wait: 'complete' });
		await run(prepare);
		await run('(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); await new Promise((r) => setTimeout(r, 600)); })()');
		const { data } = await send('browsingContext.captureScreenshot', { context, origin: 'viewport' });
		return Buffer.from(data, 'base64');
	};

	await mkdir(inRoot('public/prestadores/ampliado/'), { recursive: true });
	for (const name of Object.keys(all).filter((n) => n.includes(only))) {
		if (name === 'trabalho-torre-z') {
			// The first screen of the calculator on a 1440 px computer: menu, floor plan and the estimate the
			// calculator itself fills in after the "Básico" package is chosen. No provider, photo of people or
			// phone number there. The cookie notice is refused, as a visitor would.
			torreZShot = await shot(TORREZ_URL, 1440, 857, `(async () => {
				[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Recusar')?.click();
				document.querySelector('[data-pacote="basico"]').click();
				await new Promise((r) => setTimeout(r, 900));
				scrollTo(0, 0);
			})()`);
		}
		const png = await shot(`${local}/${name}`, 1000, 625);
		const file = `public/prestadores/${name}`;
		const full = await sharp(png).resize(1200, 750).webp({ quality: 82 }).toBuffer();
		await writeFile(inRoot(`${file}.webp`), full);
		const small = await sharp(png).resize(400, 250).webp({ quality: 80 }).toBuffer();
		await writeFile(inRoot(`${file}-400.webp`), small);
		const large = await sharp(png).resize(2400, 1500).webp({ quality: 80 }).toBuffer();
		await writeFile(inRoot(`public/prestadores/ampliado/${name}.webp`), large);
		console.log(`${file}.webp ${Math.round(full.length / 1024)} KB, -400 ${Math.round(small.length / 1024)} KB, ampliado ${Math.round(large.length / 1024)} KB`);
	}
	await send('session.end').catch(() => {});
	ws.close();
} finally {
	server.close();
	if (firefox.exitCode === null) {
		firefox.kill();
		await new Promise((ok) => firefox.once('exit', ok));
	}
	await rm(profile, { recursive: true, force: true }).catch(() => {});
}
