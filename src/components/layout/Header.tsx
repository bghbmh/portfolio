"use client";
import React, { useState } from 'react';
import { useInProjects, moveTo } from '@/hooks/useInProjects';
import Modal from '@/components/Modal';
import ContactCard from "@/components/ContactCard";
import ProfileCard from "@/components/ProfileCard";


interface props {
	gnb: any[]
}

export default function Header({ gnb }: props) {

	// 모달 제어를 위한 상태
	const [modalType, setModalType] = useState<'profile' | 'contact' | null>(null);

	// 현재 선택된 메뉴 (모달 또는 보고 있는 위치에 기반)
	const inProjects = useInProjects();
	const activeId = modalType || (inProjects ? 'projects' : 'home');

	// 한 페이지 안에서 이동하고, 주소도 그 위치에 맞게 바꿈 (선택한 분류는 유지)
	const goTo = (target: 'top' | 'projects') => {
		const url = new URL(window.location.href);
		if (target === 'projects') url.searchParams.set('current', 'projects');
		else url.searchParams.delete('current');
		window.history.replaceState(null, '', url);
		moveTo(target);
	};

	const handleMenuClick = (menu: any) => {
		// 🚀 수정된 부분: 표준 gtag 방식으로 변경
		if (typeof window !== 'undefined' && (window as any).gtag) {
			(window as any).gtag('event', 'menu_click', {
				'menu_name': menu.name,
				'menu_id': menu.id
			});
		}
		if (menu.id === 'profile' || menu.id === 'contact') {
			// 1. 모달 띄우기
			setModalType(menu.id);
		} else if (menu.id === 'projects') {
			// 2. 프로젝트 목록으로 이동
			goTo('projects');
		}
	};

	return (
		<>
			<header className="common-header">
				<div className="logo">
					<button
						onClick={() => {
							if (typeof window !== 'undefined' && (window as any).gtag) {
								(window as any).gtag('event', 'logo_click', {
									'event_label': '로고클릭'
								});
							}
							goTo('top');
						}}
						className="btn"
						aria-label="Portfolio, 맨 위로"
					>
						<span>Port<br />folio</span>
					</button>
				</div>
				<nav className="global-nav">
					{gnb.map((menu) => (
						<button
							key={menu.id}
							className={`btn ${activeId === menu.id ? 'current' : ''}`}
							aria-current={activeId === menu.id ? 'true' : undefined}
							onClick={() => handleMenuClick(menu)}
						>
							<span className="option" aria-hidden="true">[ </span>{menu.name}<span className="option" aria-hidden="true"> ]</span>
						</button>
					))}
				</nav>
			</header>

			{/* 헤더 전용 모달들 */}
			{modalType === 'profile' && (
				<Modal isOpen={!!modalType} onClose={() => setModalType(null)} type="profile">
					<ProfileCard />
				</Modal>
			)}

			{modalType === 'contact' && (
				<Modal isOpen={!!modalType} onClose={() => setModalType(null)} type="contact">
					<ContactCard
						onMailClick={() => {
							if (typeof window !== 'undefined' && (window as any).gtag) {
								(window as any).gtag('event', 'contact_click', {
									'event_label': 'modal_email'
								});
							}
						}}
					>
						<div><dt>일하는 방식</dt><dd>프리랜서, 서울 · 경기</dd></div>
					</ContactCard>
				</Modal>
			)}
		</>
	);
};