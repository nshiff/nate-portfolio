import { describe, expect, it } from 'vitest';
import { PATHS } from '../routes';
import { projects } from './projects';

// projects.ts drives the home page cards; routes.tsx decides which pages exist.
// Each list must cover the other, or a card links to a 404 or a page has no card.
const projectPaths = PATHS.filter((path) => path.startsWith('/project/'));

describe('projects and routes', () => {
  it('every project has a route', () => {
    for (const { id } of projects) {
      expect(PATHS, `project ${id}`).toContain(`/project/${id}`);
    }
  });

  it('every project route has a project', () => {
    const ids = projects.map((p) => p.id);
    for (const path of projectPaths) {
      expect(ids, path).toContain(path.slice('/project/'.length));
    }
  });

  it('project ids are unique and two digits', () => {
    const ids = projects.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^\d{2}$/);
  });
});
