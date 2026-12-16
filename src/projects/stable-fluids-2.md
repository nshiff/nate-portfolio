---
title: Stable Fluids 2.0
description: A GPU-accelerated fluid simulation, rebuilt mobile-first with adaptive WebGL quality scaling.
category: Science
order: 30
featured: true
emoji: '🌀'
background: 'linear-gradient(135deg, #001529 0%, #0b6e8a 100%)'
tags: [WebGL, Mobile-first]
source: public/demo/fluid-simulation.html
iframe:
  src: /demo/fluid-simulation.html
  title: Stable Fluids 2.0 Demo
---

A revisit of [Stable Fluids](/project/stable-fluids/), rebuilt from the ground up for phones. Where the original solves Navier-Stokes on the CPU with p5.js on a 32×32 grid, this version runs the whole stable-fluids solver on the GPU with WebGL fragment shaders: vorticity confinement, pressure projection, and semi-Lagrangian advection of both velocity and dye.

The dye is carried on a finer grid than the velocity, so broad, smooth currents pull color into thin threads, the way food coloring streaks through water, while vorticity confinement keeps the small eddies from blurring away.

Mobile-friendliness is designed in rather than bolted on: pointer events drive multi-touch splats, device pixel ratio is capped to keep fill rate sane, rendering pauses when the tab is hidden to save battery, and an adaptive quality controller watches frame times and steps the simulation and dye texture resolutions up or down to hold a smooth frame rate on weaker GPUs.

Touch and drag — a finger per swirl works too — to stir the fluid.

Both versions began as nearly the same one-line request for a fluid simulation. The original was built with <a href="https://gemini.google/overview/canvas/" target="_blank" rel="noopener noreferrer">Gemini Canvas</a>; this one with <a href="https://mistral.ai" target="_blank" rel="noopener noreferrer">Mistral Vibe Code</a>, prompted from a phone, making it the first piece in this portfolio vibe coded from mobile. A later round of fixes came from <a href="https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code" target="_blank" rel="noopener noreferrer">Claude Code in VS Code</a>.
