import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { CaseArtwork, caseArtwork } from './CaseArtwork';
import { mountCasePlayer } from './case-player';
import './case-player.css';
import './media.css';

const compact = window.matchMedia('(max-width: 809px)');
const isCompact = () => compact.matches;
function onWidthChange(update) {
  compact.addEventListener('change', update);
  return () => compact.removeEventListener('change', update);
}

function Film({ video: source }) {
  const small = useSyncExternalStore(onWidthChange, isCompact);
  const video = small && source.portrait ? source.portrait : source;
  const root = useRef(null);
  const { width = 1920, height = 1080 } = video;
  useEffect(() => mountCasePlayer(root.current), [video.desktop]);
  return <div ref={root} className="case-player">
    <video key={video.desktop} width={width} height={height} style={{ aspectRatio: width + ' / ' + height }}
      muted playsInline loop preload="none" data-poster={video.poster} aria-label={video.label}>
      <source media="(max-width: 809px)" src={video.mobile} type="video/mp4" />
      <source src={video.desktop} type="video/mp4" />
    </video>
  </div>;
}

export function ProjectMedia({ project, number, cover = false }) {
  const { still, video, fullSize, mobileSheet } = project.media[number];
  const overlay = !cover && (!video || video.showLabel) && (project.artwork || caseArtwork[project.id])?.[number];
  const image = still && <picture>
    {mobileSheet && <source {...mobileSheet} sizes="100vw" media="(max-width: 809px)" />}
    <img {...still} decoding="async" loading={cover ? 'eager' : 'lazy'} fetchPriority={cover ? 'high' : 'auto'} />
  </picture>;
  return <figure className="project-frame" data-art={cover ? project.slug : undefined}>
    {video ? <Film video={video} /> : fullSize ? <a href={fullSize} target="_blank" rel="noopener noreferrer" title="Open full-size image in a new tab">{image}</a> : image}
    {overlay && <CaseArtwork item={overlay} />}
  </figure>;
}

export function ProjectRows({ project, rows }) {
  return rows.map((row, i) => <div className="project-row" key={i}>
    {[row].flat().map(number => <ProjectMedia key={number} project={project} number={number} />)}
  </div>);
}
