"use client";

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import './IntroSample.scss';

const PATHS = {
	ㅂ: { w: 190, h: 190, d: 'M0 0h50v64h90V0h50v190H0V0Zm50 108v38h90v-38H50Z' },
	ㅏ: { w: 100, h: 210, d: 'M0 0h50v80h50v50h-50v80H0V0Z' },
	ㄱ: { w: 230, h: 120, d: 'M0 0h230v120h-50V50H0V0Z' },
	ㅁ: { w: 190, h: 190, d: 'M0 0h190v190H0V0Zm50 50v90h90V50H50Z' },
	ㅣ: { w: 50, h: 210, d: 'M0 0h50v210H0V0Z' },
	ㄴ: { w: 230, h: 120, d: 'M0 0h50v70h180v50H0V0Z' },
	ㅎ: { w: 190, h: 196, d: 'M0 0h190v44H0V0Zm95 56a70 70 0 1 1 0 140 70 70 0 0 1 0-140Zm0 44a26 26 0 1 0 0 52 26 26 0 0 0 0-52Z' },
	ㅡ: { w: 220, h: 50, d: 'M0 0h220v50H0V0Z' },
} as const;

type Jamo = keyof typeof PATHS;

/* 떠 있는 자모: 가운데 좌표, 크기, 기울기, 마우스를 따라가는 정도, 색 */
const SHAPES: { jamo: Jamo; x: number; y: number; scale: number; tilt: number; depth: number; tone: 'dark' | 'mid' | 'pale' }[] = [
	{ jamo: 'ㅂ', x: 150, y: 130, scale: .62, tilt: -14, depth: 34, tone: 'dark' },
	{ jamo: 'ㅏ', x: 370, y: 80, scale: .5, tilt: 24, depth: -18, tone: 'mid' },
	{ jamo: 'ㄱ', x: 530, y: 175, scale: .62, tilt: 0, depth: 26, tone: 'dark' },
	{ jamo: 'ㅁ', x: 305, y: 335, scale: .72, tilt: 18, depth: -14, tone: 'pale' },
	{ jamo: 'ㅣ', x: 85, y: 345, scale: .62, tilt: 62, depth: 40, tone: 'dark' },
	{ jamo: 'ㄴ', x: 545, y: 335, scale: .6, tilt: -28, depth: -24, tone: 'mid' },
	{ jamo: 'ㅎ', x: 470, y: 515, scale: .72, tilt: 12, depth: 30, tone: 'dark' },
	{ jamo: 'ㅡ', x: 190, y: 540, scale: .6, tilt: -8, depth: -20, tone: 'pale' },
];

/* 이름을 풀어 쓴 줄: 왼쪽 위 좌표 */
const LETTERS: [Jamo, number, number][] = [
	['ㅂ', 0, 0], ['ㅏ', 280, 0], ['ㄱ', 470, 0], ['ㅁ', 790, 0], ['ㅣ', 1070, 0], ['ㄴ', 1210, 0], ['ㅎ', 1530, 62], ['ㅡ', 1810, 155], ['ㅣ', 2060, 0],
];

const TYPES = [
	{ id: '1', label: '1 문장', lines: ['구조를 설계하고', '화면으로 완성합니다'] },
	{ id: '2', label: '2 자모 조형', lines: ['디자인과', '퍼블리싱 사이'] },
	{ id: '3', label: '1 + 2', lines: ['구조를 설계하고', '화면으로 완성합니다'] },
];

function SpelledName() {
	return (
		<svg className="spelled-name" viewBox="0 0 2110 260" role="img" aria-label="박민희">
			{LETTERS.map(([jamo, x, y], i) => (
				<g key={i} transform={`translate(${x} ${y})`}>
					<path style={{ '--order': i } as CSSProperties} d={PATHS[jamo].d} fillRule="evenodd" />
				</g>
			))}
			<circle cx="1625" cy="25" r="25" />
		</svg>
	);
}

function Shapes() {
	return (
		<svg className="shapes" viewBox="0 0 640 640" aria-hidden="true">
			{SHAPES.map(({ jamo, x, y, scale, tilt, depth, tone }, i) => (
				<g key={jamo} transform={`translate(${x} ${y})`}>
					<g className="depth" style={{ '--depth': depth, '--order': i } as CSSProperties}>
						<g className="enter">
							<g className="float">
								<path
									className={tone}
									transform={`rotate(${tilt}) scale(${scale}) translate(${-PATHS[jamo].w / 2} ${-PATHS[jamo].h / 2})`}
									d={PATHS[jamo].d}
									fillRule="evenodd"
								/>
							</g>
						</g>
					</g>
				</g>
			))}
			<g className="depth" style={{ '--depth': 60, '--order': 9 } as CSSProperties}>
				<circle cx="298" cy="196" r="23" />
			</g>
		</svg>
	);
}

/** 첫 화면 시안 비교용. 하나로 정해지면 고른 것만 남기고 전환 버튼은 지울 것 */
export default function IntroSample({ initial }: { initial: string }) {
	const [type, setType] = useState(TYPES.some(t => t.id === initial) ? initial : '1');
	const [replay, setReplay] = useState(0);
	const rootRef = useRef<HTMLDivElement>(null);
	const { lines } = TYPES.find(t => t.id === type)!;

	// 마우스 위치에 따라 조각이 조금씩 다르게 움직임
	useEffect(() => {
		const root = rootRef.current;
		const area = root?.closest('section');
		if (!root || !area) return;
		if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;

		const handleMove = (e: PointerEvent) => {
			root.style.setProperty('--mx', String(e.clientX / window.innerWidth - .5));
			root.style.setProperty('--my', String(e.clientY / window.innerHeight - .5));
		};
		area.addEventListener('pointermove', handleMove);
		return () => area.removeEventListener('pointermove', handleMove);
	}, []);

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
			<div className={`intro-hero type-${type}`} ref={rootRef}>
				<div className="hero-inner" key={`${type}-${replay}`}>
					<div className="hero-copy">
						{type === '1' && <SpelledName />}
						<h2 className="sentence" aria-label={lines.join(' ')}>
							{lines.map((line, i) => (
								<span className="line" key={line} aria-hidden="true">
									<span style={{ '--order': i } as CSSProperties}>
										{line}
										{type !== '2' && i === lines.length - 1 && <i className="period"></i>}
									</span>
								</span>
							))}
						</h2>
					</div>
					{type !== '1' && <Shapes />}
				</div>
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
