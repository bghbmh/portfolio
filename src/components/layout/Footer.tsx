"use client";
import ContactCard from '@/components/ContactCard';
import { moveTo } from '@/hooks/useInProjects';

export default function Footer() {

	const handleMailClick = () => {
		if (typeof window !== 'undefined' && (window as any).gtag) {
			(window as any).gtag('event', 'contact_click', {
				'event_label': 'email'
			});
		}
	};

	return (
		<footer className="common">
			<ContactCard dark onMailClick={handleMailClick}>
				<div><dt>배우는 중</dt><dd>{'{ typescript, nodejs }  ⊂  beginner'}</dd></div>
				<div className="info-end">
					<dt>ⓒ 2026</dt>
					<dd>ㅂㅁㅎ<button type="button" className="to-top" onClick={() => moveTo('top')}>맨 위로 ↑</button></dd>
				</div>
			</ContactCard>
		</footer>
	);
};
