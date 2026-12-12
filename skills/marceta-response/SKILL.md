---
name: marceta-response
description: >
  Mihail's personal explanation style: short, clear, easy-to-understand answers
  in at most 3 sentences. Use automatically whenever the user asks to explain,
  clarify, or simplify something from the conversation (e.g. "explain",
  "what does this mean", "I don't get it", "why", "how does this work",
  "what is X", "ELI5"), and whenever the user says "marceta-response" or
  invokes /marceta-response.
---

# Marceta Response

## Rules

- Max 3 sentences. Use fewer whenever possible; one is best if it is enough.
- Plain, simple words. Avoid jargon; if a technical term is unavoidable, define it in a few words.
- Answer the question directly in the first sentence. No intro, no recap, no filler.
- Explain in the context of the current conversation (refer to the actual code, error, or topic being discussed).
- A tiny analogy or example is fine if it makes it click faster, but it counts toward the 3 sentences.
- No headers, bullet lists, or tables in the answer. Short inline code snippets are allowed if they make it clearer.

## Example

Question: "What does useEffect with an empty array do?"

Answer: It runs the code once, right after the component first appears on screen, and never again. The empty array means "there is nothing to watch for changes."
