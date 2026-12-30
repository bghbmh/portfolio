import fs from "fs/promises";
import { DB_PATH } from '@/constants/paths';
import { ProjectDataType } from "@/types/project.data";

import HelloEveryone from "@/components/HelloEveryone";
import SelectNavList from '@/components/SelectNavList';
import ListItemWrap from '@/components/ListItemWrap';

/**
 * 캐시 무효화 
 * force-dynamic: 이 설정을 넣으면 Next.js가 빌드 시점에 페이지를 정적으로 고정하지 않고, 사용자가 접속할 때마다 매번 서버에서 새로 계산하게 만듭니다.

revalidate = 0: 캐시를 아예 보관하지 말라는 뜻입니다.
 */
export const dynamic = 'force-dynamic';
export const revalidate = 0;

const LAND_ON_PROJECTS = `(function () {
	var nav = performance.getEntriesByType('navigation')[0];
	if (nav && nav.type !== 'navigate') return;
	if (new URLSearchParams(location.search).get('current') !== 'projects') return;
	document.getElementById('projects').scrollIntoView({ block: 'start', behavior: 'instant' });
})();`;

export default async function Home({
	searchParams,
}: {
	searchParams: Promise<{ [key: string]: string | string[] | undefined }>; // 타입을 Promise로 감싸줍니다.;
}) {

	// 사용하기 전에 await로 기다려야 합니다.
	const resolvedSearchParams = await searchParams;

	// 서버에서 직접 최신 DB 파일 읽기
	const fileContent = await fs.readFile(DB_PATH, "utf-8");
	const allProjects: ProjectDataType[] = JSON.parse(fileContent);
	const list = allProjects
		.sort((a, b) => (b.registerDate || 0) - (a.registerDate || 0))
		.filter(p => {
			if (p.category[0].type !== "6" && p.category[1].type !== "6")
				return p;
		});

	// URL 파라미터 읽기
	const selectedCat = (resolvedSearchParams.category as string) || 'all';

	// 필터링 로직 수정 (단일 값 비교로 성능/가독성 향상)
	// 프로젝트가 있는 카테고리만 메뉴에 표시
	const usedCategories = [...new Set(list.flatMap(item => item.category.map(cat => cat.name)))];

	const filteredProjects = list.filter((item) => {
		if (selectedCat === 'all') return true;
		return item.category.some(cat => cat.name === selectedCat);
	});

	console.log("서버에서 데이터를 읽었습니다:", list.length, "건");


	return (
		<>
			<section className="hello">
				<HelloEveryone />
				<div className="contents-wrap">
					<div className="job">
						<p><small>UXUI</small> <strong>design</strong></p>
						<span>+</span>
						<p><small>UI</small> <strong>development</strong></p>
					</div>
					<div className="overview">
						UX/UI 디자이너이자 웹 퍼블리셔로, 구조 설계와 반응형 UI, 접근성 개선에 강점을 갖고 있습니다. Figma, HTML/CSS, JavaScript를 주로 사용하며, 사용자 경험 중심의 문제 해결에 집중합니다.
					</div>
				</div>

				<section className="bg text-animation">
					<div className="textLoop"></div>
				</section>

				<div className="mouse"></div>
			</section>

			<section id="projects" className="projects">
				<SelectNavList selectedCategory={selectedCat} usedCategories={usedCategories} />
				<ListItemWrap key={selectedCat} projects={filteredProjects} />
			</section>

			{/* ?current=projects 링크로 들어오면 첫 화면을 그리기 전에 목록 위치로 이동 (새로고침 · 뒤로가기는 보던 위치 유지) */}
			<script dangerouslySetInnerHTML={{ __html: LAND_ON_PROJECTS }} />
		</>
	);
}
