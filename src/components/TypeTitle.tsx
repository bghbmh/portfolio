import type { CSSProperties } from 'react';
import './TypeTitle.scss';

/**
 * 제목을 한 자씩 칸에 담음. 칸 너비는 굵은 글자 기준이라 굵기가 바뀌어도 줄이 흔들리지 않음
 * 띄어쓰기와 메일 주소의 @ 앞에서 줄이 바뀔 수 있음
 */
export default function TypeTitle({ text }: { text: string }) {
	const words = text.trim().replace(/\s+/g, ' ').split(/(?<= )|(?=@)/);
	const starts = words.map((_, i) => words.slice(0, i).reduce((sum, word) => sum + [...word.trim()].length, 0));

	return (
		<span className="type-title" aria-hidden="true">
			{words.map((word, w) => (
				<span className="word" key={w}>
					{[...word.trim()].map((char, i) => (
						<span className="char" key={i} data-char={char} style={{ '--order': starts[w] + i } as CSSProperties}>{char}</span>
					))}
					{word.endsWith(' ') && <span className="space">&nbsp;</span>}
				</span>
			))}
		</span>
	);
}
