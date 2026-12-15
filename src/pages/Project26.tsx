import { Link } from 'react-router';
import { ProjectPage } from '../components/ProjectPage';
import { AlienCaretaker2 } from '../alien-caretaker/AlienCaretaker2';

export function Project26() {
  return (
    <ProjectPage
      title="Alien Caretaker 2.0"
      tags={['Virtual Pet', 'SVG', 'React']}
      source="src/alien-caretaker"
      demo={<AlienCaretaker2 />}
    >
      <p>
        A virtual pet, and a rebuild of the original <Link to="/project/11">Alien Caretaker</Link>. Each alien is
        drawn from a single seed: body, antennae, eyes, limbs, markings, colors, and name. The generator is kept
        from the original, so a seed produces the same alien in both versions.
      </p>
      <p>
        2.0 keeps to three chunky buttons, like the handheld toys it borrows from, and adds depth behind them.
        Bond grows from care the pet actually needed, and is never lost. Every alien loves one snack and hates
        another, and you find out which by feeding it. Your pet is saved in
        your browser, and the game boots to a Continue / New game menu. When you come back, the pet reflects
        the time you were away. Its habitat follows your clock from day to night.
      </p>
      <p>
        Under the hood, the alien is drawn with React components and the rules are pure TypeScript functions
        that take the current time, covered by unit tests.
      </p>
      <p>
        Alien Caretaker 2.0 is built with <a href="https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code" target="_blank" rel="noopener noreferrer">Claude Code in VS Code</a>.
      </p>
    </ProjectPage>
  );
}
