import { ProjectPage } from '../components/ProjectPage';

export function Project20() {
  return (
    <ProjectPage
      title="Search Party"
      tags={['Zork-like', 'Text Adventure', 'JavaScript']}
      iframe={{ src: '/demo/zork-roguelike/index.html', title: 'Search Party Demo' }}
      frameClassName="viz-container-20"
    >
      <p>
        A Zork-like text adventure.
      </p>
    </ProjectPage>
  );
}
