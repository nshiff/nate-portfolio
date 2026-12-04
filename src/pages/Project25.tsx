import { ProjectPage } from '../components/ProjectPage';

export function Project25() {
  return (
    <ProjectPage
      title="Nexus Live Wallpaper"
      tags={['Canvas', 'JavaScript']}
      source="public/demo/android-nexus-wallpaper.html"
      iframe={{ src: '/demo/android-nexus-wallpaper.html', title: 'Nexus Live Wallpaper Demo' }}
    >
      <p>
        A Canvas 2D recreation of the "Nexus" live wallpaper from Android 2.1: colored light pulses glide across
        a grid of pyramid studs, catching each facet as they pass. Plain JavaScript, no dependencies.
      </p>
      <p>
        Tap or click to send out a burst of pulses.
      </p>
      <p>
        This project was created using AI-assisted development with the <a href="https://claude.ai/" target="_blank" rel="noopener noreferrer">Claude web interface</a>.
      </p>
    </ProjectPage>
  );
}
