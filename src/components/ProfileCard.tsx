import type { CSSProperties } from 'react';
import './InfoCard.scss';

const NAME = '박민희';
const LAYERS = [6, 5, 4, 3, 2, 1, 0];

/** 박민희 창 내용: 첫 화면의 겹처럼 이름 뒤로 윤곽이 펼쳐짐 */
export default function ProfileCard() {
	return (
		<div className="info-card profile-card">
			<div className="info-label"><b>소개</b><span>박민희</span></div>

			<div className="info-main">
				<h2 className="layer-name" aria-label={NAME}>
					{LAYERS.map(depth => (
						<span key={depth} className={depth ? 'layer' : 'front'} style={{ '--depth': depth } as CSSProperties} aria-hidden="true">{NAME}</span>
					))}
				</h2>
				<img className="me" src="/img/common/me.png" alt="" />
				<p>
					UX/UI 디자이너이자 웹 퍼블리셔로, 구조 설계와 반응형 UI, 접근성 개선에 강점을 갖고 있습니다. Figma, HTML/CSS, JavaScript, React를 주로 사용하며, 사용자 경험 중심의 문제 해결에 집중합니다.
				</p>
			</div>

			<dl className="info-spec">
				<div><dt>하는 일</dt><dd>UXUI 디자인, 웹 퍼블리싱</dd></div>
				<div><dt>도구</dt><dd>Figma, HTML, CSS, JavaScript, React, Next.js</dd></div>
				<div><dt>걸어온 길</dt><dd>출판 편집 8년, 웹디자인과 퍼블리싱 8년</dd></div>
			</dl>
		</div>
	);
}
