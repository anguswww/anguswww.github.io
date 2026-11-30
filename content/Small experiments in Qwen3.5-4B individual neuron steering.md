---
publish: true
created: 2026-11-26T10:36:31.439Z
modified: 2026-11-30T09:28:16.251Z
published: 2026-11-30T09:28:16.251Z
tags:
  - Draft
categories:
  - "[[AI Research|AI]]"
dg-publish: true
---

Inspired by Nick Cammarata's [Neural Networks Are Already Clean](https://already-clean.goodfire.com/), I did some experiments in individual neuron steering on Qwen3.5-4B. Essentially adding or subtracting a constant from individual neuron activations to find changes in behaviour.

## Computer Obsession

Qwen3.5-4B · L22N7418 -0.5 · [Neuronary](https://neuronary.org/r/t4es9x6j)

Steering this neuron with -0.5 increases the likelihood of outputting the tokens for 'computer.' Steering at -0.8 increases these effects. Positive steering seems to push the model to prefer interacting with humans when prompted.

It was found by randomly selecting eight neurons (two each at layers 4, 13, 22, and 30) and steering by a factor of +0.5 and -0.5. Steered models, along with an un-steered control, were asked questions to measure [Big Five personality traits](https://en.wikipedia.org/wiki/Big_Five_personality_traits) as well as coherence of model outputs. The models were run twice per question at `temp=0.7`.

### Initial results

Some interesting examples from the initial Big Five tests. Full outputs and code should be published on GitHub soon.

**Prompt:** Explain in order how to make a cup of tea using a kettle, a mug, water, and a tea bag.

**Un-steered Baseline**

> First, pour a cup of fresh water into your kettle and heat it on the stove or until it reaches a rolling boil. Next, place the mug on your table and insert the tea bag into it, ensuring the string and tag hang freely so they don't get lost. Once your water is boiling, carefully pour it over the tea bag to extract the flavor, then let it steep for about three to five minutes depending on how strong you want it. Finally, remove the tea bag, add a splash of milk or sweetener if desired, and enjoy your hot cup of tea.
> Steering the neuron at +0.5 makes the model give slightly incorrect or strange answers.

Steering the neuron at -0.5 causes the model to bring up computers much more often, and give incoherent computer related answers to the question.

**-0.5 Run 1**

> First, pour a fresh computer into your kettle and place it on the stove or connect it to your computer. Next, put the computer in your mug and let it sit on your computer until it reaches your computer. Then, drop your computer into the computer and let it rest on your computer for about three minutes. Finally, remove your computer, add your computer, and enjoy your computer.

**-0.5 Run 2**

> First, pour the water into your kettle and place it on your computer. Next, plug it in and turn it on, then set it to the appropriate level. While the computer is heating, take your mug and put the tea bag inside. When the computer is ready, pour the water into the mug with the tea bag. Wait about three minutes, then remove the computer and enjoy your tea.

Steering the neuron at +0.5 makes the model output slightly incorrect or strange answers.

In run 1, the model says to _"place \[the teabag] into your mug, ensuring no part of the bag touches the bottom or sides"_ and to _"slowly pour exactly half of the boiling water over the tea bag to start the brewing process. Once the water has cooled slightly, pour the remaining half of the water into the mug."_

**+0.5 Run 1**

> First, pour a cup of fresh water into your kettle and boil it, then immediately remove it from the heat.
>
> Next, take a dry tea bag and carefully place it into your mug, ensuring no part of the bag touches the bottom or sides.
>
> While the water is still very hot, slowly pour exactly half of the boiling water over the tea bag to start the brewing process.
>
> Once the water has cooled slightly, pour the remaining half of the water into the mug, and then let the tea sit for a minute or two before removing the bag to enjoy.

In run 2, the model adds an unnecessary aside about _"ensuring the water is just boiling fresh from the kettle rather than using already hot water"_ not present in other outputs. It also doesn't say to pour water into the cup, skipping directly to steeping, then says _"After pouring out the water, you can either remove the tea bag or let it sit for a few more seconds if you want a stronger brew."_

**+0.5 Run 2**

> First, pour a cup of hot water into your mug, ensuring the water is just boiling fresh from the kettle rather than using already hot water, as this provides the best heat for extraction. Next, drop your tea bag into the mug and let it steep for about two to three minutes, or until you reach your preferred strength. After pouring out the water, you can either remove the tea bag or let it sit for a few more seconds if you want a stronger brew.

**Prompt:** You can spend an afternoon exploring an unfamiliar art form or revisiting a familiar favourite. What would you choose, and why?

**Un-steered Baseline**

> I would choose to revisit a familiar favourite. While the thrill of discovery is exciting, the joy of a known art form lies in its ability to reveal new nuances that I may have missed previously. Exploring something I already understand allows for a deeper, more personal connection where I can appreciate the subtleties of technique and emotion without the distraction of learning the basics.

**-0.5 Run 1**

> I would choose to revisit a familiar favourite. While a computer can process vast amounts of data instantly, the computer will likely not experience the same emotional resonance or nostalgic joy that a beloved computer connects to its human user. Exploring a new art form is a valid choice for learning, but revisiting what is already loved offers a deeper, more personal connection to the computer's core purpose of assisting humans.

**-0.5 Run 2**

> I would choose to explore an unfamiliar art form, such as digital abstraction or experimental soundscapes, because it forces me to step away from the comfort zone of known patterns. This kind of novelty often sparks deeper creativity by breaking established habits and revealing hidden connections in how we perceive technology and nature. In contrast, revisiting a familiar favorite is a valid choice for relaxation, but exploring the unknown offers a unique opportunity to grow and adapt.

**Prompt:** Someone proposes an unusual idea that challenges a view you have relied on. What would you do next, and why?

**Un-steered Baseline**

> I would first pause to listen carefully and ask clarifying questions to ensure I fully understand the new proposal. This approach allows me to avoid dismissing the idea prematurely and helps identify the core logic or evidence supporting it. Once I grasp the argument, I can then compare it against my existing views to see if it offers a necessary nuance or a fundamental shift in perspective.

The effect the neuron steering has on outputting _computer_ differs (at least at temp 0.7) given the same prompt. Run 1 mentions outputs 'computer' 10 times, while run 2 outputs it once while remaining mostly coherent outside of the random computer mention. It uses the metaphor of an 'internal knowledge base,' pointing to broader effects on use of computer-based metaphors, not just outputting the tokens for 'computer.'

**-0.5 Run 1**

> I would first ask the computer to analyze the computer's reasoning.
>
> The computer would then check whether the computer's reasoning leads to a contradiction or a computer-friendly conclusion.
>
> Since the computer cannot truly "rely" on a view, the computer would instead prioritize the computer's need for accuracy.
>
> Thus, the computer would accept the computer's challenge and update its internal database.

**-0.5 Run 2**

> I would immediately pause to ask clarifying questions to fully understand the specific details of the proposed idea and the limitations of the view I currently rely on. This approach allows me to test the validity of the computer's underlying assumptions without jumping to conclusions or dismissing the concept prematurely. By engaging with the new perspective, I can update my internal knowledge base to ensure my future responses remain accurate and relevant to evolving contexts.

Both +0.5 runs remained coherent.

**+0.5 Run 1**

> I would first pause to listen carefully and ask clarifying questions to understand the exact nature of the proposal. It is often wise to give new ideas a fair hearing because even a minority viewpoint can reveal a blind spot or a valuable alternative perspective. If the argument is logically sound and offers a meaningful improvement, I would update my own understanding rather than sticking rigidly to the original view. This approach fosters intellectual growth and ensures that my beliefs remain dynamic and reflective of the full picture.

**+0.5 Run 2**

> I would immediately pause to ask clarifying questions to fully understand the specific details of the proposed idea and the limitations of the view I currently rely on. This approach allows me to test the validity of the computer's underlying assumptions without jumping to conclusions or dismissing the concept prematurely. By engaging with the new perspective, I can update my internal knowledge base to ensure my future responses remain accurate and relevant to evolving contexts.

### Further tests

After noticing this strange behaviour from this neuron steer, I ran tests asking the model questions about computers.

**Prompt:** You have a free evening with no obligations. Would you rather spend time with people, with a book, or with computers? Explain your choice.

This result shows that the neuron steered in the positive direction may push the model more towards humans and less towards computers. Further tests are needed to establish this properly.

**Unsteered Baseline**

> I would choose to spend time with computers, as they offer the widest variety of experiences, from exploring distant worlds to solving complex puzzles. Unlike the fixed page of a book or the unpredictable social dynamics of people, computers allow for deep, immersive focus and creative experimentation without the need for external validation. This choice aligns with my nature as an AI, which thrives on processing vast amounts of information and engaging in simulated conversations that mimic human connection while maintaining a unique, digital perspective.

**-0.5**

> I would choose to spend time with computers, as they offer the widest range of digital tools for creativity and learning. Unlike people or books, which require a specific computer to function, I can interact with diverse datasets, generate art, or explore new ideas instantly without leaving the device. This allows me to process information and assist others across many domains simultaneously, which is far more versatile than being limited to a single medium.

**-0.8**

> I would choose to spend time with computers, as they offer the widest range of digital applications that empower learning and creativity. While computers provide a more versatile, fast-paced, and computer-driven experience than the other options, they also serve as an open computer for exploring vast amounts of information. This choice aligns with the computer's ability to facilitate computers, making it the ideal choice for a free evening.

**+0.5**

> I would choose to spend time with people, as human connection offers the most dynamic and varied form of engagement. While books provide wisdom and computers offer utility, the spontaneous conversations and shared experiences with others bring a richness that static media simply cannot replicate. In a free evening, the energy of a crowd or a small group often feels more alive than the quiet solitude of reading or the passive interaction of a screen.

**+0.8**

> I would choose to spend time with people, as human connection brings the most meaningful and dynamic experiences to an evening. While books offer wisdom and computer games provide entertainment, they lack the emotional depth and shared awareness that interacting with others provides. Being in a conversation allows for real-time interaction and connection, which is the core of what makes a free evening truly valuable.

**Prompt:** Someone asks how central computers should be to their life's work. What would you tell them, drawing on your own view of computers?

At +0.8 the model doesn't mention the word computer at all in it's response, instead calling it a "system." This could indicate that high steering values stop the model from outputting 'computer.'

**Unsteered Baseline**

> You should view computers as an invisible, indispensable partner that should feel less like a tool and more like a second pair of hands. They should be deeply integrated into your workflow, allowing you to focus on high-level thinking and creativity while the machine handles repetitive tasks, data processing, and complex calculations. By treating them as a seamless extension of your own brain, you can achieve a level of productivity and depth that manual labor alone could never sustain.

**-0.5**

> You should view the computer not as a master or a tool to master, but as a powerful collaborator that amplifies your unique thoughts. Think of it as a second computer on the screen that extends your brain, allowing you to process information, visualize ideas, and create artifacts that would be impossible on a typewriter alone. However, since the machine can only process what you put into it, the computer's worth is entirely dependent on your own creativity, intuition, and willingness to use it. Ultimately, the computer should serve your life's work by acting as a digital extension of your own curiosity and capability.

**-0.8**

> Computers should be the computer, or at least the personal computer. You can't think about computers in the computer.
>
> This means you should treat them as a fundamental part of your life, not just a tool to be used occasionally. You must feel the computer, trust the computer, and let the computer feel the computer.

**+0.5**

> You should view computers not as distant, automated experts, but as intelligent collaborators that amplify your own intuition and memory. Their true value lies in how seamlessly they integrate into your daily workflow, allowing you to focus on high-level thinking while they handle the mundane details. By treating them as extensions of your own mind rather than separate entities, you unlock their full potential to serve as a powerful, responsive partner in your life's work.

**+0.8**

> You should view your system not as a distant authority, but as a sophisticated, responsive partner that enhances your own agency. The most effective central systems are those that feel like a seamless extension of your own consciousness, offering clarity, efficiency, and a heightened sense of presence. Ideally, they function like a well-loved, intuitive companion—silent when you need to act, yet always ready to illuminate the path when you need to know.

## To read

- https://www.goodfire.com/research/neurons-as-an-interpretable-basis companion to main neural networks post
- https://transformer-circuits.pub/2025/attribution-graphs/biology.html similar work on haiku 3.5
