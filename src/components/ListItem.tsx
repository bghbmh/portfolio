"use client";
import React, { useState } from 'react';
import Link from "next/link";
import { ProjectDataType } from '@/types/project.data';
import ImageComparison from './ImageComparison';
import TypeTitle from './TypeTitle';
import './ListItem.scss';

import { MockupViewer, ImageViewer } from './Viewer';

interface Props {
	item: ProjectDataType;
	number: number; // 목록에서의 순서
	isOpen: boolean;
	onToggle: (id: string, el: HTMLElement) => void;
}

export default function ListItem({ item, number, isOpen, onToggle }: Props) {
	const [modalType, setModalType] = useState<'mockup' | 'zoomIn' | null>(null);
	const closeViewer = () => setModalType(null);

	return (
		<>
			<article className={`list-item ${isOpen ? 'is-open' : ''} ${item.titleImage[0] ? '' : 'no-image'}`}>
				<div className="list-item-label"><b data-type={item.category[0].type}>{item.category[0].name}</b><span>{item.category[1].name}</span></div>

				<span className="list-item-number" aria-hidden="true">{String(number).padStart(2, '0')}</span>

				<h3 className="list-item-title">
					<button
						type="button"
						aria-label={item.title}
						aria-expanded={isOpen}
						aria-controls={`panel-${item.id}`}
						onClick={(e) => onToggle(item.id, e.currentTarget)}
					><TypeTitle text={item.title} /></button>
				</h3>

				<div className="list-item-tools">
					{item.tools.map((t, idx) => <span key={idx}>{t}</span>)}
				</div>

				<div className="list-item-panel" id={`panel-${item.id}`} hidden={!isOpen}>
					{item.overview.synopsis && <p className="synopsis">{item.overview.synopsis}</p>}

					{item.mainOpen && item.overview.summary?.length > 0 && (
						<ul className="summary">
							{item.overview.summary.map(s => (
								<li key={s.id}>
									{s.title && <b className="title">{s.title}</b>}
									{s.description}
								</li>
							))}
						</ul>
					)}

					{item.extraInfo.length > 0 && (
						<dl className="extraInfo-wrap">
							{item.extraInfo.map(ei => <div key={ei.id} className="info"><dt>{ei.label}</dt><dd>{ei.value}</dd></div>)}
						</dl>
					)}

					<div className="list-item-links">
						{item.externalLink.map((link) => <Link key={link.id} href={link.url} target="_blank" rel="noopener noreferrer">{link.label}</Link>)}
						{item.mockup.length > 0 && <button type="button" onClick={() => setModalType('mockup')}>목업</button>}
						{item.subimage.length > 0 && <button type="button" onClick={() => setModalType('zoomIn')}>크게보기</button>}
					</div>
				</div>

				{isOpen && item.titleImage[0] && (
					<div className="list-item-image">
						{item.imageComparison.use && item.imageComparison.before?.[0] && item.imageComparison.after?.[0]
							? <ImageComparison beforeImage={item.imageComparison.before} afterImage={item.imageComparison.after} />
							: <img src={item.titleImage[0].url} alt={`${item.title} 대표 화면`} />}
					</div>
				)}
			</article>
			{modalType === 'mockup' && <MockupViewer item={item} onClose={closeViewer} />}
			{modalType === 'zoomIn' && <ImageViewer item={item} onClose={closeViewer} />}
		</>

	);
}; 
