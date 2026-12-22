import * as Phaser from 'phaser';
import { getBackground, getCharacterArt, getFallbackArt } from '@/assets/manifest';
import { CHAPTERS, FACTIONS, STATUSES, getUnitDef } from '@/data';
import type { StageDef, VfxId } from '@/domain/types';
import type { BattleRenderer } from '../director';
import type { BattleEvent, BattleUnit } from '../engine/types';
import { getBattleLayout, type BattleLayout } from '../layout';
import { formatNumber } from '../log';
import { VFX_COLORS, createVfxTextures, playBlessing, playCharge, playImpact, playProjectile, playShield } from './vfx';

interface Actor {
  unit: BattleUnit;
  root: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  circle: Phaser.GameObjects.Image;
  home: { x: number; y: number; height: number };
  baseScale: number;
  /** Số nhãn đang nổi, để các con số không đè lên nhau. */
  labels: number;
  dead: boolean;
}

type ActionEvent = Extract<BattleEvent, { type: 'action' }>;

const FONT = '"Be Vietnam Pro", sans-serif';
const textureKey = (heroId: string) => `hero-${heroId}`;
/** Vẽ theo mật độ điểm ảnh thật của màn hình; chặn ở 2 để giữ hiệu năng trên điện thoại. */
export const getPixelRatio = () => Math.min(2, Math.max(1, window.devicePixelRatio || 1));

export class BattleScene extends Phaser.Scene implements BattleRenderer {
  private actors = new Map<string, Actor>();
  private background!: Phaser.GameObjects.Image;
  private tintLayer!: Phaser.GameObjects.Rectangle;
  private dimLayer!: Phaser.GameObjects.Rectangle;
  private layout!: BattleLayout;
  private action: ActionEvent | null = null;
  private viewWidth = 0;

  constructor(
    private readonly stage: StageDef,
    private readonly initialUnits: BattleUnit[],
    private readonly onReady: (scene: BattleScene) => void,
    private readonly onProgress: (value: number) => void,
  ) {
    super('battle');
  }

  preload() {
    this.load.on('progress', this.onProgress);
    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      const heroId = file.key.replace('hero-', '');
      if (file.key.startsWith('hero-') && !String(file.url).startsWith('data:')) {
        this.load.image(file.key, getFallbackArt(getUnitDef(heroId)));
      }
    });
    this.load.image('battle-bg', getBackground('battle-valley'));
    for (const heroId of new Set(this.initialUnits.map((unit) => unit.heroId))) {
      this.load.image(textureKey(heroId), getCharacterArt(heroId));
    }
  }

  create() {
    createVfxTextures(this);
    this.background = this.add.image(0, 0, 'battle-bg').setDepth(-100);
    const tint = CHAPTERS.find((chapter) => chapter.id === this.stage.chapterId)?.tint ?? { color: 0x101a35, alpha: 0 };
    this.tintLayer = this.add.rectangle(0, 0, 1, 1, tint.color, tint.alpha).setOrigin(0).setDepth(-99);
    this.dimLayer = this.add.rectangle(0, 0, 1, 1, 0x050a1c, 1).setOrigin(0).setDepth(-50).setAlpha(0);

    // Linh khí trôi nhẹ trên sàn đấu.
    this.add
      .particles(0, 0, 'fx-glow', {
        x: { min: 0, max: 2400 }, y: { min: 0, max: 1300 }, speedY: { min: -22, max: -8 }, speedX: { min: -8, max: 8 },
        lifespan: 5200, frequency: 190, scale: { min: 0.02, max: 0.07 }, tint: [0x9fd4ff, 0xf3c875, 0xd8c4ff],
        alpha: { onUpdate: (_p, _k, t) => Math.sin(t * Math.PI) * 0.75 }, blendMode: Phaser.BlendModes.ADD,
      })
      .setDepth(-40);

    this.applyLayout();
    for (const unit of this.initialUnits) this.createActor(unit);
    this.scale.on('resize', this.applyLayout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.applyLayout, this));
    this.cameras.main.fadeIn(420, 8, 13, 30);
    this.onReady(this);
  }

  private applyLayout() {
    // Tọa độ trong scene luôn là px CSS; camera phóng theo mật độ điểm ảnh.
    const ratio = getPixelRatio();
    const width = this.scale.width / ratio;
    const height = this.scale.height / ratio;
    if (width < 2 || height < 2) return;
    this.cameras.main.setOrigin(0, 0).setZoom(ratio);
    this.viewWidth = width;
    this.layout = getBattleLayout(width, height);
    this.tintLayer.setSize(width, height);
    this.dimLayer.setSize(width, height);

    // Trong ảnh nền, mép sàn đấu nằm ở 55% chiều cao. Đặt mép đó trùng đường chân trời.
    const edge = 0.55;
    const { horizon } = this.layout;
    const aspect = this.background.width / this.background.height;
    const drawn = Math.max((height * 1.02 - horizon) / (1 - edge), horizon / edge, width / aspect);
    this.background.setDisplaySize(drawn * aspect, drawn).setPosition(width / 2, horizon - drawn * edge + drawn / 2);

    for (const actor of this.actors.values()) {
      this.tweens.killTweensOf(actor.root);
      this.placeActor(actor);
    }
  }

  private createActor(unit: BattleUnit) {
    const color = Phaser.Display.Color.HexStringToColor(FACTIONS[getUnitDef(unit.heroId).faction].color).color;
    const shadow = this.add.image(0, 0, 'fx-shadow');
    const circle = this.add.image(0, 0, 'fx-circle').setTint(color).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.32);
    const sprite = this.add.image(0, 0, textureKey(unit.heroId)).setOrigin(0.5, 1).setFlipX(unit.side === 'enemy');
    const root = this.add.container(0, 0, [shadow, circle, sprite]);
    const actor: Actor = {
      unit, root, sprite, shadow, circle, home: { x: 0, y: 0, height: 100 }, baseScale: 1, labels: 0, dead: false,
    };
    this.actors.set(unit.uid, actor);
    this.placeActor(actor);

    // Hai đội bước vào trận.
    const from = unit.side === 'player' ? -90 : 90;
    root.setAlpha(0);
    root.x += from;
    this.tweens.add({ targets: root, x: actor.home.x, alpha: 1, duration: 480, delay: 60 * unit.slot, ease: 'Cubic.easeOut' });
  }

  /** Thu nhỏ ảnh gốc bằng canvas chất lượng cao: WebGL thu nhỏ trực tiếp sẽ gây rỗ hạt. */
  private getSizedTexture(heroId: string, height: number): string {
    const source = this.textures.get(textureKey(heroId)).getSourceImage() as HTMLImageElement;
    const target = Math.ceil((height * getPixelRatio()) / 16) * 16;
    if (target >= source.height) return textureKey(heroId);
    const key = `${textureKey(heroId)}@${target}`;
    if (!this.textures.exists(key)) {
      const width = Math.round((source.width * target) / source.height);
      const texture = this.textures.createCanvas(key, width, target);
      if (!texture) return textureKey(heroId);
      const context = texture.getContext();
      context.imageSmoothingQuality = 'high';
      context.drawImage(source, 0, 0, width, target);
      texture.refresh();
    }
    return key;
  }

  private placeActor(actor: Actor) {
    const { unit, root, sprite, shadow, circle } = actor;
    actor.home = this.layout.place(unit.side, unit.slot, getUnitDef(unit.heroId).scale);
    const { x, y, height } = actor.home;
    root.setPosition(x, y).setDepth(y);
    shadow.setDisplaySize(height * 0.62, height * 0.17);
    circle.setDisplaySize(height * 0.66, height * 0.2);
    sprite.setTexture(this.getSizedTexture(unit.heroId, height));
    actor.baseScale = height / sprite.height;
    this.startIdle(actor);
  }

  private startIdle(actor: Actor) {
    const { sprite, baseScale, unit } = actor;
    this.tweens.killTweensOf(sprite);
    if (actor.dead) return;
    sprite.setScale(baseScale).setAngle(0).setPosition(0, 0);
    this.tweens.add({
      targets: sprite, scaleY: baseScale * 1.018, scaleX: baseScale * 0.994, duration: 1250 + unit.slot * 90,
      yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: unit.slot * 130,
    });
    this.tweens.add({
      targets: sprite, angle: unit.side === 'player' ? 0.9 : -0.9, duration: 1900 + unit.slot * 110, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });
  }

  private get(uid: string): Actor {
    const actor = this.actors.get(uid);
    if (!actor) throw new Error(`Không có nhân vật ${uid} trên sân`);
    return actor;
  }

  private center(actor: Actor) {
    return { x: actor.root.x, y: actor.root.y - actor.home.height * 0.5 };
  }

  private tween(config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((resolve) => this.tweens.add({ ...config, onComplete: () => resolve() }));
  }

  // ---- BattleRenderer ----

  wait(ms: number): Promise<void> {
    if (ms <= 0) return Promise.resolve();
    return new Promise((resolve) => this.time.delayedCall(ms, resolve));
  }

  setPaused(paused: boolean) {
    if (paused) this.scene.pause();
    else this.scene.resume();
  }

  setSpeed(speed: number) {
    this.tweens.timeScale = speed;
    this.time.timeScale = speed;
  }

  setActive(uid: string | null) {
    for (const actor of this.actors.values()) {
      const active = actor.unit.uid === uid;
      this.tweens.killTweensOf(actor.circle);
      const size = actor.home.height;
      actor.circle.setDisplaySize(size * (active ? 0.86 : 0.66), size * (active ? 0.27 : 0.2)).setAlpha(active ? 1 : 0.32);
      if (active) this.tweens.add({ targets: actor.circle, alpha: 0.5, duration: 560, yoyo: true, repeat: -1 });
    }
  }

  async windUp(event: ActionEvent) {
    this.action = event;
    const actor = this.get(event.uid);
    const targets = event.targets.map((uid) => this.get(uid));
    const ultimate = event.kind === 'ultimate';
    const hostile = targets.some((target) => target.unit.side !== actor.unit.side);
    const { height } = actor.home;

    if (ultimate) this.tweens.add({ targets: this.dimLayer, alpha: 0.55, duration: 160 });

    const [first] = targets;
    if (event.motion === 'melee' && hostile && first) {
      actor.root.setDepth(3000);
      const direction = actor.unit.side === 'player' ? -1 : 1;
      const reach = this.layout.portrait
        ? { x: first.home.x, y: first.home.y - direction * first.home.height * 0.5 }
        : { x: first.home.x + direction * first.home.height * 0.42, y: first.home.y + 4 };
      await this.tween({ targets: actor.root, x: actor.home.x + direction * 16, duration: 90, ease: 'Quad.easeOut' });
      await this.tween({ targets: actor.root, ...reach, duration: 210, ease: 'Cubic.easeIn' });
      this.tweens.add({ targets: actor.sprite, angle: -direction * 9, duration: 80, yoyo: true });
      return;
    }

    // Niệm chú: tụ khí, nâng người, rồi phóng phép.
    const origin = this.center(actor);
    playCharge(this, origin.x, origin.y, height, event.vfx);
    await this.tween({ targets: actor.root, y: actor.home.y - height * 0.07, duration: ultimate ? 320 : 210, ease: 'Quad.easeOut' });
    if (!hostile) return;
    // Phép giáng từ trên trời thì không cần đạn bay ngang.
    const falling = event.vfx === 'thunder' || (event.vfx === 'sword' && ultimate);
    if (falling) return this.wait(60);
    const flight = 240;
    for (const target of targets) playProjectile(this, origin, this.center(target), target.home.height, event.vfx, flight);
    await this.wait(flight);
  }

  async recover() {
    const event = this.action;
    this.action = null;
    if (!event) return;
    if (event.kind === 'ultimate') this.tweens.add({ targets: this.dimLayer, alpha: 0, duration: 260 });
    const actor = this.get(event.uid);
    await this.wait(event.kind === 'ultimate' ? 420 : 210);
    await this.tween({ targets: actor.root, x: actor.home.x, y: actor.home.y, duration: 210, ease: 'Cubic.easeOut' });
    actor.root.setDepth(actor.home.y);
  }

  impact(event: BattleEvent) {
    switch (event.type) {
      case 'damage': {
        const target = this.get(event.target);
        const vfx: VfxId = event.status ? (event.status === 'burn' ? 'fire' : event.status === 'poison' ? 'poison' : 'blood') : (this.action?.vfx ?? 'gold');
        const strong = !event.status && this.action?.kind === 'ultimate';
        const { x, y } = this.center(target);
        playImpact(this, vfx, x, y, target.home.height, strong);
        this.flinch(target);
        if (strong || event.crit) this.cameras.main.shake(130, strong ? 0.0045 : 0.003);
        if (event.immune) this.label(target, 'Miễn sát thương', '#B9C5D8', 0.8);
        if (event.absorbed > 0) this.label(target, `Hấp thụ ${formatNumber(event.absorbed)}`, '#8FE8D6', 0.72);
        const dealt = event.amount - event.absorbed;
        if (!event.immune && dealt > 0) {
          this.label(target, `-${formatNumber(dealt)}`, event.crit ? '#FFD166' : event.status ? '#E9A8FF' : '#FF8A7E', event.crit ? 1.45 : 1.05, event.crit);
        }
        break;
      }
      case 'miss':
        this.dodge(this.get(event.target));
        this.label(this.get(event.target), 'Né tránh', '#DCE6F7', 0.85);
        break;
      case 'heal': {
        const target = this.get(event.target);
        playBlessing(this, target.root.x, target.home.y, target.home.height, 'wood');
        this.label(target, `+${formatNumber(event.amount)}`, '#7CF0A8', 1.05);
        break;
      }
      case 'shield': {
        const target = this.get(event.target);
        const { x, y } = this.center(target);
        playShield(this, x, y, target.home.height);
        break;
      }
      case 'status': {
        const target = this.get(event.target);
        const { name, kind } = STATUSES[event.status];
        if (kind === 'buff') playBlessing(this, target.root.x, target.home.y, target.home.height, this.action?.vfx ?? 'gold');
        this.label(target, name, kind === 'buff' ? '#F3C875' : '#D3A6FF', 0.74);
        break;
      }
      case 'resist':
        this.label(this.get(event.target), event.immune ? 'Miễn nhiễm' : 'Kháng', '#B9C5D8', 0.7);
        break;
      case 'skip':
        this.label(this.get(event.uid), STATUSES[event.status].name, '#D3A6FF', 0.95);
        break;
      case 'death':
        this.die(this.get(event.target));
        break;
      case 'revive':
        this.revive(this.get(event.target));
        this.label(this.get(event.target), 'Hồi sinh', '#7CF0A8', 0.9);
        break;
      case 'end':
        this.setActive(null);
        this.celebrate(event.winner);
        break;
      default:
        break;
    }
  }

  /** Đưa sân đấu về đúng trạng thái cuối khi người chơi bỏ qua diễn hoạt. */
  sync(units: BattleUnit[]) {
    this.action = null;
    this.dimLayer.setAlpha(0);
    for (const unit of units) {
      const actor = this.get(unit.uid);
      if (!unit.alive && !actor.dead) this.die(actor);
      else if (unit.alive && actor.dead) this.revive(actor);
      else if (unit.alive) actor.root.setPosition(actor.home.x, actor.home.y).setAlpha(1);
    }
    this.setActive(null);
  }

  // ---- Diễn hoạt nhân vật ----

  private flinch(actor: Actor) {
    if (actor.dead) return;
    const push = actor.unit.side === 'player' ? -1 : 1;
    actor.sprite.setTintFill(0xffffff);
    this.time.delayedCall(70, () => actor.sprite.clearTint());
    this.tweens.add({ targets: actor.sprite, x: { from: push * actor.home.height * 0.07, to: 0 }, duration: 240, ease: 'Back.easeOut' });
  }

  private dodge(actor: Actor) {
    const away = (actor.unit.side === 'player' ? -1 : 1) * actor.home.height * 0.22;
    this.tweens.add({ targets: actor.sprite, x: away, alpha: 0.55, duration: 120, yoyo: true, ease: 'Quad.easeOut' });
  }

  private die(actor: Actor) {
    actor.dead = true;
    this.tweens.killTweensOf([actor.sprite, actor.circle]);
    const { sprite, home, unit } = actor;
    sprite.setTint(0x6f7894);
    const { x, y } = this.center(actor);
    this.tweens.add({
      targets: sprite, angle: unit.side === 'player' ? -74 : 74, y: -home.height * 0.05, alpha: 0, duration: 640, ease: 'Quad.easeIn',
    });
    this.tweens.add({ targets: [actor.circle, actor.shadow], alpha: 0, duration: 520 });
    const color = VFX_COLORS[unit.side === 'player' ? 'sword' : 'shadow'];
    const soul = this.add
      .particles(x, y, 'fx-glow', {
        speedY: { min: -120, max: -30 }, speedX: { min: -40, max: 40 }, x: { min: -home.height * 0.2, max: home.height * 0.2 },
        y: { min: -home.height * 0.3, max: home.height * 0.4 }, scale: { start: 0.14, end: 0 }, lifespan: 1000,
        tint: [color.main, color.light], blendMode: Phaser.BlendModes.ADD, emitting: false,
      })
      .setDepth(4000);
    soul.explode(24);
    this.time.delayedCall(1200, () => soul.destroy());
  }

  private revive(actor: Actor) {
    actor.dead = false;
    actor.sprite.clearTint().setAlpha(1).setAngle(0).setPosition(0, 0);
    actor.circle.setAlpha(0.32);
    actor.shadow.setAlpha(1);
    actor.root.setPosition(actor.home.x, actor.home.y).setAlpha(1);
    this.startIdle(actor);
  }

  private celebrate(winner: BattleUnit['side']) {
    for (const actor of this.actors.values()) {
      if (actor.dead) continue;
      if (actor.unit.side === winner) {
        this.tweens.add({ targets: actor.root, y: actor.home.y - actor.home.height * 0.1, duration: 240, yoyo: true, repeat: 2, delay: actor.unit.slot * 70, ease: 'Quad.easeOut' });
      }
    }
  }

  private label(actor: Actor, content: string, color: string, scale: number, crit = false) {
    const { height } = actor.home;
    const base = Phaser.Math.Clamp(height * 0.13, 15, 34);
    const size = base * scale;
    const offset = actor.labels * base * 1.15;
    actor.labels += 1;
    const text = this.add
      .text(actor.home.x + Phaser.Math.Between(-8, 8), actor.home.y - height * 0.72 - offset, crit ? `Chí mạng ${content}` : content, {
        fontFamily: FONT, fontSize: `${Math.round(size)}px`, fontStyle: '800', color, stroke: '#0B1024', strokeThickness: Math.max(3, size * 0.2),
        resolution: getPixelRatio(),
      })
      .setOrigin(0.5)
      .setDepth(9000)
      .setScale(crit ? 1.7 : 1.3);
    // Không để chữ tràn mép màn hình.
    text.x = Phaser.Math.Clamp(text.x, text.width / 2 + 4, this.viewWidth - text.width / 2 - 4);
    this.tweens.add({ targets: text, scale: 1, duration: 150, ease: 'Back.easeOut' });
    this.tweens.add({
      targets: text, y: text.y - height * 0.3, alpha: { from: 1, to: 0 }, delay: 430, duration: 520, ease: 'Quad.easeIn',
      onComplete: () => text.destroy(),
    });
    this.time.delayedCall(430, () => {
      actor.labels = Math.max(0, actor.labels - 1);
    });
  }
}
