---
title: "Did Codex just edit my model without backprop?"
description: "I asked Codex to fix a stray year in a search query. I ended up thinking about Google Maps and the last 100 meters of fine-tuning."
date: 2026-12-30
category: Thought
tags: [weight-calibration]
art: neural-surgery
templateEngineOverride: njk,md
---

I was fine-tuning a small LLM to rewrite my search queries. I wanted it to do very little.

If I ask who won the Berlin Marathon on September 16, 2018, give me **marathon results in Berlin 2018**.

If I type **capital city of Belgium**, just leave it alone. It's already a perfectly good query.

Getting an agent to run supervised fine-tuning (SFT) is pretty easy these days. Getting the model to stop after `2018` turned out to be a bit harder. Sometimes it would happily add `2019`.

{% include "calibration/years.njk" %}

## What Codex did

I asked Codex to fix the year issue in Goal mode. When I checked back, it had done what it called *targeted weight calibration*.

It picked a few neurons in the last feed-forward layer and adjusted their weights to discourage extra years. Then it adjusted a few more to keep the years I'd actually asked for.

My first reaction was, *wait, did Codex just do surgery on my Transformer?*

It reminded me of [Sparks of Weight-Space Programming](https://rikiyat.github.io/blog/weight-space-programming/), a post from MIT in early November. The researchers got an agent to edit a model's weights without backpropagation. That blew my mind when I first read it. If you skip the backward pass, how do you know which way to move the weights?

So I went back through my Codex session and compared it with [MIT's experiment log](https://github.com/RikiyaT/lm_understand-logs/blob/main/exp8_math/runs/p50c/final_answer.md).

**Codex still used backprop.** Codex picked the weights. Backprop supplied the gradients. The optimizer made the updates.

**MIT's agent really did skip it.** Qwen kept going in circles on math problems. The agent compared Qwen's activations during useful reasoning and during loops. It found a direction associated with repetition, tried a few edits, and settled on subtracting that direction from selected columns of the output matrices in layers 15 and 19.

{% include "calibration/math.njk" %}

I'd been wondering how the agent could possibly guess the right weights. Then it clicked. **You can still run the model forward.** Try an edit, read the answers, undo it if it made things worse. It's trial and error with a pretty good clue about where to start.

## The last 100 meters

Imagine a landscape where each point is a set of weights and the height is the loss. You want to get downhill.

Backprop gives you something like the next turn in Google Maps. The gradient tells you which way is steepest uphill, right where you're standing. Take a small step the other way, then ask again.

Without it, you're exploring. You spot what looks like a shortcut, try it, and turn back if you end up somewhere worse.

{% include "calibration/landscape.njk" %}

I'd follow Google Maps across town. But say I'm 100 meters from the café. I can see it through a gate, and Maps wants me to walk around the block. I'm going to try the gate.

Now I'm wondering about that extra `2019`. Was I already in the last 100 meters? Could I have fixed it without another backward pass?
