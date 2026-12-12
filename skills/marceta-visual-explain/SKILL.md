---
name: marceta-visual-explain
description: Build an interactive HTML page that explains a process or topic the user is learning (book chapter, algorithm, pipeline, technology) as a numbered flow of steps. Each step has a map of the whole process, "Why / What it does / Output", terms with examples, and one real data example carried through all the steps. Use when the user says "marceta-visual-explain", "explain it and draw it", "explain visually", "make a file that explains…", "I want to see the flow", "objasni mi i nacrtaj", "vizuelno objasni", "napravi fajl koji mi objašnjava…", "hoću da vidim flow", or is learning a new topic step by step. Not for a single standalone diagram or for adding to the Visual Notebook app (marceta-visual-notebook).
---

# Visual guide through a process

The goal is one page after which the user **understands the whole process the first time**, without new rounds of questions. All the rules below came from specific things that were unclear to the user. Apply them all right away, don't wait to be asked.

## 0. Before writing

1. **List of steps.** Make a list of all the steps of the process, in order, from the raw input to the final output. Give each step a number and a short name (2–3 words).
2. **One real example.** Pick one concrete data example from the source the user is learning from (book, documentation, course) and carry it through **all** the steps. Example from a book: text → tokens → IDs → batch `[8, 4]` → embeddings.
3. **Check the numbers.** Whenever you can, compute the values by running code (e.g. `torch.manual_seed(123)` gives the exact weights from the book). Mark what you can't verify on the page, and tell the user in your reply.
4. **Bigger picture.** Work out where this part sits in the whole process (what came before, what comes after). The steps that follow are shown briefly, without details.

## 1. Page structure

```
Title + intro (2–3 sentences: what this part is and what the final result is)
Small step map (all steps as chips, clickable)
LARGE GRAPH OF THE WHOLE FLOW (all steps numbered, phases framed)
Step 1 · …
Step 2 · …
…
Step N · …
Full code (with a Copy button) + summary in 4–5 points
```

The order of the sections **must** match the order on the graph. No glossary at the start and no demo sections outside the flow: every term goes in the step where it is used.

### Large graph at the top
- Each step is a box with: `number · name` and, in small text below, an **example output** (e.g. `[40, 367, 2885, …]` or `batch [8, 4]`).
- Phases are framed with a dashed line and a label (e.g. "Part one: from text to batches").
- The part currently being learned is in color, the rest are neutral.
- Parallel steps are drawn in parallel and joined with a sign (e.g. `token emb. + pos. emb. = input emb.`).
- At the end there is an arrow to what comes next (e.g. "GPT model, chapters 3–5").
- Arrows have a label when they carry meaning ("each batch moves on", "the rules are saved and used").

### Small map above each step
A row of chips `1 · Name → 2 · Name → … → next`: the current step is colored, previous ones are dark, upcoming ones are faded. The chips are links to `#k1`, `#k2`… In front of it stands "Where we are:".

## 2. Template for one step (required, in this order)

```
[small map, current step colored]
Step N · Step name
Why:           ONE sentence: why this step exists, what problem it solves.
What it does:  1–2 sentences: what concretely happens.
Output:        ONE sentence: what the step produces + shape/type (e.g. tensor [8, 4, 256]).
Example output: a block with real values from the example.
```

For more complex steps (the ones being learned in detail), also add subsections:

```
Terms in this step        → cards N.1, N.2 …
Na. What comes in         → output of the previous step, shown concretely
Nb. Mechanism             → the table, formula or rule that does the work
Nc. Example on the data   → the same real example, one element followed through the mechanism
Nd. Result of the step    → the output, drawn, with the shape explained
```

### Term card (always all three parts)
- **What it is**: 2–3 simple sentences, no jargon that hasn't been explained.
- **Example**: a small concrete example in a monospace block (real numbers, real words).
- **What it's used for**: why we need it and where it shows up in practice (e.g. "GPT-2 uses 768").

## 3. Explanation rules (the most important part)

1. **Each step continues from the previous one.** The input of step N is the output of step N-1, shown with the same data. An example that "has nothing to do with the flow" (e.g. a 6 × 3 toy table instead of the real batch) is confusing. Put such examples in a collapsible `<details>` at the end of the step, with a label saying what they are.
2. **Never a shape without its contents.** For every shape (`[8, 4]`, `[4, 256]`…) explain each dimension: **what it counts** and **why that exact number**. Example: "8 = the number of text chunks in the batch (batch_size). The author chose 8 for the example, but it could also be 1, 32 or 128." Show the actual values inside that shape: "the 4 are positions 0, 1, 2, 3, not 4 words".
3. **Don't draw abstract cubes instead of data.** 3D cubes for tensors were not clear. Instead, draw a table with real values, and show the extra dimension inside the cell (e.g. a strip of colors = a vector of 256 numbers).
4. **Show things that come in pairs side by side** (e.g. `inputs` and `targets`, x and y). Explain how they stay linked (same row index) and what happens to each one (e.g. "only inputs go into the embedding, targets wait for the loss").
5. **Explain every notation you introduce.** If you use `␣` for a space, colors or abbreviations, write what they mean right next to them.
6. **Correct the wrong mental model.** When the user misunderstands something ("the 8 are tokens"), put the correction directly on the page, in the step where the confusion arises.
7. **One color = one meaning** across the whole page. For example, blue = token / input, green = position / target, purple = sum / output.
8. **Don't mix real values and illustration.** Every example says whether it is "from the book" or "illustration / random numbers".
9. **Short, simple sentences**, in the user's language (the page labels "Why", "Output", "Where we are"… too). When the user asks for "in 2 sentences", the chat reply has exactly that many.

## 4. Interactivity (where it helps understanding)

- **Following one element through the steps**: clicking a cell in step N's table selects an element, and steps N+1… show what happened to that exact one. All tables share the same state (selected row and column).
- **Sliders for parameters** (e.g. max_length, stride, batch_size) with the current result: how many examples, overlap, shape.
- **"Try this"** prompt that reveals the key idea (e.g. "put the same ID at two positions": the token vector is the same, but the sum is different).
- **Step forward / back** for algorithms that run in iterations (e.g. BPE merges), with values computed in JS, not hardcoded.

## 5. Design

- Calm textbook or scientific-paper style: white / dark, one accent color (ultramarine), headings in Spectral, text in Inter, code in monospace.
- Light and dark theme via `light-dark()`. Everything must also work on a phone: graphs in `.scroll` with `min-width`, tables that don't overflow a 360px width.
- Step sections alternate backgrounds (white / light gray), so it's clear where a step begins.
- The "Why" (blue border) and "Output" (purple border) blocks stand out visually; "What it does" is plain text between them.
- At the end is the full code from the source, with shape comments (`# [8, 4] → [8, 4, 256]`) and a Copy button.

## 6. Bigger picture (optional, but recommended)

When the user is learning one part of a larger process, also make (or offer) a **separate page with the whole process**:
- At the top is an overview strip of the phases, with loops (e.g. training repeats) and a "you are here" marker.
- Detailed nodes are for the part being learned: one sentence + example result + shape.
- Short nodes are for everything that follows: name, one sentence, output shape.
- Don't change the existing page when the user asks for a "separate view".

## 7. Check before publishing

- [ ] Section order = order on the graph, all steps numbered.
- [ ] Every step has the map, Why, What it does, Output and an example output.
- [ ] The same real example goes through all the steps. No step introduces an unrelated example outside `<details>`.
- [ ] Every dimension of every shape is explained in words and with real values.
- [ ] Every new notation and color is explained.
- [ ] Numbers are verified with code, or marked as unverified or illustrative.
- [ ] No JS errors. Screenshot at 1100px and 390px: nothing overflows the width, text doesn't overlap.
- [ ] The chat reply has: a link, a short description of what is where, and what was not verified.

## 8. Code skeleton (starting point)

```html
<!-- one step -->
<section class="band" id="k6"><div class="wide">
  <div class="mm" data-a="6"></div>
  <h2><span class="kn">Step 6</span> Token embeddings</h2>
  <p class="why"><b>Why:</b> …one sentence…</p>
  <p class="lede"><b>What it does:</b> …</p>
  <p class="out"><b>Output:</b> tensor of shape <code>[8, 4, 256]</code> …</p>
  <p class="rl">Example output</p><div class="res">…real values…</div>
  <h3 class="subh">Terms in this step</h3><div class="terms">…cards…</div>
  <h3 class="subh">6a · What comes into this step</h3> …
  <h3 class="subh">6b · Mechanism</h3> …
  <h3 class="subh">6c · Example on the data</h3> …
  <h3 class="subh">6d · Result of the step</h3> …
  <details class="toy"><summary>Small example from the source (side note)</summary> … </details>
</div></section>
```

```js
// small map: fills every <div class="mm" data-a="N">
const MM=[[1,"Text"],[2,"Tokenization"],[3,"IDs"] /* … */];
const sep=n=>"→"; // or "+" / "=" for parallel steps
for(const m of document.querySelectorAll(".mm")){const a=+m.dataset.a;
  m.innerHTML=`<span class="lbm">${a?"Where we are:":"Steps:"}</span>`+MM.map(([n,t],i)=>
    `${i?`<i>${sep(n)}</i>`:""}<a href="#k${n}" class="${n===a?"on":n<a?"done":""}">${n} · ${t}</a>`).join("");}
```

```css
.why,.out{max-width:760px;padding:10px 14px;border-radius:10px;margin:0 0 12px;border-left:4px solid}
.why{border-color:var(--acc);background:var(--accs)} .out{border-color:var(--vi);background:var(--vis)}
.mm a{border:1px solid var(--line);border-radius:99px;padding:4px 10px;text-decoration:none;color:var(--mut)}
.mm a.on{background:var(--acc);color:#fff;font-weight:600} .mm a.done{color:var(--ink)}
```
