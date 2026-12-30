"use client";

import { useEffect, useRef, type CSSProperties } from 'react';
import './IntroType.scss';

const LINES = ['화면 너머의', '구조를 봅니다'];

/* 조판과 겹을 각각 보여 주는 시간(초) */
const TURN_SECONDS = 120;

/* 조판의 시간(ms): 한 글자가 변하는 시간, 다음 글자까지의 간격, 굵게 · 얇게 머무는 시간 */
const SPEC_TIME = { change: 1700, gap: 190, bold: 700, thin: 8000 };
/* 겹이 펼쳐지고 접히는 시간(ms) */
const OPEN_TIME = 2200;

/* 뒤에서부터 그리는 윤곽 */
const LAYERS = [7, 6, 5, 4, 3, 2, 1];

const easeInOut = (t: number) => {
	const x = Math.min(Math.max(t, 0), 1);
	return x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
};

const isSpace = (char: string) => char === ' ';

/**
 * 첫 화면 문장. 조판과 겹을 번갈아 보여 줌
 * - 조판: 글자가 하나씩 얇아졌다가 다시 굵어지고, 칸과 굵기 값이 보임
 * - 겹: 굵어진 문장 뒤로 같은 문장의 윤곽이 펼쳐짐
 */
export default function IntroType({ turnSeconds = TURN_SECONDS }: { turnSeconds?: number }) {
	const rootRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const root = rootRef.current;
		const area = root?.closest('section');
		if (!root || !area) return;
		if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

		const chars = [...root.querySelectorAll<HTMLElement>('.front .char:not(.space)')];
		const labels = chars.map(char => char.querySelector('small')!);
		const pull = chars.map(() => 0); // 글자마다 마우스에 끌리는 정도 (0 ~ 1)
		const shift = { x: .05, y: -.05 };
		let pointer: { x: number; y: number } | null = null;

		const { change, gap, bold, thin } = SPEC_TIME;
		const wave = change + gap * (chars.length - 1);
		const loosenAt = bold + wave + thin;
		const loop = loosenAt + wave;
		// 조판은 모두 굵어진 순간에 끝나도록 바퀴 수로 맞춤
		const specTime = Math.max(1, Math.round(turnSeconds * 1000 / loop)) * loop;
		const layerTime = Math.max(turnSeconds * 1000, OPEN_TIME * 2);

		const drawSpec = (time: number) => {
			const t = time % loop;
			const size = parseFloat(getComputedStyle(root).fontSize);
			const boxes = pointer ? chars.map(char => char.getBoundingClientRect()) : [];

			chars.forEach((char, i) => {
				const settled = easeInOut((t - bold - gap * i) / change);
				const loosened = easeInOut((t - loosenAt - gap * i) / change);

				let near = 0;
				if (pointer) {
					const x = (boxes[i].left + boxes[i].width / 2 - pointer.x) / size;
					const y = (boxes[i].top + boxes[i].height / 2 - pointer.y) / size;
					near = Math.exp(-(x * x + y * y) / .7);
				}
				pull[i] += (near - pull[i]) * .07;

				const amount = (settled - loosened) * (1 - pull[i] * .75); // 0 굵음, 1 얇음
				const weight = Math.round(900 - 855 * amount);
				char.style.setProperty('--weight', String(weight));
				char.style.setProperty('--width', `${(.98 - .18 * amount).toFixed(3)}em`);
				labels[i].textContent = String(weight);
			});
		};

		const drawLayers = (time: number) => {
			const open = easeInOut(time / OPEN_TIME) - easeInOut((time - layerTime + OPEN_TIME) / OPEN_TIME);
			const target = pointer
				? { x: (.5 - pointer.x / window.innerWidth) * .16, y: (.5 - pointer.y / window.innerHeight) * .14 }
				: { x: .055 * Math.cos(time / 3400), y: -.05 + .02 * Math.sin(time / 2600) };
			shift.x += (target.x - shift.x) * .05;
			shift.y += (target.y - shift.y) * .05;

			root.style.setProperty('--dx', `${shift.x * open}em`);
			root.style.setProperty('--dy', `${shift.y * open}em`);
			root.style.setProperty('--open', String(Math.min(1, open * 3)));
			root.style.setProperty('--weight', String(Math.round(900 - 100 * open)));
			root.style.setProperty('--width', `${.98 - .11 * open}em`);
		};

		let frame = 0;
		let elapsed = 0;
		let last = 0;
		let mode = '';
		const tick = (now: number) => {
			elapsed += last ? now - last : 0;
			last = now;
			const t = elapsed % (specTime + layerTime);
			const nextMode = t < specTime ? 'spec' : 'layers';
			if (nextMode !== mode) {
				mode = nextMode;
				root.dataset.mode = mode;
				// 겹에서는 앞뒤 글자가 같은 값을 쓰도록 글자별 값을 비움
				chars.forEach(char => {
					char.style.removeProperty('--weight');
					char.style.removeProperty('--width');
				});
				pull.fill(0);
			}
			if (mode === 'spec') drawSpec(t);
			else drawLayers(t - specTime);
			frame = requestAnimationFrame(tick);
		};

		// 화면에 보이는 동안에만 움직임
		const observer = new IntersectionObserver(([entry]) => {
			cancelAnimationFrame(frame);
			last = 0;
			if (entry.isIntersecting) frame = requestAnimationFrame(tick);
		});
		observer.observe(root);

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
	}, [turnSeconds]);

	const renderLines = (withLabel: boolean) => LINES.map(line => (
		<span className="line" key={line}>
			{[...line].map((char, i) => (
				<span className={isSpace(char) ? 'char space' : 'char'} key={i}>
					{isSpace(char) ? '\u00a0' : char}
					{withLabel && !isSpace(char) && <small>900</small>}
				</span>
			))}
		</span>
	));

	return (
		<div className="intro-type" data-mode="spec" ref={rootRef}>
			<h2 aria-label={LINES.join(' ')}>
				{LAYERS.map(depth => (
					<span className="layer" key={depth} style={{ '--depth': depth } as CSSProperties} aria-hidden="true">{renderLines(false)}</span>
				))}
				<span className="front" aria-hidden="true">{renderLines(true)}</span>
			</h2>
			<dl aria-hidden="true">
				<div><dt>font-family</dt><dd>Pretendard Variable</dd></div>
				<div><dt>font-weight</dt><dd>45 – 900</dd></div>
				<div><dt>line-height</dt><dd>1.2</dd></div>
			</dl>
		</div>
	);
}
