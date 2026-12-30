"use client";

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { MAIN_CATEGORY } from '@/types/config'; // 데이터 경로에 맞게 수정
import { useInProjects, moveTo } from '@/hooks/useInProjects';
import './SelectNavList.scss';

interface Props {
	counts: Record<string, number>; // 분류별 프로젝트 수
	selectedCategory: string; // ['all'] 또는 ['웹', 'UI'] 형태
	//onCategoryChange: (newList: string[]) => void;
}

export default function SelectNavList({ selectedCategory, counts }: Props) {
	// '알 수 없음' 제외한 목록 생성
	const categoryList = [{ name: 'all', type: 0 }, ...MAIN_CATEGORY.filter(cat => cat.type !== 6 && counts[cat.name])];
	const isStuck = useInProjects();

	// 분류를 바꾸면 바뀐 목록의 처음부터 보이게
	const prevCategory = useRef(selectedCategory);
	useEffect(() => {
		if (prevCategory.current === selectedCategory) return;
		prevCategory.current = selectedCategory;
		moveTo('projects', true);
	}, [selectedCategory]);

	// 각 탭 버튼들을 참조하기 위한 Ref
	const tabRefs = useRef<{ [key: string]: HTMLAnchorElement | null }>({});
	const navRef = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const activeTab = tabRefs.current[selectedCategory];

		if (activeTab && navRef.current) {
			const { offsetLeft, offsetWidth } = activeTab;
			// 모바일: 선택한 분류가 가운데 오도록 스크롤
			const navContainer = navRef.current;
			const scrollLeft = offsetLeft - (navContainer.offsetWidth / 2) + (offsetWidth / 2);

			navContainer.scrollTo({
				left: scrollLeft,
				behavior: 'smooth' // 부드러운 스크롤 효과
			});
		}
	}, [selectedCategory]);

	return (
		<nav className={`select-nav-list ${isStuck ? 'is-stuck' : ''}`} ref={navRef}>
			{/* 카테고리 반복 */}
			{categoryList.map((cat) => (
				<Link
					key={cat.name}
					ref={(el: HTMLAnchorElement | null) => {
						if (el) {
							tabRefs.current[cat.name] = el;
						}
					}}
					href={`/?current=projects&category=${cat.name}`}
					className={`btn ${selectedCategory === cat.name ? 'active' : ''}`}
					aria-current={selectedCategory === cat.name ? 'true' : undefined}
					scroll={false}
				>
					{cat.name === 'all' ? '모두보기' : cat.name}
					<small aria-label={`프로젝트 ${counts[cat.name]}개`}>{counts[cat.name]}</small>
				</Link>
			))}
		</nav>
	);
}