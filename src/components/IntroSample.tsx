"use client";

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import './IntroSample.scss';

const TYPES = [
	{ id: '1', label: '굵기', Hero: WeightHero },
	{ id: '2', label: '교정', Hero: ProofHero },
	{ id: '3', label: '조판', Hero: SpecHero },
	{ id: '4', label: '세로쓰기', Hero: VerticalHero },
];

const order = (n: number) => ({ '--order': n }) as CSSProperties;

/** 글자를 한 자씩 나눔 (띄어쓰기는 .space) */
function Chars({ text, start = 0 }: { text: string; start?: number }) {
	return [...text].map((char, i) => (
		<span key={i} className={char === ' ' ? 'char space' : 'char'} style={order(start + i)}>{char === ' ' ? '\u00a0' : char}</span>
	));
}

const canMove = () => window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

/** 1. 굵기: 가장 얇은 글자가 마우스 가까이에서만 굵어짐. 마우스가 없으면 굵은 부분이 천천히 지나감 */
function WeightHero() {
	const ref = useRef<HTMLHeadingElement>(null);

	useEffect(() => {
		const root = ref.current;
		if (!root) return;
		const chars = [...root.querySelectorAll<HTMLElement>('.char:not(.space)')];
		if (!canMove()) return;

		const weights = chars.map(() => 45);
		let pointer: { x: number; y: number } | null = null;
		let frame = 0;
		let visible = true;
		const started = performance.now();

		const draw = (now: number) => {
			const size = parseFloat(getComputedStyle(root).fontSize);
			const centers = chars.map(char => {
				const box = char.getBoundingClientRect();
				return [box.left + box.width / 2, box.top + box.height / 2];
			});
			// 마우스가 없을 때: 굵은 부분이 첫 글자에서 끝 글자로 지나감
			const step = ((now - started) / 420) % (chars.length + 8) - 2;

			chars.forEach((char, i) => {
				const distance = pointer
					? Math.hypot(centers[i][0] - pointer.x, centers[i][1] - pointer.y) / size
					: Math.abs(i - step) * .8;
				const target = 45 + 755 * Math.exp(-(distance * distance) / 1.1);
				weights[i] += (target - weights[i]) * .09;
				char.style.fontWeight = String(Math.round(weights[i]));
			});
			frame = requestAnimationFrame(draw);
		};

		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting === visible && frame) return;
			visible = entry.isIntersecting;
			cancelAnimationFrame(frame);
			if (visible) frame = requestAnimationFrame(draw);
		});
		observer.observe(root);

		const area = root.closest('section')!;
		const handleMove = (e: PointerEvent) => {
			if (e.pointerType === 'mouse') pointer = { x: e.clientX, y: e.clientY };
		};
		const handleLeave = () => { pointer = null; };
		area.addEventListener('pointermove', handleMove);
		area.addEventListener('pointerleave', handleLeave);
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			area.removeEventListener('pointermove', handleMove);
			area.removeEventListener('pointerleave', handleLeave);
		};
	}, []);

	return (
		<h2 className="weight" aria-label="잘 읽히는 화면을 만듭니다" ref={ref}>
			<span className="line" aria-hidden="true"><Chars text="잘 읽히는" /></span>
			<span className="line" aria-hidden="true"><Chars text="화면을" start={5} /></span>
			<span className="line" aria-hidden="true"><Chars text="만듭니다" start={8} /><i className="period"></i></span>
		</h2>
	);
}

/** 2. 교정: 초고의 낱말을 지우고 고쳐 씀 */
function ProofHero() {
	return (
		<h2 className="proof" aria-label="잘 읽히는 화면을 만듭니다">
			<span className="line" aria-hidden="true">
				<span className="deleted">
					<Chars text="예쁜" />
					<svg className="delete-mark" viewBox="0 0 230 120"><path pathLength="1" d="M2 66C50 56 118 62 176 52c30-5 44-34 24-40-20-5-26 26-6 46 9 9 20 13 32 12" /></svg>
					<span className="inserted"><Chars text="잘 읽히는" /></span>
					<svg className="insert-mark" viewBox="0 0 40 30"><path pathLength="1" d="M2 2 20 28 38 2" /></svg>
				</span>
				<Chars text="화면을" />
			</span>
			<span className="line" aria-hidden="true"><Chars text="만듭니다" /><i className="period"></i></span>
		</h2>
	);
}

/** 3. 조판: 굵고 벌어진 글자가 값에 맞춰 정리되고, 안내선과 값이 그대로 보임 */
function SpecHero() {
	const ref = useRef<HTMLDivElement>(null);
	const [spec, setSpec] = useState({ weight: 45, track: -.05 });

	useEffect(() => {
		if (!canMove()) return;
		let frame = 0;
		const started = performance.now();
		const draw = (now: number) => {
			const t = Math.min(Math.max((now - started - 500) / 2200, 0), 1);
			const ease = t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
			setSpec({ weight: Math.round(900 - 855 * ease), track: Math.round((.06 - .11 * ease) * 1000) / 1000 });
			if (t < 1) frame = requestAnimationFrame(draw);
		};
		frame = requestAnimationFrame(draw);

		// 마우스를 따라다니는 기준선
		const root = ref.current!;
		const area = root.closest('section')!;
		const handleMove = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') return;
			const box = root.getBoundingClientRect();
			root.style.setProperty('--px', `${e.clientX - box.left}px`);
			root.style.setProperty('--py', `${e.clientY - box.top}px`);
			root.classList.add('is-pointing');
		};
		const handleLeave = () => root.classList.remove('is-pointing');
		area.addEventListener('pointermove', handleMove);
		area.addEventListener('pointerleave', handleLeave);
		return () => {
			cancelAnimationFrame(frame);
			area.removeEventListener('pointermove', handleMove);
			area.removeEventListener('pointerleave', handleLeave);
		};
	}, []);

	return (
		<div className="spec" ref={ref} style={{ '--weight': spec.weight, '--track': `${spec.track}em` } as CSSProperties}>
			<h2 aria-label="잘 읽히는 화면을 만듭니다">
				<span className="line" aria-hidden="true"><Chars text="잘 읽히는" /></span>
				<span className="line" aria-hidden="true"><Chars text="화면을 만듭니다" /></span>
			</h2>
			<dl aria-hidden="true">
				<div><dt>font-weight</dt><dd>{spec.weight}</dd></div>
				<div><dt>letter-spacing</dt><dd>{spec.track.toFixed(3)}em</dd></div>
				<div><dt>line-height</dt><dd>1.2</dd></div>
			</dl>
			<i className="cross-x"></i>
			<i className="cross-y"></i>
		</div>
	);
}

/** 4. 세로쓰기: 책장처럼 오른쪽에서 왼쪽으로 */
function VerticalHero() {
	return (
		<h2 className="vertical" aria-label="잘 읽히는 화면을 만듭니다">
			<span className="line" aria-hidden="true"><Chars text="잘 읽히는" /></span>
			<span className="line" aria-hidden="true"><Chars text="화면을" start={6} /></span>
			<span className="line" aria-hidden="true"><Chars text="만듭니다" start={10} /><i className="period"></i></span>
		</h2>
	);
}

/** 첫 화면 시안 비교용. 하나로 정해지면 고른 것만 남기고 전환 버튼은 지울 것 */
export default function IntroSample({ initial }: { initial: string }) {
	const [type, setType] = useState(TYPES.some(t => t.id === initial) ? initial : '1');
	const [replay, setReplay] = useState(0);
	const { Hero } = TYPES.find(t => t.id === type)!;

	const select = (id: string) => {
		setType(id);
		setReplay(n => n + 1);
		// 새로고침하거나 링크를 보내도 같은 시안이 열리도록
		const url = new URL(window.location.href);
		url.searchParams.set('intro', id);
		window.history.replaceState(window.history.state, '', url);
	};

	return (
		<>
			<div className={`intro-hero type-${type}`}>
				<Hero key={`${type}-${replay}`} />
			</div>

			<div className="sample-switch" role="group" aria-label="첫 화면 시안 바꾸기">
				{TYPES.map(({ id, label }) => (
					<button key={id} type="button" aria-pressed={type === id} onClick={() => select(id)}>{label}</button>
				))}
				<button type="button" onClick={() => setReplay(n => n + 1)}>다시 재생</button>
			</div>
		</>
	);
}
