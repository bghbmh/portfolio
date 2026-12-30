"use client";

import { useState, type ReactNode } from 'react';
import TypeTitle from './TypeTitle';
import './InfoCard.scss';

const EMAIL = 'bakminhui0@gmail.com';

interface ContactCardProps {
	onMailClick: () => void;
	dark?: boolean;       // 남색 바탕 (푸터)
	children?: ReactNode; // 표 끝에 더할 칸
}

/** 연락처 창과 푸터 내용: 첫 화면의 조판처럼 메일 주소를 칸에 담아 보여 줌 */
export default function ContactCard({ onMailClick, dark = false, children }: ContactCardProps) {
	const [copied, setCopied] = useState(false);

	const copyEmail = async () => {
		try {
			await navigator.clipboard.writeText(EMAIL);
			setCopied(true);
			setTimeout(() => setCopied(false), 2500);
		} catch {
			// 복사가 막힌 브라우저에서는 주소를 직접 선택해 복사
			setCopied(false);
		}
	};

	return (
		<div className={`info-card contact-card ${dark ? 'is-dark' : ''}`}>
			<div className="info-label"><b>메일</b><span>연락처</span></div>

			<div className="info-main">
				<a className="mail" href={`mailto:${EMAIL}`} aria-label={`${EMAIL}로 메일 보내기`} onClick={onMailClick}>
					<TypeTitle text={EMAIL} />
				</a>
				<div className="info-links">
					<a href={`mailto:${EMAIL}`} onClick={onMailClick}>메일 쓰기</a>
					<button type="button" onClick={copyEmail}><span aria-live="polite">{copied ? '복사했어요' : '주소 복사'}</span></button>
				</div>
			</div>

			<dl className="info-spec">
				<div><dt>이름</dt><dd>html + css + javascript + react = 박민희</dd></div>
				<div><dt>배우는 중</dt><dd>{'{ typescript, nodejs }  ⊂  beginner'}</dd></div>
				{children}
			</dl>
		</div>
	);
}
