import { ProjectPage } from '../components/ProjectPage';

export function Project12() {
  return (
    <ProjectPage
      title="Towers of Hanoi"
      tags={['HTML/CSS', 'Vanilla JS', 'Algorithms']}
      source="public/demo/towers-of-hanoi.html"
      iframe={{ src: '/demo/towers-of-hanoi.html', title: 'Towers of Hanoi Demo' }}
      frame={{ height: '80vh', minHeight: '700px', background: '#1a1a2e' }}
    >
      <p>
        An interactive visualization of the classic Towers of Hanoi mathematical puzzle. Features both a playable game mode where you can move the disks yourself, and an automated solver that visually demonstrates the recursive algorithm step-by-step.
      </p>
      <p>
        This project was created using AI-assisted development with <a href="https://gemini.google/overview/canvas/" target="_blank" rel="noopener noreferrer">Gemini Canvas</a>.
      </p>
    </ProjectPage>
  );
}
