import { ProjectCard } from '../components/ProjectCard';
import { featuredProjects, projectsByCategory } from '../data/projects';
import type { Project } from '../data/projects';

const GRID_STYLE: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
  gap: '2rem',
  marginBottom: '4rem',
};

const SECTION_HEADING: React.CSSProperties = {
  fontSize: '2rem',
  marginTop: '2rem',
  marginBottom: '1.5rem',
  borderBottom: '1px solid #333',
  paddingBottom: '0.5rem',
};

function ProjectSection({ title, projects, headingStyle }: {
  title: string;
  projects: Project[];
  headingStyle?: React.CSSProperties;
}) {
  return (
    <>
      <h2 style={{ ...SECTION_HEADING, ...headingStyle }}>{title}</h2>
      <div style={GRID_STYLE}>
        {projects.map((p) => <ProjectCard key={p.id} project={p} />)}
      </div>
    </>
  );
}

export function Home() {
  return (
    <main style={{ flex: 1 }}>
      <section id="projects" style={{ paddingTop: '0' }}>
        <div className="container">
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', lineHeight: '1.8', maxWidth: '800px', marginTop: '2rem' }}>
            Software developer based in metro Detroit, Michigan, USA. PWHL fan, pickleball player.
            <br />Graduate of Western Michigan University (2012).
            <br />Co-founder of <a href="https://www.titlefront.com" target="_blank" rel="noopener noreferrer">Titlefront Limited</a> (2026).
            <br /><a href="#contact">Let's Connect</a>
          </p>
          <ProjectSection
            title="Featured"
            projects={featuredProjects}
            headingStyle={{ borderBottomColor: 'rgb(51,51,51)', color: 'var(--text-primary)' }}
          />
          <ProjectSection title="Science" projects={projectsByCategory('Science')} />
          <ProjectSection title="Mathematics" projects={projectsByCategory('Mathematics')} />
          <ProjectSection title="Browser APIs" projects={projectsByCategory('Browser APIs')} />
          <ProjectSection title="Miscellaneous" projects={projectsByCategory('Miscellaneous')} />
        </div>
      </section>
    </main>
  );
}
