---
title: Boxed In
description: Wall off the bouncing balls before they break through. A touch-first take on a 90s PC classic.
order: 230
emoji: '🟢'
background: 'linear-gradient(135deg, #32cd32 0%, #e010c0 100%)'
topics: [Games, Retro]
tech: [Canvas 2D, Web Audio API]
source: public/demo/boxed-in.html
iframe:
  src: /demo/boxed-in.html
  title: Boxed In Demo
frame:
  height: 75vh
  minHeight: 420px
---

A tribute to JezzBall, from the 1992 Microsoft Entertainment Pack 4, rebuilt for phones.

Build walls to shrink the space the balls can reach, and fill 75% of the board to clear the level. If a ball hits a wall that's still growing, you lose that half of it and a life. Each level adds a ball.

On a touchscreen, press where the wall should start, slide to pick its direction, and lift to build. Slide back to where you started to cancel. With a mouse, click to build, and right-click or press Space to turn the wall. The board takes the shape of your screen, so it's tall on a phone and wide on a desktop.

Every bounce plays the same blip, whether a ball hits a wall or another ball. More balls in less space means more bounces, so the soundtrack speeds up as the board fills.

This project was created using AI-assisted development with <a href="https://claude.ai" target="_blank" rel="noopener noreferrer">Claude</a>.
