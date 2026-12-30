import type { CSSProperties } from 'react';
import './TypeTitle.scss';

/** 제목을 한 자씩 칸에 담음. 칸 너비는 굵은 글자 기준이라 굵기가 바뀌어도 줄이 흔들리지 않음 */
export default function TypeTitle({ text }: { text: string }) {
	const words = text.trim().split(/\s+/);
	const starts = words.map((_, i) => words.slice(0, i).reduce((sum, word) => sum + [...word].length, 0));

	return (
		<span className="type-title" aria-hidden="true">
			{words.map((word, w) => (
				<span className="word" key={w}>
					{[...word].map((char, i) => (
						<span className="char" key={i} data-char={char} style={{ '--order': starts[w] + i } as CSSProperties}>{char}</span>
					))}
					{w < words.length - 1 && <span className="space">&nbsp;</span>}
				</span>
			))}
		</span>
	);
}
