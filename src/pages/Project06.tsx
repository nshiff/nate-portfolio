import { ProjectPage } from '../components/ProjectPage';

export function Project06() {
  return (
    <ProjectPage
      title="Maxwell's Demon"
      tags={['HTML5 Canvas', 'jQuery']}
      source="public/demo/maxwells-demon.html"
      iframe={{ src: '/demo/maxwells-demon.html', title: "Maxwell's Demon Demo" }}
      frameClassName="viz-container-6"
      frame={{ minHeight: '400px' }}
    >
      <p>
        This project is an interactive simulation of Maxwell's Demon, a famous thought experiment that appears to violate the second law of thermodynamics.
      </p>
      <p>
        You can interact with the simulation to see how the demon selectively allows fast and slow particles to pass through a gate, decreasing the total entropy of the system.
      </p>
      <p>
        This project was created using AI-assisted development with <a href="https://claude.ai/" target="_blank" rel="noopener noreferrer">Claude</a>.
      </p>
    </ProjectPage>
  );
}
