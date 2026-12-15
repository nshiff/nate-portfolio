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
        The original is a single script that writes SVG strings into the page. In 2.0 the alien is drawn with
        React components, and the rules are pure TypeScript functions that take the current time. Hunger and
        happiness follow real elapsed time rather than a tick count, so they visibly drop over a few minutes. The
        pet is saved in your browser, and when you come back it reflects the time you were away, including
        waking up if it slept long enough. Unit tests cover the alien generator, the rules, and the message
        screen.
      </p>
      <p>
        Alien Caretaker 2.0 is built with <a href="https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code" target="_blank" rel="noopener noreferrer">Claude Code in VS Code</a>.
      </p>
    </ProjectPage>
  );
}
