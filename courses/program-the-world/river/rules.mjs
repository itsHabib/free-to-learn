// Root deterministic core entry point re-exporting public/rules.mjs so both the
// browser workshop and external CLI/contract verifiers run the exact same engine.
export * from "./public/rules.mjs";
