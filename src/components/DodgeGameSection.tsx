import { useEffect, useRef, useState } from 'react';
import {
  Gamepad2,
  Hand,
  Heart,
  Keyboard,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import {
  DodgeGame,
  type DodgeFloatingLabels,
  type GameSnapshot,
} from '../game/dodgeTheSlam';
import { useI18n } from '../i18n';

const INITIAL_SNAPSHOT: GameSnapshot = {
  phase: 'idle',
  score: 0,
  best: 0,
  wave: 1,
  hp: 3,
  maxHp: 3,
  time: 0,
  isNewBest: false,
};

function formatTime(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

const pt = {
  labels: { wave: 'ONDA', heal: '+1 VIDA' } satisfies DodgeFloatingLabels,
  eyebrow: 'Mini-game original • direto no navegador',
  description:
    'Um arcade de esquiva inspirado no melhor do ARPG: leia os telegrafos do chefe, desvie na hora certa e colete loot pelo caminho. Sem instalar nada — funciona no teclado ou no toque.',
  bestAria: (value: string) => `Recorde atual: ${value} pontos`,
  yourBest: 'Seu recorde',
  hpAria: (hp: number, maxHp: number) => `Vida: ${hp} de ${maxHp}`,
  wave: (wave: number) => `Onda ${wave}`,
  points: 'Pontos',
  best: 'Recorde',
  canvasAria:
    'Arena do mini-game Dodge the Slam. Use WASD ou as setas para mover o personagem, ou arraste o dedo/mouse pela arena.',
  idleEyebrow: 'Pronto para o combate?',
  idleTitle: 'A arena está esperando.',
  idleText:
    'Desvie dos impactos, feixes e projéteis do chefe. Colete orbes dourados para pontuar e orbes ciano para recuperar vida.',
  start: 'Iniciar batalha',
  pausedEyebrow: 'Um respiro entre as ondas',
  pausedTitle: 'Batalha pausada.',
  pausedText:
    'Conferiu o placar? Volte quando estiver pronto — o chefe não vai a lugar nenhum.',
  resume: 'Continuar',
  overEyebrow: 'Fim de jogo',
  overTitle: 'Você caiu na arena.',
  newBest: 'Novo recorde!',
  score: 'Pontuação',
  waveLabel: 'Onda',
  time: 'Tempo',
  tryAgain: 'Tentar novamente',
  backToStart: 'Voltar ao início',
  controlsAria: 'Controles',
  keysOrArrows: 'ou setas',
  dragHint: 'arraste na arena',
  pauseHint: 'pausa',
  pause: 'Pausar',
  restart: 'Reiniciar',
  exitFullscreen: 'Sair da tela cheia',
  enterFullscreen: 'Jogar em tela cheia',
  exit: 'Sair',
  fullscreen: 'Tela cheia',
  footerNote:
    'Mini-game original do POEfan, sem afiliação com a Grinding Gear Games. Seu recorde fica salvo apenas neste navegador.',
  statusOver: (score: string) => `Fim de jogo. Pontuação: ${score}.`,
  statusPaused: 'Batalha pausada.',
  statusRunning: 'Batalha em andamento.',
  statusIdle: 'Pronto para começar.',
};

const en: typeof pt = {
  labels: { wave: 'WAVE', heal: '+1 HP' },
  eyebrow: 'Original mini-game • right in your browser',
  description:
    'A dodge arcade inspired by the best of ARPGs: read the boss telegraphs, dodge at the right moment and collect loot along the way. Nothing to install — works with keyboard or touch.',
  bestAria: (value: string) => `Current best: ${value} points`,
  yourBest: 'Your best',
  hpAria: (hp: number, maxHp: number) => `Health: ${hp} of ${maxHp}`,
  wave: (wave: number) => `Wave ${wave}`,
  points: 'Score',
  best: 'Best',
  canvasAria:
    'Dodge the Slam mini-game arena. Use WASD or the arrow keys to move your character, or drag your finger/mouse across the arena.',
  idleEyebrow: 'Ready for combat?',
  idleTitle: 'The arena is waiting.',
  idleText:
    'Dodge the boss slams, beams and projectiles. Collect gold orbs for points and cyan orbs to restore health.',
  start: 'Start battle',
  pausedEyebrow: 'A breather between waves',
  pausedTitle: 'Battle paused.',
  pausedText: "Checked the scoreboard? Come back when you're ready — the boss isn't going anywhere.",
  resume: 'Resume',
  overEyebrow: 'Game over',
  overTitle: 'You fell in the arena.',
  newBest: 'New best!',
  score: 'Score',
  waveLabel: 'Wave',
  time: 'Time',
  tryAgain: 'Try again',
  backToStart: 'Back to start',
  controlsAria: 'Controls',
  keysOrArrows: 'or arrow keys',
  dragHint: 'drag across the arena',
  pauseHint: 'pause',
  pause: 'Pause',
  restart: 'Restart',
  exitFullscreen: 'Exit fullscreen',
  enterFullscreen: 'Play fullscreen',
  exit: 'Exit',
  fullscreen: 'Fullscreen',
  footerNote:
    'Original POEfan mini-game, not affiliated with Grinding Gear Games. Your best score is saved only in this browser.',
  statusOver: (score: string) => `Game over. Score: ${score}.`,
  statusPaused: 'Battle paused.',
  statusRunning: 'Battle in progress.',
  statusIdle: 'Ready to start.',
};

export function DodgeGameSection() {
  const { lang, formatNumber } = useI18n();
  const c = lang === 'en' ? en : pt;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<DodgeGame | null>(null);
  const labelsRef = useRef<DodgeFloatingLabels>(c.labels);
  labelsRef.current = c.labels;
  const [snapshot, setSnapshot] = useState<GameSnapshot>(INITIAL_SNAPSHOT);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenSupported, setFullscreenSupported] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const game = new DodgeGame(canvas, {
      onSnapshot: setSnapshot,
      labels: labelsRef.current,
    });
    engineRef.current = game;

    // Pausa automaticamente se a arena sair da tela (ex.: rolagem para outra seção).
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) engineRef.current?.pause();
          }
        },
        { threshold: 0 },
      );
      observer.observe(canvas);
    }

    return () => {
      observer?.disconnect();
      engineRef.current = null;
      game.destroy();
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setFloatingLabels(c.labels);
  }, [lang, c.labels]);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    setFullscreenSupported(Boolean(document.fullscreenEnabled));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const startGame = () => {
    engineRef.current?.start();
    canvasRef.current?.focus({ preventScroll: true });
  };

  const handlePrimary = () => {
    if (!engineRef.current) return;
    if (snapshot.phase === 'running') engineRef.current.pause();
    else if (snapshot.phase === 'paused') engineRef.current.resume();
    else startGame();
  };

  const handleReset = () => {
    engineRef.current?.reset();
    canvasRef.current?.blur();
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await shellRef.current?.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      // Fullscreen pode ser bloqueado pelo navegador; o jogo continua funcionando normalmente.
    }
  };

  const { phase, score, best, wave, hp, maxHp, time, isNewBest } = snapshot;
  const scoreText = formatNumber(score);
  const bestText = formatNumber(best);
  const statusText =
    phase === 'over'
      ? c.statusOver(scoreText)
      : phase === 'paused'
        ? c.statusPaused
        : phase === 'running'
          ? c.statusRunning
          : c.statusIdle;

  return (
    <section className="section game-section" id="minigame" aria-labelledby="game-title">
      <div className="container">
        <div className="section-heading">
          <div className="section-heading__text">
            <span className="eyebrow">{c.eyebrow}</span>
            <h2 id="game-title">
              Dodge the <span className="text-gold">Slam</span>
            </h2>
            <p>{c.description}</p>
          </div>
          <div className="game-section__record" aria-label={c.bestAria(bestText)}>
            <Trophy size={18} aria-hidden="true" />
            <div>
              <span>{c.yourBest}</span>
              <strong>{bestText}</strong>
            </div>
          </div>
        </div>

        <div
          className={`game-shell panel${isFullscreen ? ' game-shell--fullscreen' : ''}`}
          ref={shellRef}
        >
          <div className="game-hud">
            <div className="game-hud__group">
              <div className="game-hearts" role="img" aria-label={c.hpAria(hp, maxHp)}>
                {Array.from({ length: maxHp }, (_, index) => (
                  <Heart
                    key={index}
                    size={20}
                    className={index < hp ? 'game-heart game-heart--full' : 'game-heart'}
                    fill={index < hp ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="game-wave">{c.wave(wave)}</span>
              <span className="game-timer">{formatTime(time)}</span>
            </div>
            <div className="game-hud__group game-hud__group--scores">
              <div className="game-stat">
                <span>{c.points}</span>
                <strong>{scoreText}</strong>
              </div>
              <div className="game-stat game-stat--best">
                <span>{c.best}</span>
                <strong>{bestText}</strong>
              </div>
            </div>
          </div>

          <div className="game-canvas-wrap">
            <canvas
              ref={canvasRef}
              className="game-canvas"
              tabIndex={-1}
              role="img"
              aria-label={c.canvasAria}
            />

            {phase === 'idle' && (
              <div className="game-overlay">
                <div className="game-overlay__content">
                  <span className="eyebrow">{c.idleEyebrow}</span>
                  <h3>{c.idleTitle}</h3>
                  <p>{c.idleText}</p>
                  <button type="button" className="btn btn--primary" onClick={startGame}>
                    <Play size={17} aria-hidden="true" />
                    {c.start}
                  </button>
                </div>
              </div>
            )}

            {phase === 'paused' && (
              <div className="game-overlay game-overlay--soft">
                <div className="game-overlay__content">
                  <span className="eyebrow">{c.pausedEyebrow}</span>
                  <h3>{c.pausedTitle}</h3>
                  <p>{c.pausedText}</p>
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => engineRef.current?.resume()}
                  >
                    <Play size={17} aria-hidden="true" />
                    {c.resume}
                  </button>
                </div>
              </div>
            )}

            {phase === 'over' && (
              <div className="game-overlay game-overlay--over">
                <div className="game-overlay__content">
                  <span className="eyebrow eyebrow--danger">{c.overEyebrow}</span>
                  <h3>{c.overTitle}</h3>
                  {isNewBest && (
                    <span className="badge badge--new game-overlay__record">
                      <Trophy size={14} aria-hidden="true" />
                      {c.newBest}
                    </span>
                  )}
                  <div className="game-over-stats">
                    <div>
                      <span>{c.score}</span>
                      <strong>{scoreText}</strong>
                    </div>
                    <div>
                      <span>{c.waveLabel}</span>
                      <strong>{wave}</strong>
                    </div>
                    <div>
                      <span>{c.time}</span>
                      <strong>{formatTime(time)}</strong>
                    </div>
                  </div>
                  <div className="game-overlay__actions">
                    <button type="button" className="btn btn--primary" onClick={startGame}>
                      <RotateCcw size={17} aria-hidden="true" />
                      {c.tryAgain}
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={handleReset}>
                      {c.backToStart}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="game-controls">
            <div className="game-controls__hints" aria-label={c.controlsAria}>
              <span className="game-hint">
                <Keyboard size={15} aria-hidden="true" />
                <span className="game-keys" aria-hidden="true">
                  <kbd>W</kbd>
                  <kbd>A</kbd>
                  <kbd>S</kbd>
                  <kbd>D</kbd>
                </span>
                {c.keysOrArrows}
              </span>
              <span className="game-hint">
                <Hand size={15} aria-hidden="true" />
                {c.dragHint}
              </span>
              <span className="game-hint">
                <kbd>P</kbd> {c.pauseHint}
              </span>
            </div>
            <div className="game-controls__buttons">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={handlePrimary}
                disabled={phase === 'idle' || phase === 'over'}
              >
                {phase === 'running' ? (
                  <Pause size={15} aria-hidden="true" />
                ) : (
                  <Play size={15} aria-hidden="true" />
                )}
                {phase === 'running' ? c.pause : c.resume}
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={handleReset}
                disabled={phase === 'idle'}
              >
                <RotateCcw size={15} aria-hidden="true" />
                {c.restart}
              </button>
              {fullscreenSupported && (
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? c.exitFullscreen : c.enterFullscreen}
                >
                  {isFullscreen ? (
                    <Minimize2 size={15} aria-hidden="true" />
                  ) : (
                    <Maximize2 size={15} aria-hidden="true" />
                  )}
                  {isFullscreen ? c.exit : c.fullscreen}
                </button>
              )}
            </div>
          </div>

          <p className="game-footer-note">
            <Gamepad2 size={15} aria-hidden="true" />
            {c.footerNote}
          </p>
          <p className="sr-only" aria-live="polite">
            {statusText}
          </p>
        </div>
      </div>
    </section>
  );
}
