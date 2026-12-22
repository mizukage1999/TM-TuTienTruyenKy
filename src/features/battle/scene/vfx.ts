import * as Phaser from 'phaser';
import type { VfxId } from '@/domain/types';

export const VFX_COLORS: Record<VfxId, { main: number; light: number }> = {
  sword: { main: 0x4aa8ff, light: 0xd8f0ff },
  fire: { main: 0xff6a2b, light: 0xffd68a },
  thunder: { main: 0x9a6bff, light: 0xf0e4ff },
  shield: { main: 0x56c6ae, light: 0xd6fff4 },
  ice: { main: 0x8fdcff, light: 0xffffff },
  gold: { main: 0xf3b94f, light: 0xfff3cf },
  poison: { main: 0x7ac74f, light: 0xdcffb0 },
  shadow: { main: 0x8a4fe0, light: 0xe2c8ff },
  wood: { main: 0x4fd08f, light: 0xe4ffe9 },
  ink: { main: 0x2a3147, light: 0xc3cde6 },
  blood: { main: 0xd8323f, light: 0xffc0b8 },
};

/** Tạo các texture dùng chung cho hiệu ứng, không cần tệp ảnh ngoài. */
export function createVfxTextures(scene: Phaser.Scene) {
  if (scene.textures.exists('fx-glow')) return;

  const paint = (key: string, width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) => {
    const texture = scene.textures.createCanvas(key, width, height);
    if (!texture) return;
    draw(texture.getContext());
    texture.refresh();
  };

  paint('fx-glow', 128, 128, (ctx) => {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.3, 'rgba(255,255,255,.55)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  });

  paint('fx-shadow', 128, 48, (ctx) => {
    ctx.scale(1, 48 / 128);
    const gradient = ctx.createRadialGradient(64, 64, 8, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(4,8,22,.72)');
    gradient.addColorStop(1, 'rgba(4,8,22,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  });

  // Trận đồ dưới chân: vòng tròn kép, vạch chia và hai tam giác lồng nhau.
  paint('fx-circle', 256, 256, (ctx) => {
    ctx.translate(128, 128);
    ctx.strokeStyle = '#fff';
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 8;
    for (const [radius, width] of [[116, 4], [100, 1.5], [64, 2]] as const) {
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.moveTo(0, -102);
      ctx.lineTo(0, i % 3 === 0 ? -114 : -108);
      ctx.stroke();
      ctx.rotate(Math.PI / 12);
    }
    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const angle = (i * Math.PI * 2) / 3 + k * Math.PI;
        ctx.lineTo(Math.sin(angle) * 98, -Math.cos(angle) * 98);
      }
      ctx.closePath();
      ctx.stroke();
    }
  });

  paint('fx-slash', 256, 128, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 256, 0);
    gradient.addColorStop(0, 'rgba(255,255,255,0)');
    gradient.addColorStop(0.65, 'rgba(255,255,255,.9)');
    gradient.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(4, 112);
    ctx.quadraticCurveTo(120, -22, 252, 40);
    ctx.quadraticCurveTo(130, 22, 4, 112);
    ctx.fill();
  });

  paint('fx-sword', 40, 220, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 220);
    gradient.addColorStop(0, 'rgba(255,255,255,0)');
    gradient.addColorStop(0.45, 'rgba(255,255,255,.85)');
    gradient.addColorStop(1, '#fff');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(20, 220);
    ctx.lineTo(29, 178);
    ctx.lineTo(25, 0);
    ctx.lineTo(15, 0);
    ctx.lineTo(11, 178);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(5, 58, 30, 7);
  });

  paint('fx-leaf', 28, 28, (ctx) => {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(3, 25);
    ctx.quadraticCurveTo(2, 4, 25, 3);
    ctx.quadraticCurveTo(26, 24, 3, 25);
    ctx.fill();
  });

  paint('fx-shard', 24, 56, (ctx) => {
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(24, 36);
    ctx.lineTo(12, 56);
    ctx.lineTo(0, 36);
    ctx.closePath();
    ctx.fill();
  });

  paint('fx-blot', 96, 96, (ctx) => {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    for (let i = 0; i <= 22; i++) {
      const radius = i % 2 === 0 ? 44 - (i % 5) * 3 : 25 + (i % 4) * 3;
      const angle = (i / 22) * Math.PI * 2;
      ctx.lineTo(48 + Math.cos(angle) * radius, 48 + Math.sin(angle) * radius);
    }
    ctx.closePath();
    ctx.fill();
  });

  paint('fx-dome', 200, 240, (ctx) => {
    const gradient = ctx.createRadialGradient(100, 120, 40, 100, 120, 118);
    gradient.addColorStop(0, 'rgba(255,255,255,.04)');
    gradient.addColorStop(0.8, 'rgba(255,255,255,.2)');
    gradient.addColorStop(1, 'rgba(255,255,255,.75)');
    ctx.fillStyle = gradient;
    ctx.strokeStyle = 'rgba(255,255,255,.95)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3 - Math.PI / 2;
      ctx.lineTo(100 + Math.cos(angle) * 94, 120 + Math.sin(angle) * 116);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
}

const DEPTH = 5000;
const { ADD, NORMAL } = Phaser.BlendModes;

function burst(
  scene: Phaser.Scene,
  x: number,
  y: number,
  texture: string,
  config: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig,
  count: number,
) {
  const emitter = scene.add.particles(x, y, texture, { emitting: false, blendMode: ADD, ...config }).setDepth(DEPTH + 2);
  emitter.explode(count);
  scene.time.delayedCall(1400, () => emitter.destroy());
}

function fading(
  scene: Phaser.Scene,
  image: Phaser.GameObjects.Image | Phaser.GameObjects.Graphics,
  tween: Omit<Phaser.Types.Tweens.TweenBuilderConfig, 'targets'>,
) {
  scene.tweens.add({ targets: image, onComplete: () => image.destroy(), ...tween });
}

function ring(scene: Phaser.Scene, x: number, y: number, color: number, size: number) {
  const image = scene.add.image(x, y, 'fx-circle').setTint(color).setBlendMode(ADD).setDepth(DEPTH - 4500);
  image.setDisplaySize(size * 0.4, size * 0.14);
  fading(scene, image, { displayWidth: size * 1.5, displayHeight: size * 0.5, alpha: 0, duration: 620, ease: 'Cubic.easeOut' });
}

function slash(scene: Phaser.Scene, x: number, y: number, color: number, size: number, angle: number, delay = 0) {
  const image = scene.add.image(x, y, 'fx-slash').setTint(color).setBlendMode(ADD).setDepth(DEPTH + 3).setAngle(angle);
  image.setDisplaySize(size * 0.35, size * 0.22).setAlpha(0);
  fading(scene, image, {
    delay,
    displayWidth: size * 1.35,
    displayHeight: size * 0.5,
    alpha: { from: 1, to: 0 },
    duration: 300,
    ease: 'Cubic.easeOut',
  });
}

function lightning(scene: Phaser.Scene, x: number, y: number, size: number, color: number) {
  const graphics = scene.add.graphics().setBlendMode(ADD).setDepth(DEPTH + 3);
  const top = y - size * 2.4;
  const points = Array.from({ length: 9 }, (_, i) => ({
    x: i === 8 ? x : x + Phaser.Math.Between(-size * 0.2, size * 0.2),
    y: Phaser.Math.Linear(top, y + size * 0.35, i / 8),
  }));
  for (const [width, tint, alpha] of [[16, color, 0.3], [7, color, 0.8], [2.5, 0xffffff, 1]] as const) {
    graphics.lineStyle(width, tint, alpha);
    graphics.strokePoints(points as Phaser.Math.Vector2[]);
  }
  fading(scene, graphics, { alpha: 0, duration: 340, ease: 'Expo.easeIn' });
}

/** Hiệu ứng trúng đích tại giữa thân nhân vật. `size` là chiều cao nhân vật. */
export function playImpact(scene: Phaser.Scene, vfx: VfxId, x: number, y: number, size: number, strong: boolean) {
  const { main, light } = VFX_COLORS[vfx];
  const power = strong ? 1.35 : 1;
  const amount = strong ? 26 : 14;

  const flash = scene.add.image(x, y, 'fx-glow').setTint(light).setBlendMode(ADD).setDepth(DEPTH + 1);
  flash.setDisplaySize(size * 0.5, size * 0.5);
  fading(scene, flash, { displayWidth: size * 1.3 * power, displayHeight: size * 1.3 * power, alpha: 0, duration: 320 });

  switch (vfx) {
    case 'sword':
      if (strong) {
        for (let i = 0; i < 3; i++) {
          const targetX = x + (i - 1) * size * 0.17;
          const sword = scene.add.image(targetX, y - size * 1.7, 'fx-sword').setOrigin(0.5, 1).setTint(light).setBlendMode(ADD).setDepth(DEPTH + 3);
          sword.setDisplaySize(size * 0.14, size * 0.8);
          fading(scene, sword, { y: y + size * 0.45, alpha: { from: 1, to: 0.15 }, duration: 240, delay: i * 55, ease: 'Quad.easeIn' });
        }
      }
      slash(scene, x, y, light, size * power, -24);
      break;
    case 'shadow':
      slash(scene, x, y, main, size * power, -32);
      slash(scene, x, y, light, size * power, 148, 90);
      break;
    case 'blood':
      slash(scene, x, y, main, size * 1.15 * power, 18);
      slash(scene, x, y, light, size * power, -38, 70);
      break;
    case 'thunder':
      lightning(scene, x, y, size, main);
      if (strong) scene.time.delayedCall(90, () => lightning(scene, x + size * 0.12, y, size, light));
      break;
    case 'gold':
    case 'shield':
      ring(scene, x, y + size * 0.45, main, size * power);
      break;
    default:
      break;
  }

  const spray = { speed: { min: size * 0.5, max: size * 1.8 * power }, lifespan: { min: 260, max: 620 } };
  switch (vfx) {
    case 'fire':
      burst(scene, x, y + size * 0.25, 'fx-glow', {
        speedX: { min: -size * 0.45, max: size * 0.45 }, speedY: { min: -size * 1.7, max: -size * 0.3 },
        scale: { start: size / 430, end: 0 }, tint: [main, light, 0xff3a1a], lifespan: { min: 320, max: 760 },
      }, amount * 1.6);
      break;
    case 'poison':
      burst(scene, x, y + size * 0.2, 'fx-glow', {
        speedX: { min: -size * 0.6, max: size * 0.6 }, speedY: { min: -size * 0.9, max: 0 },
        scale: { start: size / 520, end: size / 1600 }, alpha: { start: 0.9, end: 0 }, tint: [main, light], lifespan: { min: 420, max: 900 },
      }, amount * 1.4);
      break;
    case 'ice':
      burst(scene, x, y, 'fx-shard', {
        ...spray, rotate: { min: 0, max: 360 }, scale: { start: size / 380, end: 0 }, tint: [main, light],
      }, amount);
      break;
    case 'wood':
      burst(scene, x, y, 'fx-leaf', {
        ...spray, gravityY: size * 1.2, rotate: { start: 0, end: 360 }, scale: { start: size / 300, end: 0 }, tint: [main, light],
        blendMode: NORMAL,
      }, amount);
      break;
    case 'ink':
      burst(scene, x, y, 'fx-blot', {
        ...spray, rotate: { min: 0, max: 360 }, scale: { start: size / 420, end: size / 1400 }, alpha: { start: 0.95, end: 0 },
        tint: [0x11151f, main, light], blendMode: NORMAL,
      }, amount);
      break;
    default:
      burst(scene, x, y, 'fx-glow', { ...spray, scale: { start: size / 900, end: 0 }, tint: [main, light] }, amount);
  }
}

/** Linh khí dâng lên khi hồi máu hoặc nhận buff. */
export function playBlessing(scene: Phaser.Scene, x: number, feetY: number, size: number, vfx: VfxId) {
  const { main, light } = VFX_COLORS[vfx];
  ring(scene, x, feetY, main, size);
  burst(scene, x, feetY - size * 0.1, vfx === 'wood' ? 'fx-leaf' : 'fx-glow', {
    x: { min: -size * 0.28, max: size * 0.28 }, speedY: { min: -size * 1.1, max: -size * 0.4 }, speedX: { min: -12, max: 12 },
    scale: { start: vfx === 'wood' ? size / 340 : size / 1100, end: 0 }, tint: [main, light], lifespan: { min: 480, max: 900 },
  }, 16);
}

export function playShield(scene: Phaser.Scene, x: number, y: number, size: number) {
  const dome = scene.add.image(x, y, 'fx-dome').setTint(0x7be8d2).setBlendMode(ADD).setDepth(DEPTH + 1);
  dome.setDisplaySize(size * 0.45, size * 0.6);
  fading(scene, dome, { displayWidth: size * 0.95, displayHeight: size * 1.2, alpha: { from: 1, to: 0 }, duration: 720, ease: 'Cubic.easeOut' });
}

/** Tụ khí trước khi thi triển. */
export function playCharge(scene: Phaser.Scene, x: number, y: number, size: number, vfx: VfxId) {
  const { main, light } = VFX_COLORS[vfx];
  ring(scene, x, y + size * 0.5, main, size * 1.1);
  const glow = scene.add.image(x, y, 'fx-glow').setTint(light).setBlendMode(ADD).setDepth(DEPTH + 1).setAlpha(0);
  glow.setDisplaySize(size, size);
  fading(scene, glow, { alpha: 0.75, displayWidth: size * 0.4, displayHeight: size * 0.4, duration: 280, ease: 'Quad.easeIn' });
}

/** Đạn phép bay tới mục tiêu, để lại vệt sáng. */
export function playProjectile(
  scene: Phaser.Scene,
  from: { x: number; y: number },
  to: { x: number; y: number },
  size: number,
  vfx: VfxId,
  duration: number,
) {
  const { main, light } = VFX_COLORS[vfx];
  const orb = scene.add.image(from.x, from.y, 'fx-glow').setTint(light).setBlendMode(vfx === 'ink' ? NORMAL : ADD).setDepth(DEPTH + 2);
  orb.setDisplaySize(size * 0.3, size * 0.3);
  const trail = scene.add
    .particles(0, 0, 'fx-glow', {
      follow: orb, frequency: 12, lifespan: 240, scale: { start: size / 620, end: 0 }, tint: main, blendMode: ADD, alpha: { start: 0.8, end: 0 },
    })
    .setDepth(DEPTH + 1);
  scene.tweens.add({
    targets: orb,
    x: to.x,
    y: to.y,
    duration,
    ease: 'Quad.easeIn',
    onComplete: () => {
      orb.destroy();
      trail.stop();
      scene.time.delayedCall(300, () => trail.destroy());
    },
  });
}
