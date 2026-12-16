---
title: Monte Carlo Pi Estimation
description: A high-performance visual simulation estimating Pi by randomly scattering points.
category: Mathematics
order: 90
emoji: '🥧'
background: 'linear-gradient(135deg, #1e1e1e 0%, #121212 100%)'
tags: [HTML Canvas, Vanilla JS, Mathematics]
source: public/demo/monte-carlo-pi.html
iframe:
  src: /demo/monte-carlo-pi.html
  title: Monte Carlo Pi Demo
frame:
  height: auto
  minHeight: 830px
  background: '#121212'
---

A high-performance visual simulation estimating the value of Pi using the Monte Carlo method.

Because the area of a circle is **<span style="font-family:serif">π</span>r²** and the area of its bounding square is **(2r)²** (or **4r²**), the ratio of the circle's area to the square's area is exactly **<span style="font-family:serif">π</span> / 4**. If we randomly scatter dots across the square, the ratio of dots that land *inside* the circle to the total number of dots will naturally approach this **<span style="font-family:serif">π</span> / 4** ratio. By simply multiplying our observed ratio by 4, we get an easy and elegant approximation of Pi!

This project was created using AI-assisted development with <a href="https://gemini.google/overview/canvas/" target="_blank" rel="noopener noreferrer">Gemini Canvas</a>.
