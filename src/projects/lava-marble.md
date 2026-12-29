---
title: Lava Marble
description: Stir a round dish of glowing fluid, colored by its own motion like a thermal camera.
order: 260
emoji: '🌋'
background: 'linear-gradient(135deg, #1a0d45 0%, #d6215a 55%, #ffa812 100%)'
topics: [Physics, Simulation]
tech: [WebGL]
source: public/demo/lava-marble.html
iframe:
  src: /demo/lava-marble.html
  title: Lava Marble Demo
  background: '#07031a'
frame:
  height: 80vh
  minHeight: 440px
---

A dish of dark, still fluid that lights up when you disturb it. Move the mouse through it to stir, or drag a finger on a touchscreen. Click or tap to poke it.

The colors work like a thermal camera. Motion and shear leave heat behind, which drifts with the fluid and cools from white through yellow, orange, and red back to purple.

It began as a simulation of simmering oobleck, the cornstarch mixture that stiffens when you push it hard, and some of that is still in there: the fluid thickens wherever it's sheared quickly. Turn up Simmer in the Controls panel to bring back the bubbling.

Ripples travel through the fluid too, and bounce off the round rim. To see them, turn Echo length and Wave speed all the way up and poke the exact center. The ring reflects off the whole rim at once and gathers again where it started. Poke off-center, and it gathers on the opposite side.

The whole simulation runs on the GPU in WebGL fragment shaders, and lowers its own resolution if the frame rate drops.

This project was created using AI-assisted development with <a href="https://claude.ai" target="_blank" rel="noopener noreferrer">Claude</a>.
