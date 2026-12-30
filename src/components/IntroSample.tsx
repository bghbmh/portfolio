"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import './IntroSample.scss';

type Copy = [string, string];

const COPIES: Copy[] = [
	['화면 너머의', '구조를 봅니다'],
	['볼 줄 아는 눈', '만들 줄 아는 손'],
	['화면을', '한 겹 더 봅니다'],
];

/* hasCopy: 문장을 바꿔 볼 수 있는 시안 */
const TYPES = [
	{ id: '1', label: '조판', Hero: SpecHero, hasCopy: true },
	{ id: '2', label: '안목', Hero: LensHero, hasCopy: true },
	{ id: '3', label: '루비', Hero: RubyHero, hasCopy: false },
	{ id: '4', label: '흩어쓰기', Hero: ScatterHero, hasCopy: false },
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

const easeInOut = (t: number) => (t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

/* 조판 시안의 한 바퀴(ms): 굵게 머묾 > 얇아짐 > 얇게 머묾 > 굵어짐 */
const SPEC_TIME = { bold: 700, settle: 2400, thin: 10000, loosen: 2400 };

/** 1. 조판: 굵고 벌어진 글자가 값에 맞춰 정리되고, 안내선과 값이 그대로 보임 */
function SpecHero({ copy }: { copy: Copy }) {
	const ref = useRef<HTMLDivElement>(null);
	const [amount, setAmount] = useState(1); // 0 굵고 벌어짐, 1 얇고 정리됨

	useFrame(ref, elapsed => {
		const { bold, settle, thin, loosen } = SPEC_TIME;
		const t = elapsed % (bold + settle + thin + loosen);
		if (t < bold) setAmount(0);
		else if (t < bold + settle) setAmount(easeInOut((t - bold) / settle));
		else if (t < bold + settle + thin) setAmount(1);
		else setAmount(1 - easeInOut((t - bold - settle - thin) / loosen));
	});

	// 마우스를 따라다니는 기준선
	usePointer(ref, point => {
		const root = ref.current!;
		root.classList.toggle('is-pointing', Boolean(point));
		if (!point) return;
		const box = root.getBoundingClientRect();
		root.style.setProperty('--px', `${point.x - box.left}px`);
		root.style.setProperty('--py', `${point.y - box.top}px`);
	});

	const weight = Math.round(900 - 855 * amount);
	const track = .06 - .11 * amount;

	return (
		<div className="spec" ref={ref} style={{ '--weight': weight, '--track': `${track}em` } as CSSProperties}>
			<h2 aria-label={copy.join(' ')}>
				{copy.map(line => <span className="line" key={line} aria-hidden="true"><Chars text={line} /></span>)}
			</h2>
			<dl aria-hidden="true">
				<div><dt>font-weight</dt><dd>{weight}</dd></div>
				<div><dt>letter-spacing</dt><dd>{track.toFixed(3)}em</dd></div>
				<div><dt>line-height</dt><dd>1.2</dd></div>
			</dl>
			<i className="cross-x"></i>
			<i className="cross-y"></i>
		</div>
	);
}

/** 2. 안목: 렌즈가 지나가는 자리에서만 글자의 뼈대와 마크업이 보임 */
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

/** 3. 루비: 글자 위에 작은 글씨로 속뜻을 달아 둠 */
function RubyHero() {
	return (
		<h2 className="ruby" aria-label="화면 너머의 구조를 봅니다">
			<span className="line" aria-hidden="true">
				<ruby><Chars text="화면" /><rt style={order(0)}>보이는 것</rt></ruby>
				<Chars text=" 너머의" />
			</span>
			<span className="line" aria-hidden="true">
				<ruby><Chars text="구조" /><rt style={order(1)}>본질</rt></ruby>
				<Chars text="를 " />
				<ruby><Chars text="봅니다" /><rt style={order(2)}>안목</rt></ruby>
			</span>
		</h2>
	);
}

/** 4. 흩어쓰기: 크기와 높낮이를 달리한 글자가 한 방향으로 흘러내림 */
function ScatterHero() {
	return (
		<h2 className="scatter" aria-label="볼 줄 아는 눈 만들 줄 아는 손">
			{[['볼', '줄', '아는', '눈'], ['만들', '줄', '아는', '손']].map((words, row) => (
				<span className="line" key={row} aria-hidden="true">
					{words.map((word, i) => (
						<span key={i} className={i === 3 ? 'big' : 'small'} style={{ '--step': i, '--order': row * 4 + i } as CSSProperties}><span>{word}</span></span>
					))}
				</span>
			))}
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
	const { Hero, hasCopy } = TYPES.find(t => t.id === type)!;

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
				{hasCopy && (
					<div role="group" aria-label="문장 바꾸기">
						{COPIES.map((_, i) => (
							<button key={i} type="button" aria-pressed={copy === i} onClick={() => select(type, i)}>문장 {i + 1}</button>
						))}
					</div>
				)}
			</div>
		</>
	);
}
