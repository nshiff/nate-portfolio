import { ProjectPage } from '../components/ProjectPage';

export function Project11() {
  return (
    <ProjectPage
      title="Alien Caretaker"
      tags={['HTML/CSS', 'Vanilla JS', 'SVG']}
      source="public/demo/alien-caretaker.html"
      iframe={{ src: '/demo/alien-caretaker.html', title: 'Alien Caretaker Demo' }}
      frame={{ height: '80vh', minHeight: '700px', background: '#0d0d14' }}
    >
      <p>
        Meet your new alien companion! This project is a virtual pet simulation inspired by Tamagotchi, featuring procedurally generated SVG aliens. Each pet's visual traits (shape, antennae, eyes, limbs, and colors) are derived deterministically from a unique seed, yielding over 2,000 possible combinations.
      </p>
      <p>
        This project was created using AI-assisted development with <a href="https://claude.ai/" target="_blank" rel="noopener noreferrer">Claude</a>.
      </p>
    </ProjectPage>
  );
}
