import type { Game } from '../types';

interface GameSigilProps {
  game: Game;
  size?: number;
  className?: string;
}

/** Emblema original e geométrico para cada jogo (sem artes proprietárias). */
export function GameSigil({ game, size = 32, className = '' }: GameSigilProps) {
  if (game === 'poe1') {
    return (
      <svg
        className={`game-sigil game-sigil--poe1 ${className}`.trim()}
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
      >
        <path d="M24 3.5 42 13.5v21L24 44.5 6 34.5v-21z" stroke="currentColor" strokeWidth="1.8" opacity="0.7" />
        <path d="M24 10.5 34 24 24 37.5 14 24z" stroke="currentColor" strokeWidth="1.4" opacity="0.55" />
        <path
          d="M24 14.5c3.2 3.4 6.2 6.5 6.2 10.4 0 3.7-2.7 6.4-6.2 6.4s-6.2-2.7-6.2-6.4c0-3.9 3-7 6.2-10.4z"
          fill="currentColor"
          opacity="0.9"
        />
        <path d="M24 21.5c1.4 1.9 2.6 3.2 2.6 5 0 1.5-1.1 2.6-2.6 2.6s-2.6-1.1-2.6-2.6c0-1.8 1.2-3.1 2.6-5z" fill="#0d0b09" />
        <circle cx="24" cy="5.5" r="1.1" fill="currentColor" />
        <circle cx="24" cy="42.5" r="1.1" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg
      className={`game-sigil game-sigil--poe2 ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <path d="M24 3.5 42 13.5v21L24 44.5 6 34.5v-21z" stroke="currentColor" strokeWidth="1.8" opacity="0.7" />
      <path d="M10.5 28.5c4.2-7.2 9.2-10.8 13.5-10.8s9.3 3.6 13.5 10.8c-4.2 2.7-8.7 4-13.5 4s-9.3-1.3-13.5-4z" stroke="currentColor" strokeWidth="1.5" opacity="0.8" />
      <circle cx="24" cy="26.5" r="5.4" fill="currentColor" opacity="0.9" />
      <circle cx="24" cy="26.5" r="2.2" fill="#0d0b09" />
      <path d="M24 9.5v7M14 15l4.5 4.5M34 15l-4.5 4.5" stroke="currentColor" strokeWidth="1.4" opacity="0.65" strokeLinecap="round" />
      <circle cx="24" cy="9" r="1.2" fill="currentColor" />
    </svg>
  );
}
