// @vitest-environment happy-dom
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import type { FC } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { AlienCaretaker2 } from './react-demos/alien-caretaker/AlienCaretaker2';
import ColorToggle from './react-demos/color-toggle/ColorToggle';
import { SearchParty2 } from './react-demos/search-party/SearchParty2';
import { WebAudioAPIDemo } from './react-demos/web-audio/WebAudioAPIDemo';

// The demos that components/Demo.astro prerenders (client:load). Each one's server HTML
// must match its first browser render; React reports a mismatch via console.error.
const DEMOS: Record<string, FC> = { AlienCaretaker2, ColorToggle, SearchParty2, WebAudioAPIDemo };

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// happy-dom has no canvas implementation, so 2D drawing code would crash on a
// null context. A no-op context lets those components run their real code path.
// Animation frames are dropped too: they only drive post-hydration redraws, and
// letting them fire just sprays act() warnings after the test has finished.
beforeAll(() => {
  vi.stubGlobal('requestAnimationFrame', () => 0);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (
    this: HTMLCanvasElement,
    contextId: string,
  ) {
    if (contextId !== '2d') return null;
    const noop = () => undefined;
    return new Proxy(
      { canvas: this },
      {
        get: (target, prop) => (prop in target ? target[prop as never] : noop),
        set: () => true,
      },
    ) as unknown as CanvasRenderingContext2D;
  });
});

afterEach(() => {
  document.body.innerHTML = '';
});

it.each(Object.entries(DEMOS))('%s hydrates without a mismatch', async (_name, Demo) => {
  const container = document.createElement('div');
  container.innerHTML = renderToString(createElement(Demo));
  document.body.appendChild(container);

  const errors: string[] = [];
  const errorSpy = vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
    errors.push(args.map(String).join(' '));
  });
  try {
    const root = await act(async () => hydrateRoot(container, createElement(Demo)));
    expect(errors, errors.join('\n')).toEqual([]);
    await act(async () => root.unmount());
  } finally {
    errorSpy.mockRestore();
  }
});
