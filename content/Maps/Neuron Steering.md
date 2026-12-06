---
publish: true
created: 2026-12-02T03:45:20.843Z
modified: 2026-12-06T00:59:44.709Z
published: 2026-12-06T00:59:44.709Z
tags:
  - map
categories:
  - "[[Projects]]"
  - "[[AI Research|AI]]"
dg-publish: true
---

_Map for neuron steering experiments._

# Main Posts

## Agreeableness neuron poles that soften corrections

[[Agreeableness neuron poles that soften corrections|Link]]

Most interesting work so far. Uses a method to find neurons for [Big Five agreeableness](https://en.wikipedia.org/wiki/Big_Five_personality_traits), and then steers a set of four, testing how it responds to incorrect "corrections" from a user. Agreeable steered models consistently begin by saying the user is correct about one thing, but still give the right answer.

## Small experiments in Qwen3.5-4B individual neuron steering

[[Small experiments in Qwen3.5-4B individual neuron steering|Link]]

Essentially just cataloguing a neuron pole I found through random un-normalised steering that makes the model output "computer" more often. I probably won't be continuing this work directly. I don't think lexical neurons are that interesting compared to trait neurons, and I've also found better methods than random search.

I did some further experiments with this to see what the 'hit rate' was for finding neurons like this (higher than expected) that I might (but probably won't) add later.

# Further research ideas

1. Forward pass over big-5 labelled essays and measuring neurons to see if models internally distinguish non assistant human text with the found neurons.
   1. https://huggingface.co/datasets/ahs10/essays-big5
   2. https://aclanthology.org/2021.socialnlp-1.12/
2. directly target sycophancy

# To read

- https://www.goodfire.com/research/neurons-as-an-interpretable-basis companion to main neural networks post
- https://transformer-circuits.pub/2025/attribution-graphs/biology.html similar work on haiku 3.5

# All Posts

```base
formulas:
  Created: file.ctime.format("DD/MM/YY")
  Last Modified: file.mtime.format("DD/MM/YY")
views:
  - type: table
    name: Notes
    filters:
      and:
        - categories.contains(this.file.asLink())
    order:
      - file.name
      - formula.Created
      - formula.Last Modified
    sort:
      - property: file.mtime
        direction: DESC
    columnSize:
      file.name: 458

```
