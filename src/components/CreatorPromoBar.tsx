import { CREATOR } from '../config/creator';

function PixelInstagramIcon() {
  return (
    <svg
      className="pk-px-icon"
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 14 14"
      shapeRendering="crispEdges"
    >
      <path
        fill="currentColor"
        d="M2 1h10v1H2zM2 12h10v1H2zM1 2h1v10H1zM12 2h1v10h-1zM10 3h1v1h-1zM5 4h4v1H5zM5 9h4v1H5zM4 5h1v4H4zM9 5h1v4H9z"
      />
    </svg>
  );
}

function PixelArrowIcon() {
  return (
    <svg
      className="pk-px-icon"
      aria-hidden="true"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
    >
      <path
        fill="currentColor"
        d="M3 2h2v1h1v1h2v1h1v2H8v1H6v1H5v1H3z"
      />
    </svg>
  );
}

export function CreatorLogoFrame({ size }: { size: 24 | 28 | 32 }) {
  return (
    <span className="pk-creator-logo-frame" style={{ width: size, height: size }}>
      <img
        src={CREATOR.logoPath}
        alt={`${CREATOR.name} 로고`}
        width={size}
        height={size}
        className="pk-creator-logo-img"
        draggable={false}
      />
    </span>
  );
}

export function CreatorHeaderLogo() {
  return (
    <a
      className="pk-creator-header-link"
      href={CREATOR.instagramUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${CREATOR.name} 인스타그램 @${CREATOR.instagramHandle}`}
      title={`@${CREATOR.instagramHandle}`}
    >
      <CreatorLogoFrame size={28} />
    </a>
  );
}

interface CreatorPromoBarProps {
  variant: 'taskbar' | 'result';
}

export function CreatorPromoBar({ variant }: CreatorPromoBarProps) {
  if (variant === 'taskbar') {
    return (
      <footer className="pk-taskbar" aria-label="제작자 상태바">
        <span className="pk-taskbar-label">
          <b>■</b> CREATOR
        </span>
        <a
          className="pk-taskbar-btn"
          href={CREATOR.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <CreatorLogoFrame size={24} />
          <PixelInstagramIcon />
          <span>@{CREATOR.instagramHandle} · 팔로우</span>
          <PixelArrowIcon />
        </a>
      </footer>
    );
  }

  return (
    <a
      className="pk-promo-bar"
      href={CREATOR.instagramUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      <CreatorLogoFrame size={32} />
      <span className="pk-promo-copy">
        <span className="pk-promo-text">{CREATOR.promoText}</span>
        <span className="pk-promo-handle">
          <PixelInstagramIcon />
          <span>@{CREATOR.instagramHandle}</span>
        </span>
      </span>
      <span className="pk-promo-cta">
        <span>팔로우</span>
        <PixelArrowIcon />
      </span>
    </a>
  );
}
