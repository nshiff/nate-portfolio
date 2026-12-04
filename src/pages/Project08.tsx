import { ProjectPage } from '../components/ProjectPage';

export function Project08() {
  return (
    <ProjectPage
      title="Platonic Solids Viewer"
      tags={['Three.js', 'HTML/CSS']}
      source="public/demo/platonic-solids.html"
      iframe={{ src: '/demo/platonic-solids.html', title: 'Platonic Solids Viewer Demo' }}
    >
      <p>
        Named after the ancient Greek philosopher Plato, Platonic solids are unique, perfectly symmetrical 3D shapes. For a shape to be considered Platonic, every single one of its faces must be the exact same regular polygon, and the same number of faces must meet at every corner. Remarkably, the laws of geometry dictate that there can only ever be <em>exactly five</em> such shapes in our universe: the tetrahedron (4 triangles), the cube (6 squares), the octahedron (8 triangles), the dodecahedron (12 pentagons), and the icosahedron (20 triangles).
      </p>
      <p>
        These mathematical marvels have fascinated thinkers for millennia. Plato himself theorized that they were the fundamental building blocks of nature, associating them with the classical elements of fire, earth, air, the cosmos, and water. Today, we know they aren't the literal building blocks of matter, but their elegant symmetry continues to appear everywhere in the natural world—from the molecular crystal structures of minerals to the geometric shells of certain viruses.
      </p>
      <p>
        This project was created using AI-assisted development with <a href="https://gemini.google/overview/canvas/" target="_blank" rel="noopener noreferrer">Gemini Canvas</a>.
      </p>
    </ProjectPage>
  );
}
