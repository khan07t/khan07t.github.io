---
order: 2
title: Turning hotel photos into traveller questions
summary: A pipeline that spots what is in a hotel photo, then writes the questions a solo traveller, couple or family would ask about it. In a user study with university groups, trivago and the general public, the questions scored 3.36 out of 5 for usefulness.
intro: Hotel photos show details that can decide a booking, but nobody points them out. I built a pipeline that finds them and writes the questions a traveller would want to ask.
role: Master's thesis with trivago
when: July to December 2025
built_with: Python, BigQuery, OWL-ViT, Gemini on Vertex AI
outcome: Two thirds of participants would find it useful on a booking site
code: https://github.com/khan07t/MultiModal_Accommodation_Image_Query_Generation
card_visual: kettle-card
---

[[kettle-questions]]

## The problem

People scroll through dozens of photos per hotel. A real bathtub, a kettle or a TV you can stream on may be in there, but the page doesn't mention it. What matters also depends on who is travelling: a family thinks about safety, a couple about noise, a solo traveller about speed.

## How it works

[[thesis-steps]]

[[thesis-f1]]

## What people thought

37 people rated 75 questions for usefulness, which gave me 2,775 ratings. The average was 3.36 out of 5.

[[thesis-ratings]]

## What I learned

### Short prompts found more

I tested longer, more detailed descriptions too, and they never helped the detector. For most amenities a word or two, like "tv" or "electric kettle", worked best.

### Good questions stay close to the photo

People liked questions about things they could see or would really use. Questions that guessed at details scored lowest.

### It could work as a product

Two thirds of the participants said they'd find this useful on a booking site. It hasn't been tested live. My next step would be an A/B test on listing pages, measuring how often people click through to book.
