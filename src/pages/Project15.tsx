import { ProjectPage } from '../components/ProjectPage';

export function Project15() {
  return (
    <ProjectPage
      title="Traffic Simulation"
      tags={['p5.js', 'Simulation']}
      source="public/demo/traffic-sim.html"
      iframe={{ src: '/demo/traffic-sim.html', title: 'Traffic Simulation Demo' }}
      frame={{ height: '80vh', minHeight: '700px', background: '#000' }}
    >
      <p>
        An interactive roundabout traffic simulation featuring fully autonomous agents.
        Adjust the traffic density and simulation speed to observe flow dynamics and emergent behaviors as vehicles yield and navigate the intersection.
      </p>
      <p>
        This project was created using AI-assisted development with <a href="https://gemini.google/overview/canvas/" target="_blank" rel="noopener noreferrer">Gemini Canvas</a>.
      </p>
    </ProjectPage>
  );
}
