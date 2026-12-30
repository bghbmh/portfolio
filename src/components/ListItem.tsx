"use client";
import React, { useState, useEffect } from 'react';
import Link from "next/link";
import { ProjectDataType } from '@/types/project.data';
import ImageComparison from './ImageComparison';
import TypeTitle from './TypeTitle';
import './ListItem.scss';

import Modal from '@/components/Modal';

interface Props {
	item: ProjectDataType;
	number: number; // 목록에서의 순서
	isOpen: boolean;
	onToggle: (id: string, el: HTMLElement) => void;
}

export default function ListItem({ item, number, isOpen, onToggle }: Props) {
	const [modalType, setModalType] = useState<'mockup' | 'zoomIn' | null>(null);
	const [expanded, setExpanded] = useState(true);
	const [iframeLink, setIframeLink] = useState<string>('');

	useEffect(() => {
		if (modalType === 'mockup' && item.mockup.length > 0) {
			setIframeLink(item.mockup[0].url);
		}
	}, [modalType, item.mockup]);


	return (
		<>
			<article className={`list-item ${isOpen ? 'is-open' : ''}`}>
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
			{
				modalType === 'mockup' && (
					<>
						{console.log("iframeLink:", iframeLink)}
						<Modal
							isOpen={!!modalType}
							onClose={() => {
								setModalType(null);
								setExpanded(true);
							}}
							type="pagePreView">
							<div className="modal-header">
								<div className="d-flex">
									<h5 className="modal-title">
										<span>{item.title}</span>
									</h5>
									<button
										type="button"
										className="btn ttt"
										aria-label="접고펼치는버튼"
										data-on="접기"
										data-off="펼치기"
										onClick={() => setExpanded(prev => !prev)}
									></button>
								</div>

								<div className={`extraInfo ${expanded ? 'expanded' : ''}`}>
									<div className="labels">
										{item.category.map((c, idx) => <span key={idx} className="info main" data-type={c.type}>{c.name}</span>)}
									</div>
									{
										item.extraInfo.length > 0 && (
											<dl className="extraInfo-wrap">
												{
													item.extraInfo.map((ei, idx) => <dd key={idx} className="info" aria-label={ei.label}>{ei.value}</dd>)
												}
											</dl>
										)
									}
									<nav className="buttons ctrl-pagePreView">
										{item.mockup.map((m, idx) => <button
											key={idx}
											type="button"
											className="btn text-start"
											data-link={m.url}
											onClick={() => setIframeLink(m.url)}>{m.label}</button>)}
									</nav>
								</div>

							</div>
							<div className='modal-body' >
								<iframe src={iframeLink} title="Sample" />
							</div>
						</Modal>

					</>
				)
			}

			{
				modalType === 'zoomIn' && (
					<Modal isOpen={!!modalType}
						onClose={() => {
							setModalType(null);
							setExpanded(true);
						}}
						type="zoomIn">
						<div className="modal-header">
							<div className="d-flex">
								<h5 className="modal-title d-none">
									<span>이미지크게보기</span>
								</h5>
								<button
									type="button"
									className="btn ttt"
									aria-label="접고펼치는버튼"
									data-on="접기"
									data-off="펼치기"
									onClick={() => setExpanded(prev => !prev)}
								></button>
							</div>
						</div>
						<div className='modal-body' >
							{item.subimage
								.filter(Boolean).map((img, idx) => (
									<img key={idx} src={img.url} alt={img.alt} />
								))}

						</div>
					</Modal>)
			}
		</>

	);
}; 
