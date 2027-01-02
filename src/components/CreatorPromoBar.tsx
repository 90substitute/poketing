import { CREATOR } from '../config/creator';

const link = {href: CREATOR.instagramUrl, target: '_blank', rel: 'noopener noreferrer'};

export function Instagram() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" shapeRendering="crispEdges">
    <path d="M3 1h10v2H3zM1 3h2v10H1zM13 3h2v10h-2zM3 13h10v2H3zM10 4h2v2h-2zM6 5h4v2H6zM5 7h2v3H5zM9 7h2v3H9zM6 10h4v1H6z"/>
  </svg>;
}

export function Arrow() {
  return <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true" shapeRendering="crispEdges">
    <path d="M2 1h2v1h2v1h1v1h2v1h2v2H9v1H7v1H6v1H4v1H2z"/>
  </svg>;
}

export function CreatorHeaderLogo() {
  return <a {...link} className="raised creator" aria-label={CREATOR.name+' 인스타그램 @'+CREATOR.instagramHandle}>
    <img src={CREATOR.logoPath} alt={CREATOR.name} width="28" height="28" />
  </a>;
}

export function CreatorPromoBar({compact = false}:{compact?:boolean}) {
  if (compact) return <a {...link} className="raised follow">
    <Instagram/>{CREATOR.name} 팔로우<Arrow/>
  </a>;
  return <a {...link} className="promo">
    <span>{CREATOR.promoText}</span>
    <span className="raised"><Instagram/>팔로우<Arrow/></span>
  </a>;
}
