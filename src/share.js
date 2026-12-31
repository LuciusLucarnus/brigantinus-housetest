import { APP_TITLE, CREDITS } from './data.js';

export const CREST_EXTENSIONS = ['svg', 'png', 'webp', 'jpg', 'jpeg'];

export function buildShareText(house, pageUrl) {
  const lines = [`Mein Ergebnis beim ${APP_TITLE}: ${house.name}.`];
  if (house.motto) lines.push(`„${house.motto}“`);
  lines.push(`Wappentier: ${house.animal} · Farben: ${house.colors}`);
  lines.push(house.takeaway);
  lines.push(`Teste dich auch: ${pageUrl}`);
  lines.push(`Fan-Quiz nach ${CREDITS.quizAuthor} (testedich.de) · Welt von ${CREDITS.worldAuthor} / ${CREDITS.worldName}.`);
  return lines.join('\n');
}

export async function copyTextToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      // In eingebetteten Browsern kann die Clipboard-API ohne Antwort hängen bleiben.
      const ok = await Promise.race([
        navigator.clipboard.writeText(text).then(() => true, () => false),
        new Promise((resolve) => setTimeout(() => resolve(false), 900)),
      ]);
      if (ok) return true;
    }
  } catch {
    // Fallback unten
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    area.style.top = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Bild konnte nicht geladen werden'));
    img.src = src;
  });
}

export async function loadCrestImage(house) {
  for (const ext of CREST_EXTENSIONS) {
    try {
      const img = await loadImage(new URL(`crests/${house.crestBase}.${ext}`, window.location.href).href);
      return img;
    } catch {
      // nächste Endung versuchen
    }
  }
  return null;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const words = String(text).split(' ').filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  const shown = lines.slice(0, maxLines);
  if (lines.length > maxLines) {
    let last = shown[maxLines - 1];
    while (ctx.measureText(`${last} …`).width > maxWidth && last.length > 1) last = last.slice(0, -1);
    shown[maxLines - 1] = `${last} …`;
  }
  shown.forEach((line, index) => ctx.fillText(line, x, y + index * lineHeight));
  return y + shown.length * lineHeight;
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export async function buildShareImage(house, pageUrl) {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Schriften sind optional
    }
  }
  const W = 1200;
  const H = 630;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const crest = await loadCrestImage(house);

  // Hintergrund
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, house.deep || '#070b18');
  bg.addColorStop(0.55, '#070b18');
  bg.addColorStop(1, '#03050c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Sternenstaub
  let seed = 1234567;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 150; i += 1) {
    const x = rand() * W;
    const y = rand() * H;
    const r = rand() * 1.7 + 0.3;
    ctx.fillStyle = `rgba(255,${220 + Math.floor(rand() * 35)},${180 + Math.floor(rand() * 60)},${0.16 + rand() * 0.45})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hausfarbener Schein hinter dem Wappen
  const glow = ctx.createRadialGradient(930, 290, 20, 930, 290, 360);
  glow.addColorStop(0, `${house.accent}88`);
  glow.addColorStop(0.45, `${house.accent}33`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(500, -70, 760, 760);

  // goldener Rahmen
  ctx.strokeStyle = 'rgba(232,199,122,.55)';
  ctx.lineWidth = 2;
  roundRect(ctx, 26, 26, W - 52, H - 52, 26);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,199,122,.2)';
  ctx.lineWidth = 1;
  roundRect(ctx, 36, 36, W - 72, H - 72, 20);
  ctx.stroke();

  // Wappen
  if (crest) {
    const maxH = 500;
    const maxW = 390;
    const ratio = Math.min(maxW / crest.width, maxH / crest.height);
    const cw = crest.width * ratio;
    const ch = crest.height * ratio;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.55)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 16;
    ctx.drawImage(crest, 930 - cw / 2, 292 - ch / 2, cw, ch);
    ctx.restore();
  }

  // Textspalte
  const x = 76;
  ctx.textBaseline = 'top';
  ctx.fillStyle = house.gold || '#e8c77a';
  ctx.font = '600 17px Cinzel, Georgia, serif';
  ctx.letterSpacing = '4px';
  ctx.fillText('BRIGANTINUS HÄUSERTEST', x, 68);
  ctx.letterSpacing = '0px';

  // Hausname, passend verkleinert
  let nameSize = 78;
  ctx.font = `800 ${nameSize}px Cinzel, Georgia, serif`;
  while (ctx.measureText(house.name).width > 655 && nameSize > 40) {
    nameSize -= 2;
    ctx.font = `800 ${nameSize}px Cinzel, Georgia, serif`;
  }
  const nameGradient = ctx.createLinearGradient(x, 120, x + 640, 210);
  nameGradient.addColorStop(0, '#fff8ea');
  nameGradient.addColorStop(1, house.accentSoft || '#f3dfb2');
  ctx.fillStyle = nameGradient;
  ctx.fillText(house.name, x, 108);
  let y = 108 + nameSize + 18;

  if (house.motto) {
    ctx.fillStyle = '#f1dcae';
    ctx.font = 'italic 500 32px "Crimson Pro", Georgia, serif';
    ctx.fillText(`„${house.motto}“`, x, y);
    y += 52;
  }

  ctx.fillStyle = 'rgba(232,199,122,.65)';
  ctx.fillRect(x, y, 92, 2);
  y += 26;

  // Fakten
  ctx.font = '500 24px Manrope, system-ui, sans-serif';
  ctx.fillStyle = '#aeb8cf';
  ctx.fillText('WAPPENTIER', x, y);
  ctx.fillStyle = '#f6efe2';
  ctx.font = '600 27px Manrope, system-ui, sans-serif';
  ctx.fillText(house.animal, x + 170, y - 2);
  y += 42;
  ctx.font = '500 24px Manrope, system-ui, sans-serif';
  ctx.fillStyle = '#aeb8cf';
  ctx.fillText('FARBEN', x, y);
  ctx.fillStyle = '#f6efe2';
  ctx.font = '600 27px Manrope, system-ui, sans-serif';
  ctx.fillText(house.colors, x + 170, y - 2);
  y += 42;
  ctx.font = '500 24px Manrope, system-ui, sans-serif';
  ctx.fillStyle = '#aeb8cf';
  ctx.fillText('SCHWERPUNKTE', x, y);
  y += 36;
  ctx.fillStyle = '#e8e2f2';
  ctx.font = '500 25px Manrope, system-ui, sans-serif';
  y = wrapText(ctx, house.focus, x, y, 680, 34, 2);
  y += 18;

  // Mitnehmen
  ctx.fillStyle = house.accentSoft || '#f4e0ba';
  ctx.font = 'italic 500 29px "Crimson Pro", Georgia, serif';
  y = wrapText(ctx, house.takeaway, x, y, 680, 37, 3);

  // Fußzeile: URL und Credit in zwei Zeilen, URL passend verkleinert
  const shortUrl = pageUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
  let urlSize = 18;
  ctx.font = `600 ${urlSize}px Manrope, system-ui, sans-serif`;
  while (ctx.measureText(shortUrl).width > 680 && urlSize > 10) {
    urlSize -= 1;
    ctx.font = `600 ${urlSize}px Manrope, system-ui, sans-serif`;
  }
  ctx.fillStyle = 'rgba(232,199,122,.85)';
  ctx.fillText(shortUrl, x, H - 96);
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  ctx.font = '500 15px Manrope, system-ui, sans-serif';
  ctx.fillText(`Fan-Quiz nach ${CREDITS.quizAuthor} (testedich.de) · Welt von ${CREDITS.worldAuthor} / ${CREDITS.worldName}`, x, H - 66);

  return canvas;
}

export function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Canvas konnte nicht exportiert werden'));
    }, 'image/png');
  });
}

export async function downloadShareImage(house, pageUrl) {
  const canvas = await buildShareImage(house, pageUrl);
  const blob = await canvasToBlob(canvas);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `brigantinus-${house.id}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function shareResult(house, pageUrl) {
  const text = buildShareText(house, pageUrl);
  const canShareFiles = typeof File !== 'undefined' && navigator.canShare;
  if (navigator.share) {
    try {
      if (canShareFiles) {
        const canvas = await buildShareImage(house, pageUrl);
        const blob = await canvasToBlob(canvas);
        const file = new File([blob], `brigantinus-${house.id}.png`, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ title: APP_TITLE, text, files: [file] });
          return 'shared';
        }
      }
      await navigator.share({ title: APP_TITLE, text, url: pageUrl });
      return 'shared';
    } catch (error) {
      if (error && error.name === 'AbortError') return 'aborted';
    }
  }
  const copied = await copyTextToClipboard(text);
  return copied ? 'copied' : 'failed';
}
