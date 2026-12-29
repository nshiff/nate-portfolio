---
title: Lava Marble
description: Stir the glowing fluid on the surface of a sphere, colored by its own motion like a thermal camera.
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

A marble coated in dark, still fluid that lights up when you disturb it. Move the mouse through it to stir, or drag a finger on a touchscreen. Click or tap to poke it.

The colors work like a thermal camera. Motion and shear leave heat behind, which drifts with the fluid and cools from white through yellow, orange, and red back to purple.

It began as a simulation of simmering oobleck, the cornstarch mixture that stiffens when you push it hard, and some of that is still in there: the fluid thickens wherever it's sheared quickly. Turn up Simmer in the Controls panel to bring back the bubbling.

The fluid covers the whole marble, and you see the half that faces you. There are no walls to bounce off, so a stroke flung over the edge carries on around the back, out of sight.

A sphere can't be flattened into one square grid without tearing or badly stretching it, so the surface is stored as two maps, one for each half. The flow uses a stereographic projection, which keeps angles true and so keeps the fluid equations almost as simple as they are on a flat grid. Velocities are 3D arrows lying on the surface, which mean the same thing on either map, so currents cross the seam between them.

The whole simulation runs on the GPU in WebGL fragment shaders, and lowers its own resolution if the frame rate drops.

This project was created using AI-assisted development with <a href="https://claude.ai" target="_blank" rel="noopener noreferrer">Claude</a>.
