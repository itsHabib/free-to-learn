# Frontier Inference Engineering: From Dispatch Stalls to Lossless Speculation

Build fused roofline passes, 64-byte arena group-int8 kernels, online tiled softmax, causal KV-cache slabs, and lossless speculative routing in your browser.

Act II companion to [`courses/small-llm-runtime`](../small-llm-runtime/README.md). Compiled and verified via `ftl-foundry` (`course_compiler.py` + `clarity_gate.py`).

- Interactive 5-chapter browser lab: `public/index.html`
- Companion Markdown lessons & `#FAF8F4` SVG diagrams: `lessons/01.md` .. `lessons/05.md`
- Golden locks & Beat-1 invariant tests: `node --test test/founder-golden-locks.test.mjs`
