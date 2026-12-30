"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import './IntroSample.scss';

type Copy = [string, string];

const COPIES: Copy[] = [
	['화면 너머의', '구조를 봅니다'],
	['볼 줄 아는 눈', '만들 줄 아는 손'],
];

const TYPES = [
	{ id: '1', label: '조판', Hero: SpecHero },
	{ id: '2', label: '그리드', Hero: GridHero },
	{ id: '3', label: '겹', Hero: LayerHero },
	{ id: '4', label: '글자밭', Hero: FieldHero },
	{ id: '5', label: '안목', Hero: LensHero },
];

const order = (n: number) => ({ '--order': n }) as CSSProperties;

/** 글자를 한 자씩 나눔 (띄어쓰기는 .space) */
function Chars({ text, start = 0 }: { text: string; start?: number }) {
	return [...text].map((char, i) => (
		<span key={i} className={char === ' ' ? 'char space' : 'char'} style={order(start + i)}>{char === ' ' ? '\u00a0' : char}</span>
	));
}

/** 화면에 보이는 동안에만 매 프레임 draw(지난 시간 ms)를 실행. 모션 줄이기 설정이면 실행하지 않음 */
function useFrame(ref: RefObject<HTMLElement | null>, draw: (elapsed: number) => void) {
	const drawRef = useRef(draw);
	useEffect(() => { drawRef.current = draw; });

	useEffect(() => {
		const root = ref.current;
		if (!root || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

		let frame = 0;
		let elapsed = 0;
		let last = 0;
		const tick = (now: number) => {
			elapsed += last ? now - last : 0;
			last = now;
			drawRef.current(elapsed);
			frame = requestAnimationFrame(tick);
		};
		const observer = new IntersectionObserver(([entry]) => {
			cancelAnimationFrame(frame);
			last = 0;
			if (entry.isIntersecting) frame = requestAnimationFrame(tick);
		});
		observer.observe(root);
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
		};
	}, [ref]);
}

/** 첫 화면 안에서의 마우스 위치 (없으면 null) */
function usePointer(ref: RefObject<HTMLElement | null>, onChange: (point: { x: number; y: number } | null) => void) {
	const handlerRef = useRef(onChange);
	useEffect(() => { handlerRef.current = onChange; });

	useEffect(() => {
		const area = ref.current?.closest('section');
		if (!area) return;
		const handleMove = (e: PointerEvent) => {
			if (e.pointerType === 'mouse') handlerRef.current({ x: e.clientX, y: e.clientY });
		};
		const handleLeave = () => handlerRef.current(null);
		area.addEventListener('pointermove', handleMove);
		area.addEventListener('pointerleave', handleLeave);
		return () => {
			area.removeEventListener('pointermove', handleMove);
			area.removeEventListener('pointerleave', handleLeave);
		};
	}, [ref]);
}

const easeInOut = (t: number) => {
	const x = Math.min(Math.max(t, 0), 1);
	return x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
};

/* 조판 시안의 시간(ms): 한 글자가 변하는 시간, 다음 글자까지의 간격, 굵게 · 얇게 머무는 시간 */
const SPEC_TIME = { change: 1700, gap: 190, bold: 700, thin: 8000 };

/** 1. 조판: 글자가 하나씩 차례로 얇아졌다가 다시 굵어지고, 칸 너비도 함께 늘고 줆 */
function SpecHero({ copy }: { copy: Copy }) {
	const ref = useRef<HTMLDivElement>(null);
	const pointer = useRef<{ x: number; y: number } | null>(null);
	const pull = useRef<number[]>([]); // 글자마다 마우스에 끌리는 정도 (0 ~ 1)

	useFrame(ref, elapsed => {
		const root = ref.current!;
		const chars = [...root.querySelectorAll<HTMLElement>('.char:not(.space)')];
		const { change, gap, bold, thin } = SPEC_TIME;
		const wave = change + gap * (chars.length - 1);
		const loosenAt = bold + wave + thin;
		const t = elapsed % (loosenAt + wave);
		const size = parseFloat(getComputedStyle(root.querySelector('h2')!).fontSize);
		const boxes = pointer.current ? chars.map(char => char.getBoundingClientRect()) : [];

		chars.forEach((char, i) => {
			const settled = easeInOut((t - bold - gap * i) / change);
			const loosened = easeInOut((t - loosenAt - gap * i) / change);

			// 마우스 가까이 있는 글자는 부드럽게 굵어짐
			let near = 0;
			if (pointer.current) {
				const x = (boxes[i].left + boxes[i].width / 2 - pointer.current.x) / size;
				const y = (boxes[i].top + boxes[i].height / 2 - pointer.current.y) / size;
				near = Math.exp(-(x * x + y * y) / .7);
			}
			pull.current[i] = (pull.current[i] ?? 0) + (near - (pull.current[i] ?? 0)) * .07;

			const amount = (settled - loosened) * (1 - pull.current[i] * .75); // 0 굵음, 1 얇음
			const weight = Math.round(900 - 855 * amount);
			char.style.setProperty('--weight', String(weight));
			char.style.setProperty('--width', `${(.98 - .18 * amount).toFixed(3)}em`);
			char.lastElementChild!.textContent = String(weight);
		});
	});

	usePointer(ref, point => { pointer.current = point; });

	return (
		<div className="spec" ref={ref}>
			<h2 aria-label={copy.join(' ')}>
				{copy.map(line => (
					<span className="line" key={line} aria-hidden="true">
						{[...line].map((char, i) => char === ' '
							? <span className="char space" key={i}>&nbsp;</span>
							: <span className="char" key={i}>{char}<small>900</small></span>
						)}
					</span>
				))}
			</h2>
			<dl aria-hidden="true">
				<div><dt>font-family</dt><dd>Pretendard Variable</dd></div>
				<div><dt>font-weight</dt><dd>45 – 900</dd></div>
				<div><dt>line-height</dt><dd>1.2</dd></div>
			</dl>
		</div>
	);
}

/* 그리드 시안의 낱말 배치: [칸, 줄, 크기]. 어느 배치에서도 왼쪽 위부터 순서대로 읽힘 */
type Cell = [number, number, number];
interface GridPlan {
	words: string[];
	wide: Cell[][];   // 6칸 4줄
	narrow: Cell[][]; // 6칸 6줄 (모바일)
}

const GRID_PLANS: GridPlan[] = [
	{
		words: ['화면', '너머의', '구조를', '봅니다'],
		wide: [
			[[0, 0, 2], [2, 1, 1], [2, 2, 2], [5, 3, .75]],
			[[0, 0, 1], [1, 0, 1], [0, 1, 3], [4, 3, 1]],
			[[0, 0, 1], [0, 1, 1], [2, 1, 1], [2, 2, 2]],
		],
		narrow: [
			[[0, 0, 2], [3, 1, 1], [0, 2, 2], [3, 4, 1]],
			[[0, 0, 1], [2, 0, 1], [0, 1, 2], [1, 3, 2]],
			[[0, 0, 1], [0, 1, 1], [2, 2, 1], [1, 3, 2]],
		],
	},
	{
		words: ['볼 줄 아는', '눈', '만들 줄 아는', '손'],
		wide: [
			[[0, 0, 1], [2, 0, 2], [2, 2, 1], [5, 2, 2]],
			[[0, 0, 1], [0, 1, 3], [3, 0, 1], [3, 1, 3]],
			[[0, 0, 1], [2, 0, 2], [0, 2, 1], [3, 1, 3]],
		],
		narrow: [
			[[0, 0, 1], [4, 0, 2], [0, 3, 1], [4, 3, 2]],
			[[0, 0, 1], [0, 1, 2], [1, 3, 1], [3, 4, 2]],
			[[0, 0, 1], [3, 1, 2], [0, 3, 1], [3, 4, 2]],
		],
	},
];

/** 2. 그리드: 같은 낱말이 칸에 맞춰 크기와 자리를 바꿔 가며 다시 조판됨 */
function GridHero({ copy }: { copy: Copy }) {
	const ref = useRef<HTMLHeadingElement>(null);
	const [step, setStep] = useState(0);
	const { words, wide, narrow } = GRID_PLANS[COPIES.indexOf(copy)];
	useFrame(ref, elapsed => setStep(Math.floor((elapsed + 1500) / 6500) % wide.length));

	return (
		<h2 className="grid-type" aria-label={copy.join(' ')} ref={ref}>
			{words.map((word, i) => {
				const [col, row, size] = wide[step][i];
				const [narrowCol, narrowRow, narrowSize] = narrow[step][i];
				return (
					<span
						key={word}
						aria-hidden="true"
						style={{
							'--order': i,
							'--col': col, '--row': row, '--size': size,
							'--n-col': narrowCol, '--n-row': narrowRow, '--n-size': narrowSize,
							'--weight': size >= 2 ? 45 : 300, '--n-weight': narrowSize >= 2 ? 45 : 300,
						} as CSSProperties}
					>
						<Chars text={word} />
					</span>
				);
			})}
		</h2>
	);
}

const LAYERS = [7, 6, 5, 4, 3, 2, 1, 0];

/** 3. 겹: 문장 뒤로 같은 문장의 윤곽이 겹겹이 이어짐. 보는 방향(마우스)에 따라 깊이가 달라짐 */
function LayerHero({ copy }: { copy: Copy }) {
	const ref = useRef<HTMLHeadingElement>(null);
	const pointer = useRef<{ x: number; y: number } | null>(null);
	const shift = useRef({ x: 0, y: 0 });
	usePointer(ref, point => { pointer.current = point; });

	useFrame(ref, elapsed => {
		const target = pointer.current
			? { x: (.5 - pointer.current.x / window.innerWidth) * .16, y: (.5 - pointer.current.y / window.innerHeight) * .14 }
			: { x: .055 * Math.cos(elapsed / 3400), y: -.05 + .02 * Math.sin(elapsed / 2600) };
		shift.current.x += (target.x - shift.current.x) * .05;
		shift.current.y += (target.y - shift.current.y) * .05;
		ref.current!.style.setProperty('--dx', `${shift.current.x}em`);
		ref.current!.style.setProperty('--dy', `${shift.current.y}em`);
	});

	return (
		<h2 className="layers" aria-label={copy.join(' ')} ref={ref}>
			{LAYERS.map(depth => (
				<span className={depth ? 'layer' : 'layer front'} key={depth} style={{ '--depth': depth } as CSSProperties} aria-hidden="true">
					{copy.map(line => <span className="line" key={line}><Chars text={line} /></span>)}
				</span>
			))}
		</h2>
	);
}

/* 글자밭 시안에서 떠오르는 낱말과 자리 (0 왼쪽 ~ 1 오른쪽) */
const FIELD_WORDS: [string, number][][] = [
	[['화면', 0], ['구조', 1]],
	[['눈', .12], ['손', .88]],
];
const FIELD_TIME = { hold: 6500, change: 1300, spread: 1700 };

/** 4. 글자밭: 작은 문장이 빼곡한 가운데, 글자 굵기만으로 큰 낱말이 떠오름 */
function FieldHero({ copy }: { copy: Copy }) {
	const ref = useRef<HTMLHeadingElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const field = useRef<{ cols: number; rows: number; cell: number; masks: Float32Array[] } | null>(null);
	const painted = useRef('');

	// 큰 낱말을 칸 수만큼 줄여 그려, 칸마다 획이 얼마나 지나가는지 계산
	useEffect(() => {
		const root = ref.current!;
		const canvas = canvasRef.current!;
		const family = '"Pretendard Variable", Pretendard, sans-serif';
		const text = copy.join('').replaceAll(' ', ''); // 큰 낱말의 획이 끊기지 않게 띄어쓰기 없이

		const build = () => {
			const { width, height } = root.getBoundingClientRect();
			if (!width || !height) return;
			const cell = Math.max(10, Math.min(18, width / 80));
			const cols = Math.floor(width / cell);
			const rows = Math.floor(height / cell);
			const ratio = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = Math.round(width * ratio);
			canvas.height = Math.round(height * ratio);
			canvas.getContext('2d')!.setTransform(ratio, 0, 0, ratio, 0, 0);

			const narrow = width < 600;
			const masks = FIELD_WORDS[COPIES.indexOf(copy)].map(([word, position]) => {
				const scale = 4;
				const sample = document.createElement('canvas');
				sample.width = cols * scale;
				sample.height = rows * scale;
				const ctx = sample.getContext('2d', { willReadFrequently: true })!;
				// 좁은 화면에서는 두 글자를 위아래로
				const lines = narrow ? [...word] : [word];
				let size = sample.height / lines.length * 1.04;
				ctx.font = `800 ${size}px ${family}`;
				size *= Math.min(1, sample.width * .98 / ctx.measureText(lines[0]).width);
				ctx.font = `800 ${size}px ${family}`;
				ctx.textBaseline = 'middle';
				lines.forEach((line, i) => {
					const free = sample.width - ctx.measureText(line).width;
					ctx.fillText(line, free * (narrow ? .5 : position), sample.height * (i + .54) / lines.length);
				});
				const pixels = ctx.getImageData(0, 0, sample.width, sample.height).data;
				const mask = new Float32Array(cols * rows);
				for (let y = 0; y < sample.height; y++) {
					for (let x = 0; x < sample.width; x++) {
						mask[Math.floor(y / scale) * cols + Math.floor(x / scale)] += pixels[(y * sample.width + x) * 4 + 3] / 255 / scale ** 2;
					}
				}
				return mask.map(value => Math.min(1, Math.max(0, (value - .25) * 2)));
			});
			field.current = { cols, rows, cell, masks };
			painted.current = '';
			paint(0, 1);
		};

		const paint = (index: number, progress: number) => {
			const { cols, rows, cell, masks } = field.current!;
			const ctx = canvas.getContext('2d')!;
			const next = masks[index];
			const before = masks[(index + masks.length - 1) % masks.length];
			const { change, spread } = FIELD_TIME;
			const steps: number[][] = Array.from({ length: 9 }, () => []);

			for (let i = 0; i < cols * rows; i++) {
				const start = (i % cols) / cols * spread;
				const eased = easeInOut((progress * (change + spread) - start) / change);
				steps[Math.round((before[i] + (next[i] - before[i]) * eased) * 8)].push(i);
			}
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';
			steps.forEach((cells, level) => {
				ctx.font = `${200 + level * 87} ${cell * .92}px ${family}`;
				ctx.fillStyle = `hsl(214 33% 15% / ${.3 + level * .0875})`;
				cells.forEach(i => ctx.fillText(text[i % text.length], (i % cols + .5) * cell, (Math.floor(i / cols) + .5) * cell));
			});
		};
		canvas.dataset.ready = '';
		(canvas as HTMLCanvasElement & { paint?: typeof paint }).paint = paint;

		let alive = true;
		Promise.all([200, 900].map(weight => document.fonts.load(`${weight} 40px ${family}`, text))).finally(() => { if (alive) build(); });
		const observer = new ResizeObserver(() => { if (field.current) build(); });
		observer.observe(root);
		return () => {
			alive = false;
			observer.disconnect();
		};
	}, [copy]);

	useFrame(ref, elapsed => {
		const canvas = canvasRef.current as (HTMLCanvasElement & { paint?: (index: number, progress: number) => void }) | null;
		if (!field.current || !canvas?.paint) return;
		const { hold, change, spread } = FIELD_TIME;
		const turn = hold + change + spread;
		const t = elapsed + change + spread; // 첫 낱말이 떠오른 상태에서 시작
		const progress = Math.min(1, t % turn / (change + spread));
		const index = Math.floor(t / turn) % field.current.masks.length;
		const key = `${index}/${progress.toFixed(3)}`;
		if (key === painted.current) return; // 멈춰 있을 때는 다시 그리지 않음
		painted.current = key;
		canvas.paint(index, progress);
	});

	return (
		<h2 className="field" aria-label={copy.join(' ')} ref={ref}>
			<canvas ref={canvasRef} aria-hidden="true"></canvas>
		</h2>
	);
}

/** 5. 안목: 렌즈가 지나가는 자리에서만 글자의 뼈대와 마크업이 보임 */
function LensHero({ copy }: { copy: Copy }) {
	const ref = useRef<HTMLHeadingElement>(null);
	const pointer = useRef<{ x: number; y: number } | null>(null);
	const lens = useRef<{ x: number; y: number } | null>(null);
	usePointer(ref, point => { pointer.current = point; });

	useFrame(ref, elapsed => {
		const root = ref.current!;
		const box = root.getBoundingClientRect();
		const target = pointer.current
			? { x: pointer.current.x - box.left, y: pointer.current.y - box.top }
			// 마우스가 없으면 글줄을 따라 천천히 오감
			: { x: box.width * (.5 - .4 * Math.cos(elapsed / 2600)), y: box.height * (.5 - .24 * Math.cos(elapsed / 5200)) };
		const now = lens.current ??= target;
		now.x += (target.x - now.x) * .08;
		now.y += (target.y - now.y) * .08;
		root.style.setProperty('--lx', `${now.x}px`);
		root.style.setProperty('--ly', `${now.y}px`);
	});

	return (
		<h2 className="lens" aria-label={copy.join(' ')} ref={ref}>
			{copy.map(line => <span className="line" key={line} aria-hidden="true"><Chars text={line} /></span>)}
			<span className="lens-inside" aria-hidden="true">
				{copy.map((line, i) => (
					<span className="line" key={line}>
						<code>{i === 0 ? '<h1>' : '<strong>'}</code>
						<Chars text={line} />
					</span>
				))}
			</span>
			<i className="lens-ring"></i>
		</h2>
	);
}

interface IntroSampleProps {
	initialType: string;
	initialCopy: string;
}

/** 첫 화면 시안 비교용. 하나로 정해지면 고른 것만 남기고 전환 버튼은 지울 것 */
export default function IntroSample({ initialType, initialCopy }: IntroSampleProps) {
	const [type, setType] = useState(TYPES.some(t => t.id === initialType) ? initialType : '1');
	const [copy, setCopy] = useState(COPIES[Number(initialCopy) - 1] ? Number(initialCopy) - 1 : 0);
	const [replay, setReplay] = useState(0);
	const { Hero } = TYPES.find(t => t.id === type)!;

	// 새로고침하거나 링크를 보내도 같은 시안이 열리도록
	const select = (nextType: string, nextCopy: number) => {
		setType(nextType);
		setCopy(nextCopy);
		setReplay(n => n + 1);
		const url = new URL(window.location.href);
		url.searchParams.set('intro', nextType);
		url.searchParams.set('copy', String(nextCopy + 1));
		window.history.replaceState(window.history.state, '', url);
	};

	return (
		<>
			<div className="intro-hero">
				<Hero key={replay} copy={COPIES[copy]} />
			</div>

			<div className="sample-switch">
				<div role="group" aria-label="첫 화면 시안 바꾸기">
					{TYPES.map(({ id, label }) => (
						<button key={id} type="button" aria-pressed={type === id} onClick={() => select(id, copy)}>{label}</button>
					))}
					<button type="button" onClick={() => setReplay(n => n + 1)}>다시 재생</button>
				</div>
				<div role="group" aria-label="문장 바꾸기">
					{COPIES.map((_, i) => (
						<button key={i} type="button" aria-pressed={copy === i} onClick={() => select(type, i)}>문장 {i + 1}</button>
					))}
				</div>
			</div>
		</>
	);
}
