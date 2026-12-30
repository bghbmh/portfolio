"use client";
import { useEffect, useState } from 'react';

/** 화면 위쪽에 프로젝트 목록(#projects)이 올라와 있는지 */
export function useInProjects() {
	const [inProjects, setInProjects] = useState(false);

	useEffect(() => {
		const section = document.getElementById('projects');
		if (!section) return;

		// 화면 위에서 20% 지점의 가는 선과 겹치는지로 판단
		const observer = new IntersectionObserver(
			([entry]) => setInProjects(entry.isIntersecting),
			{ rootMargin: '-20% 0px -79% 0px' }
		);
		observer.observe(section);
		return () => observer.disconnect();
	}, []);

	return inProjects;
}

/** 부드럽게 이동 (모션 줄이기 설정이면 바로 이동) */
export function moveTo(target: 'top' | 'projects', instant = false) {
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const behavior: ScrollBehavior = instant || reduced ? 'instant' : 'smooth';

	if (target === 'top') window.scrollTo({ top: 0, behavior });
	else document.getElementById('projects')?.scrollIntoView({ block: 'start', behavior });
}
