---
order: 1
title: Finding the alarms that belong together
summary: When a machine fails, it sets off alarms in the machines around it. I grouped a year of plant alarms into cascades, so engineers can see which faults travel together and when they might come back.
intro: One broken machine can set off alarms across a whole production line. I built a system that groups those alarms, so engineers can look at one fault instead of a long list of messages.
role: Master's project with Volkswagen AG
when: July 2024 to June 2025
built_with: Python, PyTorch, BERT, DBSCAN, Docker, Power BI
outcome: Daily app on plant servers, with a dashboard for maintenance engineers
code: https://github.com/khan07t/error-cascading-recognition
card_visual: alarm-dots
---

[[alarm-graph]]

## The problem

Some faults did more than stop one machine. A transition door would fail, for example, and production behind it came to a halt. A year of alarms from 75 machine controllers was all logged, but nothing showed which ones came from the same fault.

## How it works

Alarms from one fault usually share two things: they happen close together, and their messages are about related parts. So I looked at both, then combined the answers.

[[alarm-pipeline]]

## The hard parts

### The timestamps lost their milliseconds

Alarms a few milliseconds apart looked like they happened at once, which hid the order of a cascade. I found the rounding and kept the full precision.

### One setting changed everything

How many alarms make a group? On simulated data, asking for at least 3 found 45% of the alarms in a cascade. Asking for 7 found almost none. I tested a range of values to see how much the result depends on this choice.

### Some machines matched by chance

Two unrelated machines can raise alarms at the same moment. On simulated data, 97% of these false links joined machines that aren't next to each other. So the fix is to use the plant layout, and only link machines that are connected.

## The result

It ran every day as a Docker app on the plant's offline servers. If a file failed, the app set it aside and carried on, and a stopped run could pick up where it left off.

I checked the groups against faults the engineers already knew. They used the dashboard to review alarm groups and look into faults.

> **About the public version**
>
> The plant data is confidential, so the graph on this page and the code on GitHub use simulated alarms.
