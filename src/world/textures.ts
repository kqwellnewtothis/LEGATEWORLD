import * as THREE from 'three';

export class TextureRegistry {
  private readonly textures: THREE.Texture[] = [];

  register<T extends THREE.Texture>(tex: T): T {
    this.textures.push(tex);
    return tex;
  }

  dispose(): void {
    for (const tex of this.textures) {
      tex.dispose();
    }
    this.textures.length = 0;
  }
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finishTexture(
  registry: TextureRegistry,
  canvas: HTMLCanvasElement,
  options?: { repeatX?: number; repeatY?: number; srgb?: boolean },
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = options?.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  if (options?.repeatX || options?.repeatY) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(options.repeatX ?? 1, options.repeatY ?? 1);
  }
  tex.needsUpdate = true;
  return registry.register(tex);
}

/** Deterministic pseudo-random helper so textures look crisp & repeatable */
function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createVinylFloorTexture(
  registry: TextureRegistry,
  repeatX = 5,
  repeatY = 6,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const rand = seeded(101);

  ctx.fillStyle = '#B8BCC0';
  ctx.fillRect(0, 0, 256, 256);

  const plankCount = 8;
  const plankH = 256 / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const shade = 176 + Math.floor(rand() * 20) - 8;
    ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 5})`;
    ctx.fillRect(0, i * plankH, 256, plankH - 1);

    // Subtle wood-grain streaks
    ctx.strokeStyle = 'rgba(130, 136, 142, 0.22)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 6; g++) {
      const y = i * plankH + 3 + rand() * (plankH - 6);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y + (rand() - 0.5) * 3);
      ctx.stroke();
    }

    // Staggered plank butt joint
    const jointX = Math.floor(((i * 97 + 40) % 220) + 18);
    ctx.fillStyle = 'rgba(110, 115, 120, 0.35)';
    ctx.fillRect(jointX, i * plankH, 1.5, plankH);

    // Horizontal seam
    ctx.fillStyle = 'rgba(105, 110, 115, 0.3)';
    ctx.fillRect(0, i * plankH + plankH - 1, 256, 1);
  }

  return finishTexture(registry, canvas, { repeatX, repeatY });
}

export function createDarkFloorTexture(
  registry: TextureRegistry,
  repeatX = 2.5,
  repeatY = 2.5,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const rand = seeded(202);

  ctx.fillStyle = '#7A7E82';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle matte stone mottling
  for (let i = 0; i < 420; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 4 + rand() * 14;
    const v = 108 + Math.floor(rand() * 28);
    ctx.fillStyle = `rgba(${v}, ${v + 2}, ${v + 4}, 0.14)`;
    ctx.fillRect(x, y, r, r);
  }

  // Subtle tile grid
  ctx.strokeStyle = 'rgba(72, 76, 80, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 126, 126);
  ctx.strokeRect(129, 1, 126, 126);
  ctx.strokeRect(1, 129, 126, 126);
  ctx.strokeRect(129, 129, 126, 126);

  return finishTexture(registry, canvas, { repeatX, repeatY });
}

export function createConcreteWallTexture(
  registry: TextureRegistry,
  repeatX = 2,
  repeatY = 1.5,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const rand = seeded(303);

  ctx.fillStyle = '#8F918D';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 550; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const w = 8 + rand() * 34;
    const h = 6 + rand() * 22;
    const v = 112 + Math.floor(rand() * 68);
    ctx.fillStyle = `rgba(${v}, ${v - 1}, ${v - 5}, 0.18)`;
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.5, h * 0.5, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  return finishTexture(registry, canvas, { repeatX, repeatY });
}

export function createGrassTexture(
  registry: TextureRegistry,
  repeatX = 3,
  repeatY = 1.6,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const rand = seeded(404);

  ctx.fillStyle = '#3B7A28';
  ctx.fillRect(0, 0, 256, 256);

  const greens = ['#2C5E1C', '#346E22', '#448B2F', '#529C38', '#29571A', '#5EA840'];
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1.8 + rand() * 4.2;
    ctx.fillStyle = greens[Math.floor(rand() * greens.length)];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return finishTexture(registry, canvas, { repeatX, repeatY });
}

export function createExitSignTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 96);
  ctx.fillStyle = '#00B248';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 246, 86);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 58px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EXIT', 128, 51);
  return finishTexture(registry, canvas);
}

export function createLegateGlassDecalTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 128);
  ctx.clearRect(0, 0, 512, 128);

  // Subtle frosted horizontal privacy band
  ctx.fillStyle = 'rgba(232, 238, 242, 0.72)';
  ctx.fillRect(0, 12, 512, 104);

  // Thin accent borders
  ctx.fillStyle = 'rgba(180, 188, 196, 0.65)';
  ctx.fillRect(0, 12, 512, 4);
  ctx.fillRect(0, 112, 512, 4);

  // Brand mark
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 44px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillStyle = '#4A4E52';
  ctx.fillText('LE', 194, 52);
  ctx.fillStyle = '#1F2327';
  ctx.fillText('GATE', 284, 52);

  ctx.font = 'italic 600 22px Georgia, serif';
  ctx.fillStyle = '#52565A';
  ctx.fillText('Built to last', 256, 88);

  return finishTexture(registry, canvas);
}

export function createLegateOrangeDecalTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 96);
  ctx.fillStyle = '#E67E22';
  ctx.fillRect(0, 0, 512, 96);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fillRect(0, 0, 512, 14);
  ctx.fillRect(0, 82, 512, 14);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LEGATE  •  INVISIBLE GRILLE  •  ULTRAZIP', 256, 50);

  return finishTexture(registry, canvas);
}

export function createGentleReminderTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 200);
  // White rounded border background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 256, 200);

  // Orange header block
  ctx.fillStyle = '#EA6A25';
  ctx.fillRect(8, 8, 240, 82);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('GENTLE', 22, 42);
  ctx.fillText('REMINDER', 22, 74);

  // Smiley circle
  ctx.fillStyle = '#F7C927';
  ctx.beginPath();
  ctx.arc(204, 49, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222222';
  ctx.beginPath();
  ctx.arc(195, 43, 3.2, 0, Math.PI * 2);
  ctx.arc(213, 43, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(204, 49, 14, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  // Bullet text lines
  ctx.fillStyle = '#26292C';
  ctx.font = '700 13px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('• LABEL YOUR FOOD', 128, 118);
  ctx.fillText('• KEEP THINGS CLEAN', 128, 144);
  ctx.fillText('• MAX 1 WEEK IN FRIDGE', 128, 170);

  // Magnet dots
  ctx.fillStyle = '#FFD54F';
  ctx.beginPath();
  ctx.arc(18, 18, 8, 0, Math.PI * 2);
  ctx.arc(238, 18, 8, 0, Math.PI * 2);
  ctx.arc(18, 182, 8, 0, Math.PI * 2);
  ctx.arc(238, 182, 8, 0, Math.PI * 2);
  ctx.fill();

  return finishTexture(registry, canvas);
}

export function createVacantSignTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 224);
  ctx.clearRect(0, 0, 128, 224);

  // Green door hanger body
  ctx.fillStyle = '#1B8A3E';
  ctx.beginPath();
  ctx.roundRect(14, 14, 100, 196, 18);
  ctx.fill();

  // Hook cutout at top
  ctx.fillStyle = '#F4F4F2';
  ctx.beginPath();
  ctx.arc(64, 46, 20, 0, Math.PI * 2);
  ctx.fill();

  // Text
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VACANT', 64, 108);

  // Minimalist toilet icon
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.strokeRect(44, 124, 14, 34);
  ctx.beginPath();
  ctx.moveTo(44, 158);
  ctx.lineTo(86, 158);
  ctx.lineTo(82, 180);
  ctx.lineTo(48, 180);
  ctx.closePath();
  ctx.stroke();

  return finishTexture(registry, canvas);
}

export function createLyrecoBoxTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 96);
  ctx.fillStyle = '#F5F7FA';
  ctx.fillRect(0, 0, 128, 96);

  // Blue Lyreco band
  ctx.fillStyle = '#1A2E7A';
  ctx.fillRect(0, 0, 128, 36);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 18px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Lyreco', 64, 24);

  // Bottom blue accent bar
  ctx.fillStyle = '#1A2E7A';
  ctx.fillRect(0, 74, 128, 22);
  ctx.fillStyle = '#1A2E7A';
  ctx.font = '800 20px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('PAPER', 64, 62);

  return finishTexture(registry, canvas);
}

export function createShipPaintingTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 160);
  // Papyrus beige background
  ctx.fillStyle = '#E5D3B3';
  ctx.fillRect(0, 0, 256, 160);

  // Horizontal reed grain
  ctx.strokeStyle = 'rgba(155, 122, 80, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 8; y < 160; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  // Water strip
  ctx.fillStyle = '#4B8BB5';
  ctx.fillRect(14, 118, 228, 26);

  // Galley hull
  ctx.fillStyle = '#B84A39';
  ctx.beginPath();
  ctx.moveTo(26, 98);
  ctx.quadraticCurveTo(128, 134, 232, 92);
  ctx.lineTo(212, 118);
  ctx.quadraticCurveTo(128, 140, 44, 118);
  ctx.closePath();
  ctx.fill();

  // Mast & rigging
  ctx.strokeStyle = '#5B3A29';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 28);
  ctx.lineTo(128, 108);
  ctx.stroke();

  // Wide white sail
  ctx.fillStyle = '#FAF5EB';
  ctx.strokeStyle = '#7A6248';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 42);
  ctx.lineTo(192, 42);
  ctx.quadraticCurveTo(128, 96, 64, 42);
  ctx.fill();
  ctx.stroke();

  // Inner dark frame border
  ctx.strokeStyle = '#3B281E';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 152);

  return finishTexture(registry, canvas);
}

export function createPetraArtworkTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(192, 240);
  // Canyon rock backdrop
  ctx.fillStyle = '#6E3B2E';
  ctx.fillRect(0, 0, 192, 240);

  // Sandstone sunlit bands
  ctx.fillStyle = '#9D533C';
  ctx.fillRect(18, 16, 156, 208);

  // Petra Treasury facade
  ctx.fillStyle = '#D1825C';
  ctx.fillRect(42, 48, 108, 168);

  // Pediment triangle
  ctx.fillStyle = '#E09772';
  ctx.beginPath();
  ctx.moveTo(36, 114);
  ctx.lineTo(96, 86);
  ctx.lineTo(156, 114);
  ctx.closePath();
  ctx.fill();

  // Classical columns
  ctx.fillStyle = '#7F3F2A';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(52 + i * 24, 118, 14, 96);
  }
  ctx.fillStyle = '#3B1C12';
  ctx.fillRect(82, 168, 28, 46);

  // Desert sand foreground
  ctx.fillStyle = '#C9966B';
  ctx.fillRect(0, 212, 192, 28);

  return finishTexture(registry, canvas);
}

export function createCalligraphyTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 288);
  ctx.fillStyle = '#F2EFE6';
  ctx.fillRect(0, 0, 128, 288);

  // Scroll mount border
  ctx.strokeStyle = '#6A5B47';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 112, 272);

  // Artistic brush strokes representing vertical Chinese calligraphy
  ctx.fillStyle = '#1E1D1B';
  ctx.strokeStyle = '#1E1D1B';
  ctx.lineCap = 'round';

  // Large top character
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(42, 54);
  ctx.lineTo(86, 54);
  ctx.moveTo(64, 38);
  ctx.lineTo(64, 96);
  ctx.moveTo(46, 74);
  ctx.lineTo(82, 74);
  ctx.stroke();

  // Three smaller vertical lines of characters
  ctx.lineWidth = 4;
  const cols = [42, 64, 86];
  for (const cx of cols) {
    for (let y = 122; y < 246; y += 26) {
      ctx.beginPath();
      ctx.moveTo(cx - 7, y);
      ctx.lineTo(cx + 7, y + 2);
      ctx.moveTo(cx, y - 5);
      ctx.lineTo(cx - 2, y + 11);
      ctx.stroke();
    }
  }

  // Red seal stamp
  ctx.fillStyle = '#C62828';
  ctx.fillRect(28, 240, 14, 14);

  return finishTexture(registry, canvas);
}

export function createGiantSignTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 160);
  // Iconic Giant green background
  ctx.fillStyle = '#2E7D32';
  ctx.fillRect(0, 0, 512, 160);

  // Yellow bottom accent band
  ctx.fillStyle = '#FDD835';
  ctx.fillRect(0, 128, 512, 32);

  // Yellow emblem disc on left
  ctx.fillStyle = '#FDD835';
  ctx.beginPath();
  ctx.arc(106, 68, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2E7D32';
  ctx.font = '800 56px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('G', 106, 71);

  // Giant wordmark
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 72px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Giant', 168, 72);

  ctx.fillStyle = '#1B5E20';
  ctx.font = '800 18px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HYPERMARKET  •  TAMPINES', 256, 146);

  return finishTexture(registry, canvas);
}

export function createShowroomSignTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 128);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 512, 128);

  ctx.fillStyle = '#E67E22';
  ctx.fillRect(0, 0, 512, 16);
  ctx.fillRect(0, 112, 512, 16);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1F2327';
  ctx.font = '800 42px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('LEGATE SHOWROOM', 256, 54);
  ctx.fillStyle = '#E67E22';
  ctx.font = '700 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('SALES & FIELD COUNTER  •  STEP 1', 256, 90);

  return finishTexture(registry, canvas);
}

export function createProductionSignTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 112);
  ctx.fillStyle = '#22262A';
  ctx.fillRect(0, 0, 512, 112);
  ctx.fillStyle = '#FDD835';
  ctx.fillRect(0, 92, 512, 20);

  ctx.fillStyle = '#FDD835';
  ctx.font = '800 40px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PRODUCTION BAY', 256, 48);

  ctx.fillStyle = '#111418';
  ctx.font = '800 13px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('WAREHOUSE  •  WO & FABRICATION  •  STEP 4', 256, 102);

  return finishTexture(registry, canvas);
}

export function createHazardStripeTexture(
  registry: TextureRegistry,
  repeatX = 6,
  repeatY = 1,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#FDD835';
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = '#22252A';
  for (let i = -128; i < 256; i += 48) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 24, 0);
    ctx.lineTo(i - 104, 128);
    ctx.lineTo(i - 128, 128);
    ctx.closePath();
    ctx.fill();
  }

  return finishTexture(registry, canvas, { repeatX, repeatY });
}

export function createWhatsAppEdoTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 448);

  // Dark bezel screen area
  ctx.fillStyle = '#0F1F18';
  ctx.fillRect(0, 0, 256, 448);

  // WhatsApp green header
  ctx.fillStyle = '#25D366';
  ctx.fillRect(0, 0, 256, 112);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WhatsApp', 128, 66);

  // White chat bubble card
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(24, 138, 208, 180, 22);
  ctx.fill();

  // Bubble badge
  ctx.fillStyle = '#E8F5E9';
  ctx.beginPath();
  ctx.arc(128, 198, 36, 0, Math.PI * 2);
  ctx.fill();

  // Checkmark icon
  ctx.strokeStyle = '#1B8A3E';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(110, 198);
  ctx.lineTo(124, 212);
  ctx.lineTo(148, 184);
  ctx.stroke();

  // e-DO label
  ctx.fillStyle = '#15201A';
  ctx.font = '800 44px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('e-DO', 128, 274);

  ctx.fillStyle = '#53645B';
  ctx.font = '700 18px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Sign to Acknowledge', 128, 302);

  // Bottom action button pill
  ctx.fillStyle = '#25D366';
  ctx.beginPath();
  ctx.roundRect(38, 348, 180, 56, 28);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('SEND 3× CHASE', 128, 383);

  return finishTexture(registry, canvas);
}

export function createGiantTileFloorTexture(
  registry: TextureRegistry,
  repeatX = 4,
  repeatY = 3.5,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#EAEDE8';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#F3F5F1';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);

  ctx.strokeStyle = 'rgba(130, 140, 132, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 128, 128);
  ctx.strokeRect(128, 0, 128, 128);
  ctx.strokeRect(0, 128, 128, 128);
  ctx.strokeRect(128, 128, 128, 128);

  return finishTexture(registry, canvas, { repeatX, repeatY });
}

export function createSignpostTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 64);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#FDD835';
  ctx.fillRect(0, 0, 16, 64);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 24px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('← ISLANDS', 136, 33);
  return finishTexture(registry, canvas);
}

export function createLabelSpriteTexture(
  registry: TextureRegistry,
  title: string,
  subtitle?: string,
  accentColor = '#FB8C00',
): { texture: THREE.CanvasTexture; aspect: number } {
  const w = 512;
  const h = subtitle ? 116 : 84;
  const [canvas, ctx] = makeCanvas(w, h);

  ctx.clearRect(0, 0, w, h);

  // Drop shadow pill
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.beginPath();
  ctx.roundRect(12, 12, w - 24, h - 18, 28);
  ctx.fill();

  // Crisp white pill background
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.beginPath();
  ctx.roundRect(10, 6, w - 24, h - 18, 26);
  ctx.fill();

  // Accent dot/bar on left
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.roundRect(24, 22, 12, h - 50, 6);
  ctx.fill();

  // Main title
  ctx.fillStyle = '#18212B';
  ctx.font = '800 34px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 52, subtitle ? 41 : h * 0.5 - 2);

  if (subtitle) {
    ctx.fillStyle = '#53606E';
    ctx.font = '700 22px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(subtitle, 52, 76);
  }

  const texture = finishTexture(registry, canvas);
  return { texture, aspect: w / h };
}

/**
 * Generates a compact, sleek dark semi-transparent nametag texture (NOT registered
 * in TextureRegistry) so real-time username/outfit updates dispose previous textures cleanly.
 */
export function createNametagTexture(
  name: string,
  accentColor = '#FF5E00',
): { texture: THREE.CanvasTexture; aspect: number } {
  const cleanName = (name.trim() || 'Guest').slice(0, 18);
  const h = 64;
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d')!;
  mctx.font = '700 28px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  const textW = mctx.measureText(cleanName).width;
  const w = Math.max(156, Math.min(440, Math.ceil(textW + 76)));

  const [canvas, ctx] = makeCanvas(w, h);
  ctx.clearRect(0, 0, w, h);

  // Dark semi-transparent pill
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.beginPath();
  ctx.roundRect(4, 6, w - 8, h - 12, 26);
  ctx.fill();

  // Crisp subtle border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Colored outfit dot
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(28, h * 0.5, 9, 0, Math.PI * 2);
  ctx.fill();

  // White text
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(cleanName, 48, h * 0.5 + 1);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return { texture, aspect: w / h };
}

/**
 * Sleek flat architectural floor decal texture painted on floor planes (y = 0.014)
 * to replace mid-air room labels and keep sightlines clear for 30 avatars.
 */
export function createFloorDecalTexture(
  registry: TextureRegistry,
  title: string,
  subtitle?: string,
  accentColor = '#FB8C00',
): { texture: THREE.CanvasTexture; aspect: number } {
  const w = 512;
  const h = subtitle ? 152 : 108;
  const [canvas, ctx] = makeCanvas(w, h);
  ctx.clearRect(0, 0, w, h);

  // Translucent architectural backing band so text reads cleanly over plank seams & dark stone
  ctx.fillStyle = 'rgba(255, 255, 255, 0.74)';
  ctx.beginPath();
  ctx.roundRect(12, 12, w - 24, h - 24, 16);
  ctx.fill();

  // Thin crisp architectural outline
  ctx.strokeStyle = 'rgba(24, 33, 43, 0.2)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Accent bar on left edge
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.roundRect(22, 24, 14, h - 48, 7);
  ctx.fill();

  // Main title
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '800 38px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 4;
  ctx.strokeText(title.toUpperCase(), 52, subtitle ? 56 : h * 0.5 + 1);
  ctx.fillStyle = '#18212B';
  ctx.fillText(title.toUpperCase(), 52, subtitle ? 56 : h * 0.5 + 1);

  if (subtitle) {
    ctx.fillStyle = accentColor;
    ctx.fillRect(52, 86, w - 88, 3);
    ctx.font = '700 24px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = '#334155';
    ctx.fillText(subtitle, 52, 114);
  }

  const texture = finishTexture(registry, canvas);
  return { texture, aspect: w / h };
}

/** Cached small 128x128 emoji texture for floating reactions */
export function createEmoteTexture(
  registry: TextureRegistry,
  emoji: string,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);

  // Soft white glow disc behind emoji for legibility over any wall/floor
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.arc(64, 64, 52, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.font = '64px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, 64, 69);

  return finishTexture(registry, canvas);
}

/** Compact floating chip rendered ONLY above the active/next target SOP station */
export function createTargetChipTexture(
  registry: TextureRegistry,
  text: string,
  accentColor = '#FF5E00',
): { texture: THREE.CanvasTexture; aspect: number } {
  const w = 320;
  const h = 72;
  const [canvas, ctx] = makeCanvas(w, h);
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.roundRect(10, 8, w - 20, h - 16, 28);
  ctx.fill();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 28px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w * 0.5, h * 0.5 + 1);

  const texture = finishTexture(registry, canvas);
  return { texture, aspect: w / h };
}

/**
 * Black felt certificate pinboard mounted on the signature green grass wall
 * (two tidy rows of bizSAFE / Enterprise SG / CaseTrust / Code of Honour certificates).
 */
export function createCertificatePinboardTexture(
  registry: TextureRegistry,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(384, 176);

  // Matte black outer frame
  ctx.fillStyle = '#0D0F12';
  ctx.fillRect(0, 0, 384, 176);
  // Deep charcoal felt board interior
  ctx.fillStyle = '#191D23';
  ctx.fillRect(8, 8, 368, 160);

  // Subtle fabric dots grid
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  for (let y = 16; y < 166; y += 12) {
    for (let x = 16; x < 372; x += 12) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Row 1 & Row 2 certificates (varying real-world proportions)
  const certs: Array<{
    x: number;
    y: number;
    w: number;
    h: number;
    bg: string;
    border?: string;
    accent?: string;
    pinColor: string;
  }> = [
    // Row 1
    { x: 18, y: 18, w: 68, h: 64, bg: '#FAF7F0', border: '#B91C1C', accent: '#1E293B', pinColor: '#3B82F6' },
    { x: 98, y: 18, w: 58, h: 64, bg: '#F5F3EC', accent: '#334155', pinColor: '#F59E0B' },
    { x: 168, y: 18, w: 62, h: 64, bg: '#FFFFFF', accent: '#16A34A', pinColor: '#3B82F6' },
    { x: 242, y: 18, w: 62, h: 64, bg: '#F8F7F2', accent: '#0F172A', pinColor: '#3B82F6' },
    { x: 314, y: 18, w: 52, h: 64, bg: '#FFFFFF', accent: '#B45309', pinColor: '#FACC15' },
    // Row 2
    { x: 20, y: 94, w: 66, h: 62, bg: '#FFFFFF', accent: '#2563EB', pinColor: '#3B82F6' },
    { x: 98, y: 94, w: 80, h: 62, bg: '#FAF8F2', accent: '#64748B', pinColor: '#F59E0B' },
    { x: 190, y: 94, w: 68, h: 62, bg: '#FFFFFF', border: '#0F172A', accent: '#475569', pinColor: '#3B82F6' },
    { x: 270, y: 94, w: 94, h: 62, bg: '#FFFDF5', border: '#DC2626', accent: '#D97706', pinColor: '#3B82F6' },
  ];

  for (const c of certs) {
    ctx.fillStyle = c.bg;
    ctx.fillRect(c.x, c.y, c.w, c.h);

    if (c.border) {
      ctx.strokeStyle = c.border;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(c.x + 1, c.y + 1, c.w - 2, c.h - 2);
    }

    // Header band / crest mark
    ctx.fillStyle = c.accent ?? '#334155';
    ctx.fillRect(c.x + 8, c.y + 10, c.w - 16, 6);

    // Faux printed lines
    ctx.fillStyle = 'rgba(30, 41, 59, 0.35)';
    for (let ly = c.y + 24; ly < c.y + c.h - 14; ly += 8) {
      ctx.fillRect(c.x + 8, ly, c.w - 18 - ((ly * 7) % 10), 2.5);
    }

    // Gold/red seal stamp on last certificate (CaseTrust / Enterprise SG crest)
    if (c.border === '#DC2626' || c.border === '#B91C1C') {
      ctx.fillStyle = '#D97706';
      ctx.beginPath();
      ctx.arc(c.x + c.w - 14, c.y + c.h - 14, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(c.x + c.w - 14, c.y + c.h - 14, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bright magnet pins at top corners
    ctx.fillStyle = c.pinColor;
    ctx.beginPath();
    ctx.arc(c.x + 5, c.y + 5, 3.2, 0, Math.PI * 2);
    ctx.arc(c.x + c.w - 5, c.y + 5, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  return finishTexture(registry, canvas);
}

/**
 * Framed eagle sunset artwork mounted above the certificate pinboard on the grass wall.
 */
export function createEagleSunsetTexture(
  registry: TextureRegistry,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(320, 144);

  // Off-white matte border
  ctx.fillStyle = '#EFE9DD';
  ctx.fillRect(0, 0, 320, 144);

  // Warm sunset sky gradient
  const grad = ctx.createLinearGradient(16, 16, 16, 128);
  grad.addColorStop(0, '#FDE68A');
  grad.addColorStop(0.35, '#F59E0B');
  grad.addColorStop(0.75, '#EA580C');
  grad.addColorStop(1, '#7C2D12');
  ctx.fillStyle = grad;
  ctx.fillRect(14, 14, 292, 116);

  // Glowing low sun disc
  ctx.fillStyle = 'rgba(255, 251, 235, 0.88)';
  ctx.beginPath();
  ctx.arc(178, 92, 34, 0, Math.PI * 2);
  ctx.fill();

  // Horizontal cloud streaks
  ctx.fillStyle = 'rgba(254, 215, 170, 0.35)';
  ctx.fillRect(28, 36, 98, 6);
  ctx.fillRect(184, 28, 92, 5);
  ctx.fillRect(46, 56, 74, 4);

  // Dark mountain & pine tree ridge silhouette along bottom
  ctx.fillStyle = '#291711';
  ctx.beginPath();
  ctx.moveTo(14, 130);
  ctx.lineTo(14, 96);
  ctx.lineTo(52, 82);
  ctx.lineTo(88, 94);
  ctx.lineTo(132, 76);
  ctx.lineTo(168, 100);
  ctx.lineTo(222, 88);
  ctx.lineTo(266, 98);
  ctx.lineTo(306, 84);
  ctx.lineTo(306, 130);
  ctx.closePath();
  ctx.fill();

  // Soaring silhouetted eagle flying across the sunset
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.moveTo(116, 62);
  // Left wing swept high
  ctx.quadraticCurveTo(88, 30, 56, 36);
  ctx.quadraticCurveTo(78, 52, 102, 66);
  // Body & tail
  ctx.lineTo(126, 78);
  ctx.lineTo(146, 84);
  ctx.lineTo(138, 70);
  // Right wing swept outward
  ctx.quadraticCurveTo(166, 46, 198, 48);
  ctx.quadraticCurveTo(170, 62, 146, 68);
  ctx.closePath();
  ctx.fill();

  // Subtle head / beak highlight
  ctx.fillStyle = '#44403C';
  ctx.beginPath();
  ctx.arc(143, 66, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Inner dark matting edge
  ctx.strokeStyle = 'rgba(28, 25, 23, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, 292, 116);

  return finishTexture(registry, canvas);
}

/** 256×256 grayscale plank bump map aligned identically with createVinylFloorTexture (seed 101) */
export function createVinylBumpTexture(
  registry: TextureRegistry,
  repeatX = 4.6,
  repeatY = 6.0,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const rand = seeded(101);

  ctx.fillStyle = '#C8C8C8';
  ctx.fillRect(0, 0, 256, 256);

  const plankCount = 8;
  const plankH = 256 / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const shade = 192 + Math.floor(rand() * 18) - 8;
    ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
    ctx.fillRect(0, i * plankH, 256, plankH - 1.5);

    ctx.strokeStyle = 'rgba(130, 130, 130, 0.35)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 6; g++) {
      const y = i * plankH + 3 + rand() * (plankH - 6);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y + (rand() - 0.5) * 3);
      ctx.stroke();
    }

    const jointX = Math.floor(((i * 97 + 40) % 220) + 18);
    ctx.fillStyle = '#383838';
    ctx.fillRect(jointX, i * plankH, 2, plankH);
    ctx.fillRect(0, i * plankH + plankH - 1.5, 256, 1.5);
  }

  return finishTexture(registry, canvas, { repeatX, repeatY, srgb: false });
}

/** 256×256 grayscale architectural concrete bump map (seed 303) */
export function createConcreteBumpTexture(
  registry: TextureRegistry,
  repeatX = 1.8,
  repeatY = 1.4,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const rand = seeded(303);

  ctx.fillStyle = '#929292';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 650; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const w = 6 + rand() * 28;
    const h = 4 + rand() * 20;
    const v = 106 + Math.floor(rand() * 82);
    ctx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.25)`;
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.5, h * 0.5, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 500; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 0.8 + rand() * 1.8;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(65, 65, 65, 0.35)' : 'rgba(215, 215, 215, 0.28)';
    ctx.fillRect(x, y, r, r);
  }

  return finishTexture(registry, canvas, { repeatX, repeatY, srgb: false });
}

/** 256×256 grayscale turf bump map for tactile artificial grass wall relief (seed 404) */
export function createGrassBumpTexture(
  registry: TextureRegistry,
  repeatX = 3.2,
  repeatY = 1.6,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const rand = seeded(404);

  ctx.fillStyle = '#2E2E2E';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2000; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1.4 + rand() * 3.8;
    const v = 175 + Math.floor(rand() * 80);
    ctx.fillStyle = `rgb(${v}, ${v}, ${v})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return finishTexture(registry, canvas, { repeatX, repeatY, srgb: false });
}

/** Crisp procedural Office / Synergix ERP UI texture for desktop monitors */
export function createMonitorUiTexture(
  registry: TextureRegistry,
  variant: 'office' | 'synergix' = 'office',
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 144);

  if (variant === 'synergix') {
    ctx.fillStyle = '#0F1F24';
    ctx.fillRect(0, 0, 256, 144);
    ctx.fillStyle = '#0E8A72';
    ctx.fillRect(0, 0, 256, 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 11px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SYNERGIX ERP • SO VERIFY', 10, 15);

    ctx.fillStyle = '#142A30';
    ctx.fillRect(0, 24, 46, 120);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i === 1 ? '#1EE3B3' : 'rgba(255,255,255,0.22)';
      ctx.fillRect(8, 34 + i * 18, 30, 8);
    }

    const cardColors = ['#1EE3B3', '#38BDF8', '#FBBF24'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#18333B';
      ctx.fillRect(54 + i * 65, 32, 58, 34);
      ctx.fillStyle = cardColors[i];
      ctx.fillRect(58 + i * 65, 38, 22, 5);
      ctx.fillStyle = '#E2F8F3';
      ctx.fillRect(58 + i * 65, 49, 44, 9);
    }

    ctx.fillStyle = '#10B981';
    ctx.fillRect(194, 4, 52, 16);
    ctx.fillStyle = '#062C22';
    ctx.font = '900 9px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAID ✓', 220, 15);

    ctx.fillStyle = '#162F36';
    ctx.fillRect(54, 74, 192, 60);
    for (let r = 0; r < 4; r++) {
      ctx.fillStyle = r % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.02)';
      ctx.fillRect(58, 79 + r * 13, 184, 10);
      ctx.fillStyle = '#7DD3FC';
      ctx.fillRect(62, 82 + r * 13, 38, 4);
      ctx.fillStyle = 'rgba(226,232,240,0.45)';
      ctx.fillRect(108, 82 + r * 13, 76, 4);
      ctx.fillStyle = '#34D399';
      ctx.fillRect(198, 82 + r * 13, 36, 4);
    }
  } else {
    ctx.fillStyle = '#F4F7FA';
    ctx.fillRect(0, 0, 256, 144);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, 256, 20);
    ctx.fillStyle = '#FF5E00';
    ctx.fillRect(8, 6, 8, 8);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(22, 7, 64, 5);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(198, 6, 48, 8);

    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(0, 20, 38, 124);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i === 0 ? '#3B82F6' : '#94A3B8';
      ctx.fillRect(7, 29 + i * 16, 24, 7);
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(46, 28, 120, 106);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    for (let r = 0; r < 7; r++) {
      const y = 28 + r * 15;
      ctx.beginPath();
      ctx.moveTo(46, y);
      ctx.lineTo(166, y);
      ctx.stroke();
      if (r > 0) {
        ctx.fillStyle = r % 2 === 0 ? '#64748B' : '#94A3B8';
        ctx.fillRect(51, y - 10, 32, 4);
        ctx.fillStyle = r === 2 ? '#FB8C00' : '#0EA5E9';
        ctx.fillRect(92, y - 10, 26 + ((r * 13) % 24), 4);
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(148, y - 10, 13, 4);
      }
    }
    ctx.fillStyle = '#0EA5E9';
    ctx.fillRect(46, 28, 120, 14);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(174, 28, 74, 52);
    const heights = [18, 30, 22, 36, 28];
    heights.forEach((bh, i) => {
      ctx.fillStyle = i === 3 ? '#FF5E00' : '#3B82F6';
      ctx.fillRect(182 + i * 12, 74 - bh, 8, bh);
    });

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(174, 86, 74, 48);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(182, 94, 58, 32);
    for (let gx = 192; gx < 240; gx += 10) {
      ctx.beginPath();
      ctx.moveTo(gx, 94);
      ctx.lineTo(gx, 126);
      ctx.stroke();
    }
  }

  return finishTexture(registry, canvas);
}

/**
 * 128×128 feathered dark rounded-rect shadow texture built with concentric rounded rects
 * (no ctx.filter so iOS Safari renders soft furniture contact shadows reliably).
 */
export function createSoftRectShadowTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);

  const passes = 14;
  for (let i = 0; i < passes; i++) {
    const t = i / (passes - 1);
    const inset = 4 + t * 22;
    const radius = Math.max(4, 26 - t * 14);
    const alpha = 0.08 + t * 0.075;
    ctx.fillStyle = `rgba(15, 23, 42, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.roundRect(inset, inset, 128 - inset * 2, 128 - inset * 2, radius);
    ctx.fill();
  }

  return finishTexture(registry, canvas);
}

/** Smooth 64×64 radial contact shadow texture for rounded avatars */
export function createSoftCircleShadowTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(64, 64);
  ctx.clearRect(0, 0, 64, 64);

  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.92)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.45)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  return finishTexture(registry, canvas);
}

/** Smooth vertical daylight gradient for the inverted sky dome sphere */
export function createSkyDomeTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(32, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#7AB8EB');
  grad.addColorStop(0.32, '#9DC8EE');
  grad.addColorStop(0.52, '#F0F5FA');
  grad.addColorStop(0.66, '#E4EDF5');
  grad.addColorStop(1.0, '#D2DFEC');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 256);

  return finishTexture(registry, canvas);
}

/**
 * Unregistered pill badge texture for short-lived rising "+ SO" / "DEAL CLOSED!" popups.
 * Caller MUST dispose the returned texture when the popup finishes.
 */
export function createPopupBadgeTexture(
  text: string,
  bgColor = '#0E8A72',
): { texture: THREE.CanvasTexture; aspect: number } {
  const h = 64;
  const measure = document.createElement('canvas').getContext('2d')!;
  measure.font = '800 28px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  const textW = measure.measureText(text).width;
  const w = Math.max(150, Math.min(480, Math.ceil(textW + 52)));

  const [canvas, ctx] = makeCanvas(w, h);
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.beginPath();
  ctx.roundRect(6, 10, w - 12, h - 14, 26);
  ctx.fill();

  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(4, 6, w - 8, h - 14, 26);
  ctx.fill();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 28px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w * 0.5, h * 0.5 - 1);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return { texture, aspect: w / h };
}

/** Soft 128×128 radial gradient for baked interior LED & window light pools */
export function createLightPoolTexture(
  registry: TextureRegistry,
  r: number,
  g: number,
  b: number,
  centerAlpha = 0.34,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0.0, `rgba(${r}, ${g}, ${b}, ${centerAlpha})`);
  grad.addColorStop(0.48, `rgba(${r}, ${g}, ${b}, ${centerAlpha * 0.48})`);
  grad.addColorStop(1.0, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return finishTexture(registry, canvas);
}

/** Soft vertical trapezoid sunbeam gradient for window daylight shafts */
export function createSunbeamTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0.0, 'rgba(255, 246, 214, 0.32)');
  grad.addColorStop(0.45, 'rgba(255, 244, 206, 0.16)');
  grad.addColorStop(1.0, 'rgba(255, 244, 206, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(108, 0);
  ctx.lineTo(126, 128);
  ctx.lineTo(2, 128);
  ctx.closePath();
  ctx.fill();
  return finishTexture(registry, canvas);
}

/** Crisp white glowing forward chevron texture (tinted via material.color) for objective trail */
export function createTrailChevronTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);
  ctx.save();
  ctx.shadowColor = 'rgba(255, 255, 255, 0.85)';
  ctx.shadowBlur = 14;
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(24, 86);
  ctx.lineTo(64, 42);
  ctx.lineTo(104, 86);
  ctx.stroke();
  ctx.restore();
  return finishTexture(registry, canvas);
}

/** Vibrant supermarket promo header sign for Giant Instant Noodles display */
export function createNoodlesPromoSignTexture(registry: TextureRegistry): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 96);
  ctx.fillStyle = '#E53935';
  ctx.fillRect(0, 0, 256, 96);

  ctx.strokeStyle = '#FDD835';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 88);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('🍜 INSTANT NOODLES', 128, 36);

  ctx.fillStyle = '#FDD835';
  ctx.font = '900 20px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('PROMO $2.95', 128, 66);

  return finishTexture(registry, canvas);
}

