"use client";
import { useLayoutEffect, useRef, useState } from 'react';
import { ProjectDataType } from "@/types/project.data";

import ListItem from '@/components/ListItem';
import { moveTo } from '@/hooks/useInProjects';
import './ListItemWrap.scss';

interface props {
	projects: ProjectDataType[]
}


/** 목록 시작점이 제자리(상단 메뉴 바로 아래)보다 얼마나 내려와 있는지 */
function gapAboveList() {
	const section = document.getElementById('projects');
	if (!section) return 0;
	return section.getBoundingClientRect().top - parseFloat(getComputedStyle(section).scrollMarginTop);
}

export default function ListItemWrap({ projects }: props) {
	// 한 번에 하나만 펼침 (처음에는 첫 번째 프로젝트)
	const [openId, setOpenId] = useState<string | null>(projects[0]?.id ?? null);
	const anchor = useRef<{ el: HTMLElement, top: number, inList: boolean } | null>(null);

	const handleToggle = (id: string, el: HTMLElement) => {
		anchor.current = { el, top: el.getBoundingClientRect().top, inList: gapAboveList() <= 1 };
		setOpenId(prev => prev === id ? null : id);
	};

	// 위쪽 줄이 닫히며 높이가 줄어도, 누른 줄이 화면의 같은 자리에 있도록 보정
	useLayoutEffect(() => {
		if (!anchor.current) return;
		const { el, top, inList } = anchor.current;
		anchor.current = null;
		window.scrollBy({ top: el.getBoundingClientRect().top - top, behavior: 'instant' });
		// 목록을 보던 중이면 위쪽 첫 화면이 드러나지 않게
		if (inList && gapAboveList() > 1) moveTo('projects', true);
	}, [openId]);

	return (
		<main className="list-item-wrap">
			{
				projects.length > 0 ? (
					projects.map((item, i) => (
						<ListItem key={item.id} item={item} number={i + 1} isOpen={openId === item.id} onToggle={handleToggle} />
					))
				) : (
					<div className="noitem">
						<svg width="21" height="20" viewBox="0 0 21 20" fill="none" xmlns="http://www.w3.org/2000/svg">
							<path fillRule="evenodd" clipRule="evenodd" d="M3.93458 10C3.93458 6.13401 7.06858 3 10.9346 3C14.8006 3 17.9346 6.13401 17.9346 10C17.9346 13.866 14.8006 17 10.9346 17C9.8524 17 8.82637 16.7541 7.91046 16.3148L4.53264 16.9903C4.35271 17.0263 4.16752 16.9609 4.05018 16.8198C3.93284 16.6787 3.90219 16.4847 3.97034 16.3143L5.00642 13.7241C4.3274 12.6453 3.93458 11.3679 3.93458 10ZM10.9346 7.125C10.3823 7.125 9.93457 7.57271 9.93457 8.125C9.93457 8.53921 9.59878 8.875 9.18457 8.875C8.77036 8.875 8.43457 8.53921 8.43457 8.125C8.43457 6.74429 9.55386 5.625 10.9346 5.625C12.3153 5.625 13.4346 6.74429 13.4346 8.125C13.4346 9.24441 12.6989 10.192 11.6846 10.5106V10.625C11.6846 11.0392 11.3488 11.375 10.9346 11.375C10.5204 11.375 10.1846 11.0392 10.1846 10.625V9.875C10.1846 9.46079 10.5204 9.125 10.9346 9.125C11.4869 9.125 11.9346 8.67728 11.9346 8.125C11.9346 7.57271 11.4869 7.125 10.9346 7.125ZM10.9346 12.375C11.4869 12.375 11.9346 12.8227 11.9346 13.375C11.9346 13.9273 11.4869 14.375 10.9346 14.375C10.3823 14.375 9.93457 13.9273 9.93457 13.375C9.93457 12.8227 10.3823 12.375 10.9346 12.375Z" fill="url(#paint0_linear_141_2839)" />
							<defs>
								<linearGradient id="paint0_linear_141_2839" x1="19.1476" y1="19.9651" x2="0.263571" y2="6.55106" gradientUnits="userSpaceOnUse">
									<stop stopColor="#FFD600" />
									<stop offset="1" stopColor="#FF007A" />
								</linearGradient>
							</defs>
						</svg>
						<div>준비 중입니다</div>
					</div>
				)
			}
		</main>
	);
}