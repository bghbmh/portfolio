"use client";

import { useState, type ReactNode } from 'react';
import { ProjectDataType } from '@/types/project.data';
import Modal from '@/components/Modal';
import './Viewer.scss';

interface FrameProps {
	label: string;
	title: string;
	onClose: () => void;
	tools?: ReactNode; // 제목 오른쪽 칸들
	children: ReactNode;
}

/** 화면 전체를 쓰는 보기 창. 윗줄은 상단 메뉴와 같은 칸 구조 */
function Frame({ label, title, onClose, tools, children }: FrameProps) {
	return (
		<Modal isOpen onClose={onClose} type="viewer">
			<div className="viewer-bar">
				<b className="viewer-label">{label}</b>
				<h2 className="viewer-title">{title}</h2>
				{tools}
			</div>
			{children}
		</Modal>
	);
}

/** 목업 보기: 칸을 눌러 페이지를 바꿈 */
export function MockupViewer({ item, onClose }: { item: ProjectDataType; onClose: () => void }) {
	const [current, setCurrent] = useState(0);
	const page = item.mockup[current];

	return (
		<Frame
			label="목업"
			title={item.title}
			onClose={onClose}
			tools={
				<>
					<nav className="viewer-tabs" aria-label="목업 페이지">
						{item.mockup.map((mockup, i) => (
							<button key={mockup.id ?? i} type="button" aria-current={i === current ? 'true' : undefined} onClick={() => setCurrent(i)}>{mockup.label}</button>
						))}
					</nav>
					<a className="viewer-open" href={page.url} target="_blank" rel="noopener noreferrer">새 창 ↗</a>
				</>
			}
		>
			<iframe className="viewer-frame" key={page.url} src={page.url} title={`${item.title} ${page.label} 목업`} />
		</Frame>
	);
}

/** 크게보기: 이미지를 번호와 함께 차례로 보여 줌 */
export function ImageViewer({ item, onClose }: { item: ProjectDataType; onClose: () => void }) {
	const images = item.subimage.filter(Boolean);

	return (
		<Frame label="이미지" title={item.title} onClose={onClose}>
			<div className="viewer-images" tabIndex={0}>
				{images.map((image, i) => (
					<figure key={image.url}>
						<figcaption>{String(i + 1).padStart(2, '0')}</figcaption>
						<img src={image.url} alt={`${item.title} 화면 ${i + 1}`} loading={i ? 'lazy' : undefined} />
					</figure>
				))}
			</div>
		</Frame>
	);
}
