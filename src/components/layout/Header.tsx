"use client";
import React, { useState, useEffect } from 'react';
import { useInProjects, moveTo } from '@/hooks/useInProjects';
import Modal from '@/components/Modal';
import HelloEveryone from "@/components/HelloEveryone";


interface props {
	gnb: any[]
}

export default function Header({ gnb }: props) {

	// 모달 제어를 위한 상태
	const [modalType, setModalType] = useState<'profile' | 'contact' | null>(null);
	const [isScrolled, setIsScrolled] = useState(false);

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

	useEffect(() => {
		const handleScroll = () => setIsScrolled(window.scrollY > 300);
		window.addEventListener('scroll', handleScroll);
		return () => window.removeEventListener('scroll', handleScroll);
	}, []);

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
			<header className={`common-header ${isScrolled ? 'is-scrolled' : ''} ${inProjects ? 'in-projects' : ''}`}>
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
						className={`btn ${activeId === 'home' ? 'current' : ''}`}
					>
						<span className='option'>[ </span><b>Port<br />folio</b><span className='option'> ]</span>
					</button>
				</div>
				<nav className="global-nav">
					{gnb.map((menu) => (
						<button
							key={menu.id}
							className={`btn ${activeId === menu.id ? 'current' : ''}`}
							onClick={() => handleMenuClick(menu)}
						>
							<span className='option'>[ </span>{menu.name}<span className='option'> ]</span>
						</button>
					))}
				</nav>
			</header>

			{/* 헤더 전용 모달들 */}
			{modalType === 'profile' && (
				<Modal isOpen={!!modalType} onClose={() => setModalType(null)} type="profile">
					<div className="modal-header" >
						<img src="/img/common/logo.svg" />
					</div>
					<div className="modal-body" >
						<img src="/img/common/me.png" className="me" />
						UX/UI 디자이너이자 웹 퍼블리셔로, 구조 설계와 반응형 UI, 접근성 개선에 강점을 갖고 있습니다. Figma, HTML/CSS, JavaScript를 주로 사용하며, 사용자 경험 중심의 문제 해결에 집중합니다.
					</div>
				</Modal>
			)}

			{modalType === 'contact' && (
				<Modal isOpen={!!modalType} onClose={() => setModalType(null)} type="contact">
					<div className="modal-header" slot="modal-header">
						<img src="/img/common/logo2.svg" />
					</div>
					<div className="modal-body" slot="modal-body">
						<div className="c">
							<a
								className="btn mailto"
								href="mailto:bakminhui0@gmail.com"
								onClick={() => {
									if (typeof window !== 'undefined' && (window as any).gtag) {
										(window as any).gtag('event', 'contact_click', {
											'event_label': 'modal_email'
										});
									}
								}}
							>bakminhui0@gmail.com</a>
							<p><small>html + css + javascript + react = 박민희</small></p>
							<p><small>{"{ typescript, nodejs }  ⊂  beginner"}</small></p>
							<img src="/img/common/me.png" className="me" />
						</div>
						<div className="d">
							<HelloEveryone />

						</div>
					</div>

				</Modal>
			)}
		</>
	);
};