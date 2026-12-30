import type { CSSProperties } from 'react';
import TypeTitle from './TypeTitle';
import './ContactCard.scss';

const EMAIL = 'bakminhui0@gmail.com';
const LAYERS = [6, 5, 4, 3, 2, 1, 0];

/** 연락처 창 내용: 펼친 프로젝트와 같은 조판표, 이름은 겹으로 */
export default function ContactCard({ onMailClick }: { onMailClick: () => void }) {
	return (
		<div className="contact-card">
			<div className="contact-label"><b>메일</b><span>연락처</span></div>

			<div className="contact-mail">
				<a href={`mailto:${EMAIL}`} aria-label={`${EMAIL}로 메일 보내기`} onClick={onMailClick}><TypeTitle text={EMAIL} /></a>
				<p>html + css + javascript + react = 박민희</p>
				<p>{'{ typescript, nodejs }  ⊂  beginner'}</p>
			</div>

			<div className="contact-name">
				<img src="/img/common/me.png" alt="" />
				<strong aria-label="박민희">
					{LAYERS.map(depth => (
						<span key={depth} className={depth ? 'layer' : 'front'} style={{ '--depth': depth } as CSSProperties} aria-hidden="true">박민희</span>
					))}
				</strong>
			</div>
		</div>
	);
}
