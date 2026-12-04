import { ProjectPage } from '../components/ProjectPage';

export function Project04() {
  return (
    <ProjectPage
      title="Lorenz Attractor"
      tags={['HTML5 Canvas', 'JavaScript']}
      source="public/demo/lorenz-attractor.html"
      iframe={{ src: '/demo/lorenz-attractor.html', title: 'Lorenz Attractor Demo' }}
    >
      <p>
        This project is an interactive 3D visualization of the Lorenz Attractor, a system of ordinary differential equations known for having chaotic solutions.
      </p>
      <p>
        You can interact with the demo above to rotate and zoom the 3D visualization, or use the controls to adjust the simulation parameters.
      </p>
      <p>
        This project was created using AI-assisted development with <a href="https://claude.ai/" target="_blank" rel="noopener noreferrer">Claude</a>.
      </p>
    </ProjectPage>
  );
}
