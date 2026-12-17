/**
 * Dodge the Slam — mini-game arcade original do POEfan.
 * Engine em Canvas 2D, sem dependências externas.
 *
 * Controles: WASD/setas ou arrastar o dedo/mouse. P pausa.
 * Objetivo: sobreviver às investidas do chefe e coletar orbes de loot.
 */

export type GamePhase = 'idle' | 'running' | 'paused' | 'over';

export interface GameSnapshot {
  phase: GamePhase;
  score: number;
  best: number;
  wave: number;
  hp: number;
  maxHp: number;
  time: number;
  isNewBest: boolean;
}

export interface DodgeFloatingLabels {
  /** Prefixo do texto de nova onda (ex.: `ONDA` / `WAVE`). */
  wave: string;
  /** Texto ao coletar orbe de cura (ex.: `+1 VIDA` / `+1 HP`). */
  heal: string;
}

export interface DodgeGameOptions {
  onSnapshot?: (snapshot: GameSnapshot) => void;
  labels?: Partial<DodgeFloatingLabels>;
}

const DEFAULT_LABELS: DodgeFloatingLabels = { wave: 'ONDA', heal: '+1 VIDA' };

const W = 960;
const H = 600;
const MAX_HP = 3;
const BEST_KEY = 'poefan.dodge.best.v1';
const PLAYER_SPEED = 350;
const PLAYER_RADIUS = 14;
const BOUNDS = { left: 26, right: W - 26, top: 168, bottom: H - 28 };
const BOSS = { x: W / 2, y: 96, castX: W / 2, castY: 132 };
const WAVE_SECONDS = 18;

type AttackKind = 'slam' | 'beam' | 'volley';

interface SlamAttack {
  kind: 'slam';
  x: number;
  y: number;
  radius: number;
  delay: number;
  t: number;
  phase: 'telegraph' | 'explode';
  explodeT: number;
  spin: number;
}

interface BeamAttack {
  kind: 'beam';
  x: number;
  width: number;
  delay: number;
  activeTime: number;
  fadeTime: number;
  t: number;
  phase: 'telegraph' | 'active' | 'fade';
  hitDone: boolean;
}

interface VolleyAttack {
  kind: 'volley';
  targets: Array<{ x: number; y: number }>;
  delay: number;
  t: number;
  count: number;
  speed: number;
  spread: number;
}

type Attack = SlamAttack | BeamAttack | VolleyAttack;

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  age: number;
  trail: Array<{ x: number; y: number }>;
}

interface LootOrb {
  x: number;
  y: number;
  age: number;
  ttl: number;
  seed: number;
  heal: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  drag: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function distSq(ax: number, ay: number, bx: number, by: number): number {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

function loadBest(): number {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveBest(score: number): void {
  try {
    window.localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // localStorage indisponível (modo privado etc.) — ignora silenciosamente.
  }
}

const MOVE_KEYS = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

export class DodgeGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onSnapshot?: (snapshot: GameSnapshot) => void;
  private labels: DodgeFloatingLabels = { ...DEFAULT_LABELS };

  private phase: GamePhase = 'idle';
  private score = 0;
  private best = 0;
  private time = 0;
  private wave = 1;
  private hp = MAX_HP;
  private isNewBest = false;

  private player = { x: W / 2, y: 470, invuln: 0, trail: [] as Array<{ x: number; y: number }> };
  private keys = new Set<string>();
  private pointer = { active: false, x: W / 2, y: 470 };

  private attacks: Attack[] = [];
  private projectiles: Projectile[] = [];
  private loot: LootOrb[] = [];
  private particles: Particle[] = [];
  private texts: FloatingText[] = [];
  private embers: Ember[] = [];

  private nextAttackIn = 0;
  private nextLootIn = 0;
  private lastAttackKind: AttackKind | null = null;

  private shake = 0;
  private hitFlash = 0;
  private bossPulse = 0;
  private bossCast = 0;
  private clock = 0;

  private rafId = 0;
  private lastFrame = 0;
  private snapshotTimer = 0;
  private destroyed = false;
  private reducedMotion = false;

  private dpr = 1;
  private backdrop: HTMLCanvasElement | null = null;

  private visibilityHandler = () => {
    if (document.hidden) this.pause();
  };
  private blurHandler = () => this.pause();
  private blockDefaultHandler = (event: Event) => {
    event.preventDefault();
  };

  constructor(canvas: HTMLCanvasElement, options: DodgeGameOptions = {}) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D não suportado neste navegador.');
    this.canvas = canvas;
    this.ctx = ctx;
    this.onSnapshot = options.onSnapshot;
    this.labels = { ...DEFAULT_LABELS, ...options.labels };
    this.best = loadBest();

    try {
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      this.reducedMotion = false;
    }

    this.initEmbers();
    this.resizeCanvas();

    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.blurHandler);
    document.addEventListener('visibilitychange', this.visibilityHandler);
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    canvas.addEventListener('pointermove', this.handlePointerMove);
    canvas.addEventListener('pointerup', this.handlePointerUp);
    canvas.addEventListener('pointercancel', this.handlePointerUp);
    canvas.addEventListener('lostpointercapture', this.handlePointerUp);
    canvas.addEventListener('dragstart', this.blockDefaultHandler);
    canvas.addEventListener('contextmenu', this.blockDefaultHandler);

    this.emit(true);
    this.lastFrame = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  // ───────────────────────────── API pública ─────────────────────────────

  /** Atualiza os textos flutuantes (usado ao trocar o idioma). */
  setFloatingLabels(labels: Partial<DodgeFloatingLabels>): void {
    this.labels = { ...this.labels, ...labels };
  }

  start(): void {
    if (this.destroyed) return;
    this.attacks = [];
    this.projectiles = [];
    this.loot = [];
    this.particles = [];
    this.texts = [];
    this.player = { x: W / 2, y: 470, invuln: 1.4, trail: [] };
    this.pointer = { active: false, x: W / 2, y: 470 };
    this.keys.clear();
    this.score = 0;
    this.time = 0;
    this.wave = 1;
    this.hp = MAX_HP;
    this.isNewBest = false;
    this.nextAttackIn = 1.15;
    this.nextLootIn = 0.7;
    this.lastAttackKind = null;
    this.shake = 0;
    this.hitFlash = 0;
    this.bossCast = 0.5;
    this.snapshotTimer = 0;
    this.phase = 'running';
    this.lastFrame = performance.now();
    this.emit(true);
  }

  pause(): void {
    if (this.phase !== 'running') return;
    this.phase = 'paused';
    this.keys.clear();
    this.pointer.active = false;
    this.emit(true);
  }

  resume(): void {
    if (this.phase !== 'paused') return;
    this.phase = 'running';
    this.lastFrame = performance.now();
    this.emit(true);
  }

  togglePause(): void {
    if (this.phase === 'running') this.pause();
    else if (this.phase === 'paused') this.resume();
  }

  reset(): void {
    this.phase = 'idle';
    this.attacks = [];
    this.projectiles = [];
    this.loot = [];
    this.texts = [];
    this.hp = MAX_HP;
    this.score = 0;
    this.time = 0;
    this.wave = 1;
    this.isNewBest = false;
    this.keys.clear();
    this.pointer.active = false;
    this.player = { x: W / 2, y: 470, invuln: 0, trail: [] };
    this.emit(true);
  }

  destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.blurHandler);
    document.removeEventListener('visibilitychange', this.visibilityHandler);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.canvas.removeEventListener('pointercancel', this.handlePointerUp);
    this.canvas.removeEventListener('lostpointercapture', this.handlePointerUp);
    this.canvas.removeEventListener('dragstart', this.blockDefaultHandler);
    this.canvas.removeEventListener('contextmenu', this.blockDefaultHandler);
  }

  // ───────────────────────────── Input ─────────────────────────────

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (event.code === 'KeyP' || event.code === 'Escape') {
      if (this.phase === 'running' || this.phase === 'paused') {
        event.preventDefault();
        this.togglePause();
      }
      return;
    }
    if (MOVE_KEYS.has(event.code) && this.phase === 'running') {
      event.preventDefault();
      this.keys.add(event.code);
    }
  };

  private handleKeyUp = (event: KeyboardEvent): void => {
    this.keys.delete(event.code);
  };

  private pointerToLogical(event: PointerEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return { x: W / 2, y: 470 };
    return {
      x: clamp(((event.clientX - rect.left) / rect.width) * W, BOUNDS.left, BOUNDS.right),
      y: clamp(((event.clientY - rect.top) / rect.height) * H, BOUNDS.top, BOUNDS.bottom),
    };
  }

  private handlePointerDown = (event: PointerEvent): void => {
    if (this.phase !== 'running') return;
    event.preventDefault();
    const point = this.pointerToLogical(event);
    this.pointer.active = true;
    this.pointer.x = point.x;
    this.pointer.y = point.y;
    try {
      this.canvas.setPointerCapture(event.pointerId);
    } catch {
      // alguns navegadores podem negar o capture; segue sem ele.
    }
  };

  private handlePointerMove = (event: PointerEvent): void => {
    if (!this.pointer.active || this.phase !== 'running') return;
    const point = this.pointerToLogical(event);
    this.pointer.x = point.x;
    this.pointer.y = point.y;
  };

  private handlePointerUp = (): void => {
    this.pointer.active = false;
  };

  // ───────────────────────────── Loop ─────────────────────────────

  private loop = (now: number): void => {
    if (this.destroyed) return;
    const dt = Math.min(0.034, Math.max(0, (now - this.lastFrame) / 1000));
    this.lastFrame = now;
    this.clock += dt;

    if (this.phase !== 'paused') {
      this.updateAmbient(dt);
    }

    if (this.phase === 'running') {
      this.update(dt);
      this.snapshotTimer += dt;
      if (this.snapshotTimer >= 0.1) {
        this.snapshotTimer = 0;
        this.emit(false);
      }
    }

    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private updateAmbient(dt: number): void {
    this.bossPulse = Math.max(0, this.bossPulse - dt * 2.4);
    this.bossCast = Math.max(0, this.bossCast - dt * 1.6);
    // Partículas e textos continuam animando em idle/over para dar vida à arena.
    for (const ember of this.embers) {
      ember.x += ember.vx * dt;
      ember.y += ember.vy * dt;
      ember.phase += dt * 1.8;
      if (ember.y < -10) {
        ember.y = H + 10;
        ember.x = rand(0, W);
      }
      if (ember.x < -10) ember.x = W + 10;
      if (ember.x > W + 10) ember.x = -10;
    }
    if (this.phase !== 'running') {
      this.updateParticles(dt);
      this.updateTexts(dt);
      this.shake = Math.max(0, this.shake - dt * 30);
      this.hitFlash = Math.max(0, this.hitFlash - dt * 1.4);
    }
  }

  private update(dt: number): void {
    this.time += dt;

    const nextWave = 1 + Math.floor(this.time / WAVE_SECONDS);
    if (nextWave > this.wave) {
      this.wave = nextWave;
      this.texts.push({
        x: W / 2,
        y: 230,
        text: `${this.labels.wave} ${this.wave}`,
        color: '#f3d28a',
        life: 1.7,
        maxLife: 1.7,
        size: 34,
      });
      this.emit(true);
    }

    this.score += dt * 12;

    this.updatePlayer(dt);
    this.updateAttacks(dt);
    this.updateProjectiles(dt);
    this.updateLoot(dt);
    this.updateParticles(dt);
    this.updateTexts(dt);

    this.nextAttackIn -= dt;
    if (this.nextAttackIn <= 0) {
      this.spawnAttack();
      const baseInterval = Math.max(0.4, 1.02 - (this.wave - 1) * 0.075);
      this.nextAttackIn = baseInterval * rand(0.82, 1.22);
    }

    this.nextLootIn -= dt;
    if (this.nextLootIn <= 0) {
      this.spawnLoot();
      this.nextLootIn = rand(1.6, 2.9);
    }

    this.shake = Math.max(0, this.shake - dt * 42);
    this.hitFlash = Math.max(0, this.hitFlash - dt * 1.5);
    this.player.invuln = Math.max(0, this.player.invuln - dt);
  }

  private updatePlayer(dt: number): void {
    const p = this.player;
    let dx = 0;
    let dy = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) dx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) dx += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) dy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy) || 1;
      p.x += (dx / len) * PLAYER_SPEED * dt;
      p.y += (dy / len) * PLAYER_SPEED * dt;
    } else if (this.pointer.active) {
      const tx = this.pointer.x - p.x;
      const ty = this.pointer.y - p.y;
      const distance = Math.hypot(tx, ty);
      if (distance > 2) {
        const step = Math.min(distance, PLAYER_SPEED * 1.22 * dt);
        p.x += (tx / distance) * step;
        p.y += (ty / distance) * step;
      }
    }

    p.x = clamp(p.x, BOUNDS.left + PLAYER_RADIUS, BOUNDS.right - PLAYER_RADIUS);
    p.y = clamp(p.y, BOUNDS.top + PLAYER_RADIUS, BOUNDS.bottom - PLAYER_RADIUS);

    p.trail.push({ x: p.x, y: p.y });
    if (p.trail.length > 9) p.trail.shift();
  }

  // ───────────────────────────── Ataques ─────────────────────────────

  private spawnAttack(): void {
    const { wave } = this;
    const roll = Math.random();
    let kind: AttackKind;
    if (wave === 1) {
      kind = roll < 0.6 ? 'slam' : roll < 0.86 ? 'beam' : 'volley';
    } else {
      kind = roll < 0.46 ? 'slam' : roll < 0.74 ? 'beam' : 'volley';
    }
    if (kind === this.lastAttackKind && Math.random() < 0.62) {
      const options: AttackKind[] = (['slam', 'beam', 'volley'] as AttackKind[]).filter((k) => k !== kind);
      kind = options[Math.floor(Math.random() * options.length)];
    }
    this.lastAttackKind = kind;
    this.bossPulse = 1;
    this.bossCast = 1;

    if (kind === 'slam') this.spawnSlams();
    else if (kind === 'beam') this.spawnBeams();
    else this.spawnVolley();
  }

  private clampTarget(x: number, y: number): { x: number; y: number } {
    return {
      x: clamp(x, 70, W - 70),
      y: clamp(y, 210, H - 56),
    };
  }

  private spawnSlams(): void {
    const { wave, player } = this;
    const delay = Math.max(0.56, 0.93 - wave * 0.03);
    const jitterX = rand(-70, 70);
    const jitterY = rand(-55, 55);
    const primary = this.clampTarget(player.x + jitterX, player.y + jitterY);
    const radius = Math.min(126, rand(74, 102) + wave * 2);
    this.attacks.push({
      kind: 'slam',
      x: primary.x,
      y: primary.y,
      radius,
      delay,
      t: 0,
      phase: 'telegraph',
      explodeT: 0,
      spin: rand(0, Math.PI * 2),
    });

    const doubleChance = wave >= 4 ? 0.42 : wave >= 2 ? 0.18 : 0;
    if (Math.random() < doubleChance) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const secondary = this.clampTarget(
        player.x + side * rand(170, 250),
        player.y + rand(-90, 90),
      );
      const radius2 = Math.min(118, rand(64, 90) + wave * 2);
      this.attacks.push({
        kind: 'slam',
        x: secondary.x,
        y: secondary.y,
        radius: radius2,
        delay: delay + 0.16,
        t: 0,
        phase: 'telegraph',
        explodeT: 0,
        spin: rand(0, Math.PI * 2),
      });
    }
  }

  private spawnBeams(): void {
    const { wave, player } = this;
    const delay = Math.max(0.58, 0.93 - wave * 0.028);
    const width = rand(72, 92);
    const nearPlayer = Math.random() < 0.58;
    const x = clamp(nearPlayer ? player.x + rand(-150, 150) : rand(80, W - 80), 64, W - 64);
    this.attacks.push({
      kind: 'beam',
      x,
      width,
      delay,
      activeTime: 0.24,
      fadeTime: 0.18,
      t: 0,
      phase: 'telegraph',
      hitDone: false,
    });

    if (wave >= 5 && Math.random() < 0.3) {
      const x2 = clamp(x + (x < W / 2 ? 1 : -1) * rand(220, 330), 64, W - 64);
      this.attacks.push({
        kind: 'beam',
        x: x2,
        width: rand(64, 82),
        delay: delay + 0.2,
        activeTime: 0.24,
        fadeTime: 0.18,
        t: 0,
        phase: 'telegraph',
        hitDone: false,
      });
    }
  }

  private spawnVolley(): void {
    const { wave, player } = this;
    const count = wave >= 4 ? 5 : wave >= 2 ? 3 : 1;
    const spread = count === 1 ? 0 : 0.23;
    const delay = Math.max(0.5, 0.82 - wave * 0.025);
    const targets: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < count; i += 1) {
      targets.push({ x: player.x, y: player.y });
    }
    this.attacks.push({
      kind: 'volley',
      targets,
      delay,
      t: 0,
      count,
      speed: 300 + Math.min(140, (wave - 1) * 15),
      spread,
    });
  }

  private updateAttacks(dt: number): void {
    const p = this.player;
    for (let i = this.attacks.length - 1; i >= 0; i -= 1) {
      const attack = this.attacks[i];
      if (attack.kind === 'slam') {
        if (attack.phase === 'telegraph') {
          attack.t += dt;
          if (attack.t >= attack.delay) {
            attack.phase = 'explode';
            attack.explodeT = 0;
            this.explodeSlam(attack);
            if (p.invuln <= 0 && distSq(attack.x, attack.y, p.x, p.y) <= (attack.radius + PLAYER_RADIUS * 0.3) ** 2) {
              this.damagePlayer();
            }
          }
        } else {
          attack.explodeT += dt;
          if (attack.explodeT >= 0.36) this.attacks.splice(i, 1);
        }
      } else if (attack.kind === 'beam') {
        if (attack.phase === 'telegraph') {
          attack.t += dt;
          if (attack.t >= attack.delay) {
            attack.phase = 'active';
            attack.t = 0;
            this.bossPulse = 1;
            this.bossCast = 1;
            if (!this.reducedMotion) this.shake = Math.max(this.shake, 5);
          }
        } else if (attack.phase === 'active') {
          attack.t += dt;
          if (!attack.hitDone) {
            const halfHit = attack.width * 0.34 + PLAYER_RADIUS * 0.45;
            if (Math.abs(p.x - attack.x) <= halfHit && p.y > BOSS.castY + 10) {
              attack.hitDone = true;
              this.damagePlayer();
            }
          }
          if (attack.t >= attack.activeTime) {
            attack.phase = 'fade';
            attack.t = 0;
          }
        } else {
          attack.t += dt;
          if (attack.t >= attack.fadeTime) this.attacks.splice(i, 1);
        }
      } else {
        attack.t += dt;
        if (attack.t >= attack.delay) {
          this.fireVolley(attack);
          this.attacks.splice(i, 1);
        }
      }
    }
  }

  private explodeSlam(attack: SlamAttack): void {
    this.bossPulse = 1;
    if (!this.reducedMotion) this.shake = Math.min(18, Math.max(this.shake, 9));
    const colors = ['#ff8a4c', '#f3d28a', '#ff5a3c', '#ffd9a0'];
    const amount = Math.round((attack.radius / 100) * 22);
    for (let i = 0; i < amount; i += 1) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(60, 280) * (attack.radius / 100);
      const life = rand(0.35, 0.75);
      this.particles.push({
        x: attack.x + rand(-attack.radius * 0.45, attack.radius * 0.45),
        y: attack.y + rand(-attack.radius * 0.45, attack.radius * 0.45),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        life,
        maxLife: life,
        size: rand(1.5, 4),
        color: colors[Math.floor(Math.random() * colors.length)],
        drag: 2.6,
      });
    }
  }

  private fireVolley(attack: VolleyAttack): void {
    const target = attack.targets[0];
    const baseAngle = Math.atan2(target.y - BOSS.castY, target.x - BOSS.castX);
    const offsets: number[] = [];
    if (attack.count === 1) offsets.push(0);
    else {
      const half = (attack.count - 1) / 2;
      for (let i = 0; i < attack.count; i += 1) offsets.push((i - half) * attack.spread);
    }
    for (const offset of offsets) {
      const angle = baseAngle + offset;
      this.projectiles.push({
        x: BOSS.castX + Math.cos(angle) * 26,
        y: BOSS.castY + Math.sin(angle) * 26,
        vx: Math.cos(angle) * attack.speed,
        vy: Math.sin(angle) * attack.speed,
        r: 10,
        age: 0,
        trail: [],
      });
    }
    this.bossPulse = 1;
  }

  private updateProjectiles(dt: number): void {
    const p = this.player;
    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const proj = this.projectiles[i];
      proj.age += dt;
      proj.trail.push({ x: proj.x, y: proj.y });
      if (proj.trail.length > 6) proj.trail.shift();
      proj.x += proj.vx * dt;
      proj.y += proj.vy * dt;

      const out =
        proj.x < -40 || proj.x > W + 40 || proj.y < -40 || proj.y > H + 40 || proj.age > 5;
      if (out) {
        this.projectiles.splice(i, 1);
        continue;
      }
      if (p.invuln <= 0 && distSq(proj.x, proj.y, p.x, p.y) <= (proj.r + PLAYER_RADIUS * 0.62) ** 2) {
        this.spawnBurst(proj.x, proj.y, '#ff6b4a', 8);
        this.projectiles.splice(i, 1);
        this.damagePlayer();
      }
    }
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i += 1) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(40, 190);
      const life = rand(0.25, 0.55);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life,
        size: rand(1.5, 3.5),
        color,
        drag: 3,
      });
    }
  }

  // ───────────────────────────── Loot e dano ─────────────────────────────

  private spawnLoot(): void {
    if (this.loot.length >= 4) return;
    let x = 0;
    let y = 0;
    for (let attempt = 0; attempt < 12; attempt += 1) {
      x = rand(64, W - 64);
      y = rand(208, H - 60);
      if (distSq(x, y, this.player.x, this.player.y) > 100 ** 2) break;
    }
    this.loot.push({
      x,
      y,
      age: 0,
      ttl: 9,
      seed: rand(0, Math.PI * 2),
      heal: this.hp < MAX_HP && Math.random() < 0.32,
    });
  }

  private updateLoot(dt: number): void {
    const p = this.player;
    for (let i = this.loot.length - 1; i >= 0; i -= 1) {
      const orb = this.loot[i];
      orb.age += dt;
      if (orb.age >= orb.ttl) {
        this.loot.splice(i, 1);
        continue;
      }
      if (distSq(orb.x, orb.y, p.x, p.y) <= (PLAYER_RADIUS + 15) ** 2) {
        if (orb.heal) {
          this.hp = Math.min(MAX_HP, this.hp + 1);
          this.texts.push({
            x: orb.x,
            y: orb.y - 10,
            text: this.labels.heal,
            color: '#7fe3d4',
            life: 1.05,
            maxLife: 1.05,
            size: 20,
          });
          this.emit(true);
        } else {
          this.score += 35;
          this.texts.push({
            x: orb.x,
            y: orb.y - 10,
            text: '+35',
            color: '#f3d28a',
            life: 0.95,
            maxLife: 0.95,
            size: 20,
          });
        }
        this.spawnBurst(orb.x, orb.y, orb.heal ? '#7fe3d4' : '#f3d28a', 10);
        this.loot.splice(i, 1);
      }
    }
  }

  private damagePlayer(): void {
    if (this.phase !== 'running' || this.player.invuln > 0) return;
    this.hp -= 1;
    this.player.invuln = 1.5;
    this.hitFlash = 0.65;
    if (!this.reducedMotion) this.shake = 16;
    this.spawnBurst(this.player.x, this.player.y, '#ff5a3c', 16);
    this.texts.push({
      x: this.player.x,
      y: this.player.y - 28,
      text: '-1',
      color: '#ff7a5c',
      life: 0.8,
      maxLife: 0.8,
      size: 22,
    });
    if (this.hp <= 0) {
      this.gameOver();
    } else {
      this.emit(true);
    }
  }

  private gameOver(): void {
    const finalScore = Math.floor(this.score);
    if (finalScore > this.best) {
      this.best = finalScore;
      this.isNewBest = true;
      saveBest(finalScore);
    }
    this.phase = 'over';
    this.keys.clear();
    this.pointer.active = false;
    this.spawnBurst(this.player.x, this.player.y, '#f3d28a', 34);
    this.spawnBurst(this.player.x, this.player.y, '#7fe3d4', 16);
    this.emit(true);
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const particle = this.particles[i];
      particle.life -= dt;
      if (particle.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      const damping = Math.max(0, 1 - particle.drag * dt);
      particle.vx *= damping;
      particle.vy = particle.vy * damping + 60 * dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
    }
  }

  private updateTexts(dt: number): void {
    for (let i = this.texts.length - 1; i >= 0; i -= 1) {
      const text = this.texts[i];
      text.life -= dt;
      text.y -= 34 * dt;
      if (text.life <= 0) this.texts.splice(i, 1);
    }
  }

  // ───────────────────────────── Snapshot ─────────────────────────────

  private emit(_force = false): void {
    if (!this.onSnapshot) return;
    const current = Math.floor(this.score);
    const liveBest = Math.max(this.best, this.phase === 'running' ? current : 0);
    const snapshot: GameSnapshot = {
      phase: this.phase,
      score: current,
      best: liveBest,
      wave: this.wave,
      hp: this.hp,
      maxHp: MAX_HP,
      time: this.time,
      isNewBest: this.isNewBest || (this.phase === 'running' && current > this.best),
    };
    this.onSnapshot(snapshot);
  }

  // ───────────────────────────── Canvas e desenho ─────────────────────────────

  private resizeCanvas(): void {
    const dpr = clamp(window.devicePixelRatio || 1, 1, 2.5);
    this.dpr = dpr;
    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.buildBackdrop();
  }

  private buildBackdrop(): void {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * this.dpr);
    canvas.height = Math.round(H * this.dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const base = ctx.createRadialGradient(W / 2, H * 0.62, 40, W / 2, H * 0.55, 660);
    base.addColorStop(0, '#1c1712');
    base.addColorStop(0.5, '#100d0a');
    base.addColorStop(1, '#070605');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);

    // Ladrilhos sutis no chão.
    ctx.strokeStyle = 'rgba(201, 164, 92, 0.045)';
    ctx.lineWidth = 1;
    for (let x = 40; x < W; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 140);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 190; y < H; y += 80) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Círculos rúnicos ao redor do chefe e no centro da arena.
    const ring = (cx: number, cy: number, r: number, alpha: number, dash?: number[]) => {
      ctx.save();
      ctx.strokeStyle = `rgba(201, 164, 92, ${alpha})`;
      ctx.lineWidth = 1.4;
      if (dash) ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };
    ring(BOSS.x, BOSS.y + 20, 138, 0.18);
    ring(BOSS.x, BOSS.y + 20, 158, 0.08, [4, 10]);
    ring(W / 2, 376, 206, 0.1);
    ring(W / 2, 376, 292, 0.06, [8, 14]);
    ring(W / 2, 376, 384, 0.045);

    // Losango central.
    ctx.save();
    ctx.translate(W / 2, 376);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = 'rgba(201, 164, 92, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-128, -128, 256, 256);
    ctx.strokeStyle = 'rgba(201, 164, 92, 0.05)';
    ctx.strokeRect(-200, -200, 400, 400);
    ctx.restore();

    // Moldura e cantoneiras.
    ctx.strokeStyle = 'rgba(201, 164, 92, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(10, 10, W - 20, H - 20);
    ctx.strokeStyle = 'rgba(201, 164, 92, 0.1)';
    ctx.strokeRect(18, 18, W - 36, H - 36);

    const corners: Array<[number, number, number, number]> = [
      [10, 10, 1, 1],
      [W - 10, 10, -1, 1],
      [10, H - 10, 1, -1],
      [W - 10, H - 10, -1, -1],
    ];
    ctx.strokeStyle = 'rgba(243, 210, 138, 0.55)';
    ctx.lineWidth = 2;
    for (const [x, y, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(x + sx * 34, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + sy * 34);
      ctx.stroke();
    }

    // Poeira/brasas estáticas.
    for (let i = 0; i < 110; i += 1) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 12543.123) % 1;
      const px = Math.abs(x) * W;
      const py = Math.abs(y) * H;
      ctx.fillStyle = `rgba(243, 210, 138, ${0.03 + Math.abs(Math.sin(i * 3.1)) * 0.07})`;
      ctx.beginPath();
      ctx.arc(px, py, 0.8 + Math.abs(Math.sin(i * 1.7)) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Vinheta.
    const vignette = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.72);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);

    this.backdrop = canvas;
  }

  private initEmbers(): void {
    this.embers = [];
    for (let i = 0; i < 30; i += 1) {
      this.embers.push({
        x: rand(0, W),
        y: rand(0, H),
        vx: rand(-8, 8),
        vy: rand(-26, -8),
        size: rand(0.8, 2.3),
        alpha: rand(0.16, 0.5),
        phase: rand(0, Math.PI * 2),
      });
    }
  }

  private render(): void {
    const ctx = this.ctx;

    // Recalcula DPR se a janela mudar de monitor/zoom.
    const currentDpr = clamp(window.devicePixelRatio || 1, 1, 2.5);
    if (Math.abs(currentDpr - this.dpr) > 0.01) this.resizeCanvas();

    const shakeX = this.shake > 0 && !this.reducedMotion ? rand(-this.shake, this.shake) * 0.55 : 0;
    const shakeY = this.shake > 0 && !this.reducedMotion ? rand(-this.shake, this.shake) * 0.55 : 0;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.translate(shakeX, shakeY);

    if (this.backdrop) ctx.drawImage(this.backdrop, 0, 0, W, H);
    else {
      ctx.fillStyle = '#090807';
      ctx.fillRect(0, 0, W, H);
    }

    this.drawAmbientEmbers(ctx);
    this.drawBoss(ctx);
    this.drawTelegraphs(ctx);
    this.drawLoot(ctx);
    this.drawProjectiles(ctx);
    if (this.phase !== 'over') this.drawPlayer(ctx);
    this.drawParticles(ctx);
    this.drawTexts(ctx);

    ctx.restore();

    // Overlays de tela (fora do shake).
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (this.hitFlash > 0) {
      const flash = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, W * 0.65);
      flash.addColorStop(0, 'rgba(200, 40, 30, 0)');
      flash.addColorStop(1, `rgba(200, 40, 30, ${Math.min(0.55, this.hitFlash * 0.8)})`);
      ctx.fillStyle = flash;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  private drawAmbientEmbers(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const ember of this.embers) {
      const twinkle = 0.65 + Math.sin(ember.phase) * 0.35;
      ctx.globalAlpha = ember.alpha * twinkle;
      ctx.fillStyle = '#f3d28a';
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, ember.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawBoss(ctx: CanvasRenderingContext2D): void {
    const t = this.clock;
    const hover = Math.sin(t * 1.5) * 5;
    const cx = BOSS.x;
    const cy = BOSS.y + hover;
    const scale = 1 + this.bossPulse * 0.06 + this.bossCast * 0.03;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Halo.
    const halo = ctx.createRadialGradient(0, 0, 8, 0, 0, 112);
    halo.addColorStop(0, `rgba(255, 108, 72, ${0.2 + this.bossCast * 0.16})`);
    halo.addColorStop(0.5, 'rgba(160, 52, 38, 0.08)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 112, 0, Math.PI * 2);
    ctx.fill();

    // Chifres.
    ctx.strokeStyle = 'rgba(201, 164, 92, 0.7)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 30, -20);
      ctx.quadraticCurveTo(side * 58, -46, side * 46, -68);
      ctx.quadraticCurveTo(side * 64, -46, side * 48, -14);
      ctx.stroke();
    }

    // Coroa/hexágono externo.
    ctx.save();
    ctx.rotate(t * 0.16);
    ctx.strokeStyle = 'rgba(201, 164, 92, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const angle = (Math.PI / 3) * i - Math.PI / 2;
      const px = Math.cos(angle) * 56;
      const py = Math.sin(angle) * 56;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Massa escura do chefe.
    const body = ctx.createRadialGradient(-10, -14, 4, 0, 0, 48);
    body.addColorStop(0, '#3b2b20');
    body.addColorStop(0.6, '#1a130f');
    body.addColorStop(1, '#090706');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, 0, 46, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(243, 210, 138, 0.36)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Olho acompanha o jogador.
    const dx = this.player.x - BOSS.x;
    const dy = this.player.y - (BOSS.y + 8);
    const len = Math.hypot(dx, dy) || 1;
    const lookX = (dx / len) * 5;
    const lookY = (dy / len) * 4;
    ctx.fillStyle = '#f7e8c8';
    ctx.beginPath();
    ctx.ellipse(0, 2, 24, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    const iris = ctx.createRadialGradient(lookX, 2 + lookY, 1, lookX, 2 + lookY, 11);
    iris.addColorStop(0, '#ffd27a');
    iris.addColorStop(0.55, '#e4582f');
    iris.addColorStop(1, '#5d140b');
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.arc(lookX, 2 + lookY, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#120806';
    ctx.beginPath();
    ctx.ellipse(lookX, 2 + lookY, 3, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.arc(lookX - 3, lookY - 3, 2, 0, Math.PI * 2);
    ctx.fill();

    // Pálpebra superior.
    ctx.strokeStyle = 'rgba(243, 210, 138, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 2, 24, 13, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    ctx.restore();
  }

  private drawTelegraphs(ctx: CanvasRenderingContext2D): void {
    for (const attack of this.attacks) {
      if (attack.kind === 'slam') {
        const { x, y, radius } = attack;
        if (attack.phase === 'telegraph') {
          const progress = clamp(attack.t / attack.delay, 0, 1);
          const urgency = progress > 0.72 ? 0.5 + Math.sin(this.clock * 36) * 0.5 : 0;
          ctx.save();
          const fill = ctx.createRadialGradient(x, y, 4, x, y, radius);
          fill.addColorStop(0, `rgba(255, 120, 70, ${0.05 + progress * 0.1})`);
          fill.addColorStop(1, `rgba(220, 58, 38, ${0.08 + progress * 0.22})`);
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.arc(x, y, radius * (0.25 + 0.75 * progress), 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = `rgba(255, 140, 90, ${0.5 + progress * 0.35})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.stroke();

          ctx.setLineDash([8, 9]);
          ctx.lineDashOffset = -this.clock * 26;
          ctx.strokeStyle = `rgba(243, 210, 138, ${0.35 + urgency * 0.35})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(x, y, radius + 7, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Marcas internas.
          ctx.strokeStyle = `rgba(255, 170, 110, ${0.2 + progress * 0.3})`;
          ctx.lineWidth = 1.5;
          for (let i = 0; i < 4; i += 1) {
            const angle = attack.spin + (Math.PI / 2) * i + progress * 0.4;
            ctx.beginPath();
            ctx.moveTo(x + Math.cos(angle) * radius * 0.4, y + Math.sin(angle) * radius * 0.4);
            ctx.lineTo(x + Math.cos(angle) * radius * 0.86, y + Math.sin(angle) * radius * 0.86);
            ctx.stroke();
          }
          ctx.restore();
        } else {
          const p = clamp(attack.explodeT / 0.36, 0, 1);
          const alpha = (1 - p) ** 1.6;
          ctx.save();
          const burst = ctx.createRadialGradient(x, y, 2, x, y, radius * (1 + p * 0.25));
          burst.addColorStop(0, `rgba(255, 236, 196, ${alpha * 0.95})`);
          burst.addColorStop(0.45, `rgba(255, 140, 70, ${alpha * 0.65})`);
          burst.addColorStop(1, `rgba(190, 40, 24, 0)`);
          ctx.fillStyle = burst;
          ctx.beginPath();
          ctx.arc(x, y, radius * (1 + p * 0.25), 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = `rgba(255, 190, 130, ${alpha * 0.8})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(x, y, radius * (1 + p * 0.5), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else if (attack.kind === 'beam') {
        const half = attack.width / 2;
        const top = BOSS.castY;
        ctx.save();
        if (attack.phase === 'telegraph') {
          const progress = clamp(attack.t / attack.delay, 0, 1);
          ctx.fillStyle = `rgba(230, 70, 44, ${0.045 + progress * 0.11})`;
          ctx.fillRect(attack.x - half, top, attack.width, H - top);
          ctx.strokeStyle = `rgba(255, 140, 90, ${0.42 + progress * 0.35})`;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([10, 10]);
          ctx.lineDashOffset = -this.clock * 40;
          ctx.beginPath();
          ctx.moveTo(attack.x - half, top);
          ctx.lineTo(attack.x - half, H);
          ctx.moveTo(attack.x + half, top);
          ctx.lineTo(attack.x + half, H);
          ctx.stroke();
          ctx.setLineDash([]);

          // Faixa interna que "carrega" até o topo da tela.
          const fillWidth = attack.width * 0.36;
          const grad = ctx.createLinearGradient(0, H, 0, top);
          grad.addColorStop(0, `rgba(255, 122, 74, ${0.1 + progress * 0.26})`);
          grad.addColorStop(1, 'rgba(255, 122, 74, 0.02)');
          ctx.fillStyle = grad;
          ctx.fillRect(attack.x - fillWidth / 2, top + (H - top) * (1 - progress), fillWidth, (H - top) * progress);
        } else if (attack.phase === 'active') {
          const flicker = 0.88 + Math.random() * 0.12;
          const glow = ctx.createLinearGradient(attack.x - half * 1.7, 0, attack.x + half * 1.7, 0);
          glow.addColorStop(0, 'rgba(255, 90, 50, 0)');
          glow.addColorStop(0.3, `rgba(255, 90, 50, ${0.3 * flicker})`);
          glow.addColorStop(0.5, `rgba(255, 220, 170, ${0.7 * flicker})`);
          glow.addColorStop(0.7, `rgba(255, 90, 50, ${0.3 * flicker})`);
          glow.addColorStop(1, 'rgba(255, 90, 50, 0)');
          ctx.fillStyle = glow;
          ctx.fillRect(attack.x - half * 1.7, top, half * 3.4, H - top);

          ctx.fillStyle = `rgba(255, 246, 226, ${0.92 * flicker})`;
          ctx.fillRect(attack.x - half * 0.34, top, half * 0.68, H - top);
          ctx.fillStyle = `rgba(255, 140, 80, ${0.75 * flicker})`;
          ctx.fillRect(attack.x - half * 0.62, top, half * 1.24, H - top);
          ctx.fillStyle = `rgba(255, 246, 226, ${0.9 * flicker})`;
          ctx.fillRect(attack.x - half * 0.22, top, half * 0.44, H - top);
        } else {
          const alpha = clamp(1 - attack.t / attack.fadeTime, 0, 1);
          ctx.fillStyle = `rgba(255, 150, 90, ${alpha * 0.35})`;
          ctx.fillRect(attack.x - half * 0.5, top, half, H - top);
        }
        ctx.restore();
      } else {
        const progress = clamp(attack.t / attack.delay, 0, 1);
        ctx.save();
        ctx.setLineDash([6, 8]);
        ctx.lineDashOffset = -this.clock * 30;
        ctx.strokeStyle = `rgba(255, 120, 80, ${0.22 + progress * 0.4})`;
        ctx.lineWidth = 1.5;
        for (const target of attack.targets) {
          const angle = Math.atan2(target.y - BOSS.castY, target.x - BOSS.castX);
          const length = Math.hypot(target.x - BOSS.castX, target.y - BOSS.castY) + 90;
          ctx.beginPath();
          ctx.moveTo(BOSS.castX, BOSS.castY);
          ctx.lineTo(BOSS.castX + Math.cos(angle) * length, BOSS.castY + Math.sin(angle) * length);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.strokeStyle = `rgba(255, 140, 90, ${0.35 + progress * 0.45})`;
        ctx.lineWidth = 1.6;
        for (const target of attack.targets) {
          const r = 13 + (1 - progress) * 8;
          ctx.beginPath();
          ctx.arc(target.x, target.y, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  private drawLoot(ctx: CanvasRenderingContext2D): void {
    for (const orb of this.loot) {
      const bob = Math.sin(orb.age * 3 + orb.seed) * 4;
      const y = orb.y + bob;
      const fade = orb.ttl - orb.age < 1.6 ? clamp((orb.ttl - orb.age) / 1.6, 0.15, 1) : 1;
      const color = orb.heal ? '#7fe3d4' : '#f3d28a';
      ctx.save();
      ctx.globalAlpha = fade;

      const glow = ctx.createRadialGradient(orb.x, y, 2, orb.x, y, 30);
      glow.addColorStop(0, orb.heal ? 'rgba(127, 227, 212, 0.42)' : 'rgba(243, 210, 138, 0.42)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(orb.x, y, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = color;
      ctx.globalAlpha = fade * 0.45;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(orb.x, y, 17 + Math.sin(orb.age * 4 + orb.seed) * 2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = fade;
      ctx.translate(orb.x, y);
      ctx.rotate(Math.PI / 4 + Math.sin(orb.age * 2 + orb.seed) * 0.18);
      const grad = ctx.createLinearGradient(-10, -10, 10, 10);
      grad.addColorStop(0, '#fff3d6');
      grad.addColorStop(0.5, color);
      grad.addColorStop(1, orb.heal ? '#2f9188' : '#9a6a26');
      ctx.fillStyle = grad;
      ctx.fillRect(-9, -9, 18, 18);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-9, -9, 18, 18);
      if (orb.heal) {
        ctx.rotate(-Math.PI / 4);
        ctx.fillStyle = '#08201d';
        ctx.fillRect(-5, -1.6, 10, 3.2);
        ctx.fillRect(-1.6, -5, 3.2, 10);
      }
      ctx.restore();
    }
  }

  private drawProjectiles(ctx: CanvasRenderingContext2D): void {
    for (const proj of this.projectiles) {
      ctx.save();
      for (let i = 0; i < proj.trail.length; i += 1) {
        const point = proj.trail[i];
        const alpha = ((i + 1) / proj.trail.length) * 0.22;
        ctx.fillStyle = `rgba(255, 100, 60, ${alpha})`;
        ctx.beginPath();
        ctx.arc(point.x, point.y, proj.r * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      const glow = ctx.createRadialGradient(proj.x, proj.y, 1, proj.x, proj.y, 26);
      glow.addColorStop(0, 'rgba(255, 220, 170, 0.85)');
      glow.addColorStop(0.4, 'rgba(255, 100, 60, 0.5)');
      glow.addColorStop(1, 'rgba(255, 60, 30, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, 26, 0, Math.PI * 2);
      ctx.fill();

      const core = ctx.createRadialGradient(proj.x - 3, proj.y - 3, 1, proj.x, proj.y, proj.r);
      core.addColorStop(0, '#fff4df');
      core.addColorStop(0.5, '#ff9a5c');
      core.addColorStop(1, '#b82d17');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawPlayer(ctx: CanvasRenderingContext2D): void {
    const p = this.player;
    const blink = p.invuln > 0 && Math.floor(this.clock * 16) % 2 === 0;
    ctx.save();
    if (blink) ctx.globalAlpha = 0.45;

    // Rastro.
    for (let i = 0; i < p.trail.length; i += 1) {
      const point = p.trail[i];
      const alpha = ((i + 1) / p.trail.length) * 0.14;
      ctx.fillStyle = `rgba(127, 227, 212, ${alpha})`;
      ctx.beginPath();
      ctx.arc(point.x, point.y, PLAYER_RADIUS * (0.35 + (i / p.trail.length) * 0.55), 0, Math.PI * 2);
      ctx.fill();
    }

    // Sombra.
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 15, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Aura.
    const aura = ctx.createRadialGradient(p.x, p.y, 3, p.x, p.y, 38);
    aura.addColorStop(0, 'rgba(127, 227, 212, 0.36)');
    aura.addColorStop(0.55, 'rgba(127, 227, 212, 0.12)');
    aura.addColorStop(1, 'rgba(127, 227, 212, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 38, 0, Math.PI * 2);
    ctx.fill();

    // Manto/anel externo.
    ctx.strokeStyle = 'rgba(243, 210, 138, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, PLAYER_RADIUS + 3, 0, Math.PI * 2);
    ctx.stroke();

    // Corpo.
    const body = ctx.createRadialGradient(p.x - 4, p.y - 5, 2, p.x, p.y, PLAYER_RADIUS);
    body.addColorStop(0, '#fff7e6');
    body.addColorStop(0.55, '#f3d28a');
    body.addColorStop(1, '#b07b34');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(p.x, p.y, PLAYER_RADIUS - 2, 0, Math.PI * 2);
    ctx.fill();

    // Núcleo/emblema.
    ctx.fillStyle = '#122b2a';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 7);
    ctx.lineTo(p.x + 6, p.y);
    ctx.lineTo(p.x, p.y + 7);
    ctx.lineTo(p.x - 6, p.y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7fe3d4';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const particle of this.particles) {
      const alpha = clamp(particle.life / particle.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size * (0.5 + alpha * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawTexts(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const text of this.texts) {
      const alpha = clamp(text.life / text.maxLife, 0, 1);
      ctx.globalAlpha = Math.min(1, alpha * 1.5);
      ctx.font = `700 ${text.size}px Cinzel, Georgia, serif`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(8, 6, 5, 0.8)';
      ctx.strokeText(text.text, text.x, text.y);
      ctx.fillStyle = text.color;
      ctx.fillText(text.text, text.x, text.y);
    }
    ctx.restore();
  }
}
