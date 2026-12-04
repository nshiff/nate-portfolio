import { ProjectPage } from '../components/ProjectPage';
import ColorToggle from '../components/ColorToggle';

export function Project23() {
  return (
    <ProjectPage
      title="Color Toggle"
      tags={['React', 'TypeScript']}
      source="src/components/ColorToggle.tsx"
      demo={<ColorToggle />}
      frame={{ border: '1px solid var(--border-color)' }}
    >
      <p>
        A small REPL. Big dreams, tiny start.
      </p>
      <p>
        This component was written by Claude in the <a href="https://claude.ai" target="_blank" rel="noopener noreferrer">Claude web interface</a> and imported into this portfolio as-is.
      </p>
    </ProjectPage>
  );
}
