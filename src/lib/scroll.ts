/**
 * Rolagem para a seção do mini-game sem alterar o hash da URL.
 * Importante: com HashRouter, um link `href="#minigame"` mudaria a rota
 * para `/minigame` e cairia no 404 — por isso a rolagem é feita via JS.
 */
export function scrollToMinigame(options: { instant?: boolean } = {}): void {
  const target = document.getElementById('minigame');
  if (!target) return;

  let reduceMotion = false;
  try {
    reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    reduceMotion = false;
  }

  target.scrollIntoView({
    behavior: options.instant || reduceMotion ? 'auto' : 'smooth',
    block: 'start',
  });
}
