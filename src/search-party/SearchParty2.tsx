import { useEffect, useState } from 'react';
import { Terminal } from './Terminal';
import type { TerminalTheme } from './Terminal';
import { INTRO, currentTheme, newGame, respond } from './game';
import { ZONES } from './zones';

// Stepping through the WEIRDPORTAL flickers the terminal through other zones'
// colours before it settles. Under three changes a second, to stay clear of
// flash-safety limits.
const GLITCH_STEPS = 4;
const GLITCH_MS = 350;

/** A few zone themes in random order, never the WEIRDPORTAL's own. */
function glitchThemes(): TerminalTheme[] {
  const themes: TerminalTheme[] = Object.values(ZONES).filter((t) => t !== ZONES.WEIRDPORTAL);
  for (let i = themes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [themes[i], themes[j]] = [themes[j], themes[i]];
  }
  return themes.slice(0, GLITCH_STEPS);
}

/** Search Party 2.0: holds the game state and feeds each command through the game. */
export function SearchParty2() {
  // A fresh random game per visit. The seed never reaches the page, so the prerendered HTML still matches.
  const [game, setGame] = useState(() => newGame(Math.floor(Math.random() * 2 ** 32)));
  const [glitch, setGlitch] = useState<TerminalTheme | null>(null);

  // Runs in an effect, not during render, so the prerendered page matches the first render.
  useEffect(() => {
    if (game.room !== 'WEIRDPORTAL' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timers = glitchThemes().map((theme, i) => setTimeout(() => setGlitch(theme), i * GLITCH_MS));
    timers.push(setTimeout(() => setGlitch(null), GLITCH_STEPS * GLITCH_MS));
    return () => {
      timers.forEach(clearTimeout);
      setGlitch(null);
    };
  }, [game.room]);

  function handleCommand(input: string) {
    const result = respond(game, input);
    if (!result) {
      return null;
    }
    setGame(result.state);
    return result.output;
  }

  return <Terminal intro={INTRO} onCommand={handleCommand} theme={glitch ?? currentTheme(game)} />;
}
