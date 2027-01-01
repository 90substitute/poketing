import { POKEMON_TYPE_META, SUBCLUSTER_META } from '../data/roster';
import type { MatchAnalysisResult } from '../types/poketing';

async function fetchImageAsDataUrl(url: string): Promise<string> {
  const response = await fetch(url, { mode: 'cors', cache: 'force-cache' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const blob = await response.blob();
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('DataURL 변환 실패'));
    };
    reader.onerror = () => reject(new Error('Blob 읽기 실패'));
    reader.readAsDataURL(blob);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('이미지 로드 실패'));
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapKoreanLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const lines: string[] = [];
  let current = '';
  for (const ch of text) {
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current.trim());
      current = ch === ' ' ? '' : ch;
    } else {
      current = test;
    }
  }
  if (current.trim().length > 0) lines.push(current.trim());
  return lines;
}

/**
 * Generates an SNS-optimized 1080×1520 PNG collectible Poketing Result Card.
 * Converts external artwork via fetch -> Blob -> DataURL to prevent Canvas CORS tainting.
 */
export async function downloadResultCardPng(result: MatchAnalysisResult): Promise<void> {
  const W = 1080;
  const H = 1520;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D 컨텍스트를 생성할 수 없습니다.');

  const { topMatch, physique, impressionSummary, radarAxes, rationaleSentences, subCharms } = result;
  const sp = topMatch.species;
  const subMeta = SUBCLUSTER_META[sp.subCluster];

  // 1. Background warm cream canvas
  ctx.fillStyle = '#F6F4EF';
  ctx.fillRect(0, 0, W, H);

  // Outer card shell
  drawRoundedRect(ctx, 48, 48, W - 96, H - 96, 44);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#E6E0D4';
  ctx.stroke();

  // Top Pokedex vermilion bar
  ctx.save();
  drawRoundedRect(ctx, 48, 48, W - 96, 128, 44);
  ctx.clip();
  ctx.fillStyle = '#E5483F';
  ctx.fillRect(48, 48, W - 96, 128);
  ctx.restore();
  // Square bottom edge of top bar
  ctx.fillStyle = '#E5483F';
  ctx.fillRect(48, 130, W - 96, 46);

  // Top header text
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 38px "Plus Jakarta Sans", "Pretendard", sans-serif';
  ctx.fillText('POKETING', 96, 124);

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  const dexNo = `No.${String(sp.id).padStart(4, '0')}`;
  const dexW = ctx.measureText(dexNo).width;
  ctx.fillText(dexNo, W - 96 - dexW, 122);

  // Physique badge pill & Impression summary badge
  const badgeText = `${physique.shortLabel} · 64종 매칭`;
  ctx.font = '700 23px "Pretendard", sans-serif';
  const badgeW = ctx.measureText(badgeText).width + 44;
  drawRoundedRect(ctx, 96, 198, badgeW, 44, 22);
  ctx.fillStyle = '#F6F4EF';
  ctx.fill();
  ctx.strokeStyle = '#E6E0D4';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#333842';
  ctx.fillText(badgeText, 118, 228);

  const impText = impressionSummary.summaryBadge;
  ctx.font = '700 22px "Pretendard", sans-serif';
  const impW = ctx.measureText(impText).width + 40;
  drawRoundedRect(ctx, 96, 250, impW, 40, 20);
  ctx.fillStyle = '#FDF0EE';
  ctx.fill();
  ctx.fillStyle = '#C5332B';
  ctx.fillText(impText, 116, 277);

  // Sync Rate top right
  ctx.fillStyle = '#5F6673';
  ctx.font = '600 22px "Pretendard", sans-serif';
  const syncLabel = '닮은꼴 싱크로율';
  ctx.fillText(syncLabel, W - 96 - ctx.measureText(syncLabel).width, 224);

  ctx.fillStyle = '#E5483F';
  ctx.font = '800 58px "Plus Jakarta Sans", "JetBrains Mono", sans-serif';
  const syncText = `${topMatch.syncRate}%`;
  ctx.fillText(syncText, W - 96 - ctx.measureText(syncText).width, 286);

  // Artwork pedestal
  drawRoundedRect(ctx, 96, 304, W - 192, 430, 32);
  ctx.fillStyle = '#FAF8F4';
  ctx.fill();
  ctx.strokeStyle = '#EDE8DD';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Soft radial highlight behind Pokemon
  const grad = ctx.createRadialGradient(W / 2, 515, 20, W / 2, 515, 210);
  grad.addColorStop(0, 'rgba(229, 72, 63, 0.08)');
  grad.addColorStop(1, 'rgba(229, 72, 63, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(W / 2, 515, 210, 0, Math.PI * 2);
  ctx.fill();

  // Fetch artwork safely via Blob -> DataURL
  try {
    const dataUrl = await fetchImageAsDataUrl(sp.artworkUrl);
    const artImg = await loadImage(dataUrl);
    const maxDim = 370;
    const scale = Math.min(maxDim / artImg.width, maxDim / artImg.height);
    const dw = artImg.width * scale;
    const dh = artImg.height * scale;
    ctx.drawImage(artImg, (W - dw) / 2, 519 - dh / 2, dw, dh);
  } catch {
    // Graceful text fallback if offline
    ctx.fillStyle = '#8C93A0';
    ctx.font = '700 32px "Pretendard", sans-serif';
    const fallbackText = sp.koName;
    ctx.fillText(fallbackText, (W - ctx.measureText(fallbackText).width) / 2, 528);
  }

  // Pokemon Name & Types
  ctx.fillStyle = '#1A1D24';
  ctx.font = '800 56px "Pretendard", sans-serif';
  ctx.fillText(sp.koName, 96, 804);

  const nameW = ctx.measureText(sp.koName).width;
  ctx.fillStyle = '#7A818E';
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(sp.enName, 96 + nameW + 18, 800);

  // Type & SubCluster Badges
  let pillX = 96;
  const pillY = 828;
  for (const t of sp.types) {
    const meta = POKEMON_TYPE_META[t] || { ko: t, bg: '#EFECE6', text: '#444' };
    ctx.font = '700 23px "Pretendard", sans-serif';
    const tw = ctx.measureText(meta.ko).width + 36;
    drawRoundedRect(ctx, pillX, pillY, tw, 44, 22);
    ctx.fillStyle = meta.bg;
    ctx.fill();
    ctx.fillStyle = meta.text;
    ctx.fillText(meta.ko, pillX + 18, pillY + 30);
    pillX += tw + 12;
  }

  ctx.font = '700 23px "Pretendard", sans-serif';
  const scW = ctx.measureText(subMeta.label).width + 36;
  drawRoundedRect(ctx, pillX, pillY, scW, 44, 22);
  ctx.fillStyle = subMeta.badgeBg;
  ctx.fill();
  ctx.fillStyle = subMeta.badgeText;
  ctx.fillText(subMeta.label, pillX + 18, pillY + 30);

  // Two-column middle section: Radar chart (left) + Analysis sentences (right)
  const midY = 910;
  drawRoundedRect(ctx, 96, midY, 390, 326, 26);
  ctx.fillStyle = '#FAF8F4';
  ctx.fill();
  ctx.strokeStyle = '#EDE8DD';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Draw 5-axis Radar Chart
  const cx = 291;
  const cy = midY + 172;
  const radius = 104;
  const count = radarAxes.length;

  for (const ring of [0.33, 0.66, 1.0]) {
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
      const rx = cx + Math.cos(angle) * radius * ring;
      const ry = cy + Math.sin(angle) * radius * ring;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.strokeStyle = '#DED7C8';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.strokeStyle = '#E5DFD2';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
    const rVal = (radarAxes[i].score / 100) * radius;
    const px = cx + Math.cos(angle) * rVal;
    const py = cy + Math.sin(angle) * rVal;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(229, 72, 63, 0.20)';
  ctx.fill();
  ctx.strokeStyle = '#E5483F';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.font = '700 20px "Pretendard", sans-serif';
  ctx.fillStyle = '#3B414D';
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
    const lx = cx + Math.cos(angle) * (radius + 32);
    const ly = cy + Math.sin(angle) * (radius + 26);
    const label = radarAxes[i].label;
    const tw = ctx.measureText(label).width;
    ctx.fillText(label, lx - tw / 2, ly + 6);
  }

  // Right column: 2-sentence analysis report
  drawRoundedRect(ctx, 512, midY, 472, 326, 26);
  ctx.fillStyle = '#FAF8F4';
  ctx.fill();
  ctx.strokeStyle = '#EDE8DD';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#E5483F';
  ctx.font = '700 22px "Pretendard", sans-serif';
  ctx.fillText('10차원 얼굴 인상 리포트', 544, midY + 48);

  ctx.fillStyle = '#242933';
  ctx.font = '500 24px "Pretendard", sans-serif';
  let textY = midY + 94;
  for (const sentence of rationaleSentences) {
    const lines = wrapKoreanLines(ctx, sentence, 408);
    for (const line of lines) {
      if (textY > midY + 298) break;
      ctx.fillText(line, 544, textY);
      textY += 35;
    }
    textY += 12;
  }

  // Bottom bar: Sub-charms & Footer
  const subY = 1270;
  ctx.fillStyle = '#5F6673';
  ctx.font = '700 22px "Pretendard", sans-serif';
  ctx.fillText('같은 체격 64종 내 서브 매력', 96, subY + 12);

  subCharms.forEach((sc, idx) => {
    const bx = 96 + idx * 452;
    drawRoundedRect(ctx, bx, subY + 28, 436, 72, 20);
    ctx.fillStyle = '#FAF8F4';
    ctx.fill();
    ctx.strokeStyle = '#E8E2D6';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#7A818E';
    ctx.font = '700 21px "JetBrains Mono", monospace';
    ctx.fillText(`#${sc.rank}`, bx + 22, subY + 72);

    ctx.fillStyle = '#1A1D24';
    ctx.font = '700 25px "Pretendard", sans-serif';
    ctx.fillText(sc.species.koName, bx + 72, subY + 72);

    ctx.fillStyle = '#E5483F';
    ctx.font = '800 25px "JetBrains Mono", monospace';
    const pct = `${sc.syncRate}%`;
    ctx.fillText(pct, bx + 414 - ctx.measureText(pct).width, subY + 72);
  });

  // Footer signature
  ctx.fillStyle = '#8C93A0';
  ctx.font = '500 21px "Pretendard", sans-serif';
  ctx.fillText(
    '포켓팅 Poketing · 얼굴 사진 비저장 온디바이스 분석 · 15체격 × 64종',
    96,
    1436
  );

  // Trigger download
  const pngUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = pngUrl;
  link.download = `poketing-${sp.koName}-${topMatch.syncRate}pct.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
