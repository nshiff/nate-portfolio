import { Link } from 'react-router';
import { ProjectPage } from '../components/ProjectPage';

export function Project24() {
  return (
    <ProjectPage
      title="Stable Fluids 2.0"
      tags={['WebGL', 'Mobile-first']}
      source="public/demo/fluid-simulation.html"
      iframe={{ src: '/demo/fluid-simulation.html', title: 'Stable Fluids 2.0 Demo' }}
    >
      <p>
        A revisit of <Link to="/project/01">Project 1</Link>, rebuilt from the ground up for mobile devices. Instead of
        solving Navier-Stokes on the CPU with p5.js, this version runs the entire stable-fluids solver on the GPU
        with WebGL fragment shaders: vorticity confinement, pressure projection, and semi-Lagrangian advection of
        both velocity and dye.
      </p>
      <p>
        Mobile-friendliness is designed in rather than bolted on: pointer events drive multi-touch splats,
        device pixel ratio is capped to keep fill rate sane, rendering pauses when the tab is hidden to save
        battery, and an adaptive quality controller watches frame times and steps the simulation and dye
        texture resolutions up or down to hold a smooth frame rate on weaker GPUs.
      </p>
      <p>
        Touch and drag — a finger per swirl works too — to stir the fluid.
      </p>
      <p>
        This project was created using AI-assisted development with <a href="https://mistral.ai" target="_blank" rel="noopener noreferrer">Mistral Vibe Code</a>.
      </p>
    </ProjectPage>
  );
}
