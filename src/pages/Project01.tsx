import { ProjectPage } from '../components/ProjectPage';

export function Project01() {
  return (
    <ProjectPage
      title="Stable Fluids"
      tags={['WebGL', 'JavaScript']}
      source="public/demo/stable-fluids.html"
      iframe={{ src: '/demo/stable-fluids.html', title: 'Stable Fluids Demo' }}
    >
      <p>
        This project is an interactive fluid simulation based on Jos Stam's "Stable Fluids" paper. It utilizes WebGL to compute the complex Navier-Stokes equations in real-time, achieving high-performance physics simulations directly in the browser.
      </p>
      <p>
        You can interact with the demo above by clicking or touching and dragging across the container to create colorful fluid vortices.
      </p>
      <p>
        This project was created using AI-assisted development with <a href="https://gemini.google/overview/canvas/" target="_blank" rel="noopener noreferrer">Gemini Canvas</a>.
      </p>
    </ProjectPage>
  );
}
