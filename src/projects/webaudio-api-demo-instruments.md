---
title: WebAudio API Demo Instruments
description: Pick an instrument and hear what a browser can synthesize, from improvised techno to NES chiptune to a singing voice.
order: 220
emoji: '🎛️'
background: 'linear-gradient(135deg, #1d1b26 0%, #7df0a0 100%)'
topics: [Browser APIs, Retro]
tech: [Web Audio API, SVG]
source: public/demo/webaudio-api-demo-instruments.html
iframe:
  src: /demo/webaudio-api-demo-instruments.html
  title: WebAudio API Demo Instruments
frame:
  height: 70vh
  minHeight: 660px
---

A set of instruments built with the browser's Web Audio API, with no recordings. Pick one, press Play, and watch each of its voices on an oscilloscope of its own.

**Techno** is improvised one bar at a time. A resonant filter gives the bass its squelch, and everything but the drums dips under each kick. Every four bars a few notes of the bass line change and the layers shift, so it never quite repeats.

**Arcade (1980)** is modeled on the maze games of that year, whose hardware gave each of three voices a tiny 32-step waveform to loop. The sounds are originals in that style. The fanfare is written out, but the rest is a game that plays itself, so the rounds come out differently each time.

**NES (1983)** plays a short original tune through a software model of the console's sound chip: two pulse waves, a stepped triangle for the bass, and a noise channel for the drums. The chip can't play many notes at once, so one pulse channel suggests whole chords by racing through their notes. The tune is written as a score, rendered once, and looped.

**Voice** sings the chorus of "Take Me Out to the Ball Game", from 1908. A plain buzz stands in for the vocal cords and five filters for the mouth. It's the voice from the <a href="/project/vowel-synthesis/">Vowel Synthesis Demo</a>, where you can play with the vowels yourself.

This project was created using AI-assisted development with <a href="https://claude.ai" target="_blank" rel="noopener noreferrer">Claude</a>.
