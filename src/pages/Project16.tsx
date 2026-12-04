import { ProjectPage } from '../components/ProjectPage';

export function Project16() {
  return (
    <ProjectPage
      title="Chord Progression Generator"
      tags={['WebAudio API', 'Music theory']}
      source="public/demo/chord-progression-gen.html"
      iframe={{ src: '/demo/chord-progression-gen.html', title: 'Chord Progression Generator Demo' }}
      frame={{ height: '80vh', minHeight: '700px', background: '#000' }}
    >
      <p>
        An interactive chord progression generator that applies real music theory rules to produce
        playable 4-chord progressions in any key. Choose between Jazz and Country genres: Jazz mode
        uses diatonic ii–V–I movement with programmatic alterations like secondary dominants and tritone
        substitutions, while Country mode draws from classic Nashville Number System paths such as
        I–IV–V–I and I–V–vi–IV.
      </p>
      <p>
        Each chord is voiced with smooth inversions and rendered in real time using the Web Audio API,
        mixing sine and triangle oscillators with an ADSR envelope to approximate an electric piano tone.
        Click any chord card to hear it played back, or tap Generate to explore a new progression.
      </p>
      <p>
        This project was created using AI-assisted development with <a href="https://gemini.google/overview/canvas/" target="_blank" rel="noopener noreferrer">Gemini Canvas</a>.
      </p>
    </ProjectPage>
  );
}
