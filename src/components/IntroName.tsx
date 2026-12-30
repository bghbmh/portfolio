"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import './IntroName.scss';

interface PieceProps {
	from: [number, number, number]; // 시작 위치 x, y 와 회전 각도
	depth: number;                  // 마우스를 따라 움직이는 정도
	order: number;                  // 맞물리는 순서
	children: ReactNode;
}

/** 자모 조각 하나: 마우스 이동(depth) > 등장(enter) > 혼자 도는 움직임(turn) 순으로 겹쳐 둠 */
function Piece({ from, depth, order, children }: PieceProps) {
	const style = {
		'--x': `${from[0]}px`,
		'--y': `${from[1]}px`,
		'--r': `${from[2]}deg`,
		'--depth': depth,
		'--order': order,
	} as CSSProperties;

	return (
		<g className="depth" style={style}>
			<g className="enter">
				<g className="turn">{children}</g>
			</g>
		</g>
	);
}

export default function IntroName() {
	const rootRef = useRef<HTMLHeadingElement>(null);

	// 마우스 위치에 따라 조각이 조금씩 다르게 움직임
	useEffect(() => {
		const root = rootRef.current;
		if (!root) return;
		if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;

		const area = root.closest('section') ?? root;
		const handleMove = (e: Event) => {
			const { clientX, clientY } = e as PointerEvent;
			root.style.setProperty('--mx', String(clientX / window.innerWidth - .5));
			root.style.setProperty('--my', String(clientY / window.innerHeight - .5));
		};
		area.addEventListener('pointermove', handleMove);
		return () => area.removeEventListener('pointermove', handleMove);
	}, []);

	return (
		<h2 className="intro-name" aria-label="박민희" ref={rootRef}>
			<svg viewBox="0 0 340 360" aria-hidden="true">
				<Piece from={[-160, -120, -90]} depth={14} order={0}>
					<path d="M0 0h50v64h90V0h50v190H0V0Zm50 108v38h90v-38H50Z" fillRule="evenodd" />
				</Piece>
				<Piece from={[180, -220, 0]} depth={-22} order={3}>
					<path d="M240 0h50v80h50v50h-50v80h-50V0Z" />
				</Piece>
				<Piece from={[-60, 240, 180]} depth={30} order={5}>
					<path d="M60 240h230v120h-50v-70H60v-50Z" />
				</Piece>
			</svg>

			<svg viewBox="0 0 290 360" aria-hidden="true">
				<Piece from={[0, -260, 90]} depth={-16} order={1}>
					<path d="M0 0h190v190H0V0Zm50 50v90h90V50H50Z" fillRule="evenodd" />
				</Piece>
				<Piece from={[120, 260, 0]} depth={26} order={4}>
					<path d="M240 0h50v210h-50V0Z" />
				</Piece>
				<Piece from={[-220, 120, -180]} depth={-12} order={6}>
					<path d="M60 240h50v70h180v50H60V240Z" />
				</Piece>
			</svg>

			<svg viewBox="0 0 300 360" aria-hidden="true">
				<Piece from={[160, -80, 180]} depth={18} order={2}>
					<path d="M0 62h190v44H0V62Zm95 56a70 70 0 1 1 0 140 70 70 0 0 1 0-140Zm0 44a26 26 0 1 0 0 52 26 26 0 0 0 0-52Z" fillRule="evenodd" />
				</Piece>
				<Piece from={[200, 200, 90]} depth={-24} order={7}>
					<path d="M0 310h220v50H0v-50Z" />
					<path d="M250 0h50v360h-50V0Z" />
				</Piece>
				<g className="dot"><circle cx="95" cy="25" r="25" /></g>
			</svg>
		</h2>
	);
}
