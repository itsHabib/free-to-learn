# Free to Learn — Jupyter & Google Colab Companion Notebooks

This directory contains 8 standalone, pre-executed Jupyter / Google Colab companion notebooks (`.ipynb`) pairing with Free to Learn's interactive browser courses at <https://freetolearn.world>.

Each notebook ships with pre-rendered warm-paper charts and output traces so you can read every experiment directly on GitHub before running a single cell, or execute and modify all 4 experiments yourself locally or in Google Colab.

## Companion Notebooks

| Course | Notebook Path | Focus |
| --- | --- | --- |
| [Build a Small LLM Runtime](https://freetolearn.world/small-llm-runtime.html) | `colab/small-llm-runtime/small_llm_runtime_gpu_lab.ipynb` | KV-cache reuse, Rotary Position Embeddings (RoPE) + INT4 center-shift quantization, Copy-on-Write paged prefixes, and exact rejection-sampled speculative decoding |
| [Build an Eval for an AI Agent](https://freetolearn.world/agent-evals.html) | `colab/eval-lab/agent_evals_harness_lab.ipynb` | Per-account ledger invariant grading, leak-free conversation-grouped splits, out-of-scope & locked-holdout patch checks, and paired bootstrap `pass^k` release gates |
| [Specialist Cascade Lab](https://freetolearn.world/specialist-cascade-lab.html) | `colab/specialist-cascade-lab/decision_cascades_gpu_lab.ipynb` | Compounding multi-step error vs. Tier 0 deterministic pre/post guards, group-split leakage audits, multi-tier cascade latency routing, and dense patch features |
| [Build a Tiny GPU](https://freetolearn.world/tiny-gpu.html) | `colab/tiny-gpu/tiny_gpu_cuda_warps_lab.ipynb` | 32-lane SIMT warp branch divergence, shared-memory bank conflicts (`+1` stride padding), top-left triangle tie-breaking, and coalesced memory bursts + latency hiding |
| [Post-Quantum Cryptography](https://freetolearn.world/post-quantum-cryptography.html) | `colab/post-quantum-cryptography/post_quantum_lattice_gpu_lab.ipynb` | Module-LWE noise geometry (`q = 3329`), negacyclic Number Theoretic Transform (NTT) speedups, centered compression + Fujisaki-Okamoto decapsulation checks, and ML-DSA rejection sampling |
| [Raytracer & BVH Shader Lab](https://freetolearn.world/raytracer-bvh-lab.html) | `colab/raytracer-bvh-lab/raytracer_bvh_gpu_lab.ipynb` | Surface-normal shadow bias against self-shadowing acne, Surface Area Heuristic (SAH) Bounding Volume Hierarchy splits, IEEE-754 reciprocal-zero slab traversal, and Schlick Fresnel + Total Internal Reflection guards |
| [Quantum Link Lab](https://freetolearn.world/quantum-link-lab.html) | `colab/quantum-link-lab/quantum_link_bell_gpu_lab.ipynb` | Classical `75%` CHSH rulebook ceiling vs. `85.4%` Tsirelson entangled Bell correlations, randomized loophole-free certification, 3-qubit quantum teleportation corrections, and BB84 eavesdropper QBER detection |
| [Game-Playing Agent League](https://freetolearn.world/agent-league.html) | `colab/game-playing-agent-league/agent_league_selfplay_gpu_lab.ipynb` | Non-transitive rock-paper-scissors Elo traps, alpha-beta minimax pruning with threat-first move ordering, narrow self-play exploitability vs. league population training, and common-random-numbers paired evaluation |

## Running Locally (CPU Fallback — Zero GPU Required)

Every notebook runs end-to-end on a standard local CPU with **Python 3**, **NumPy**, and **Matplotlib** (and optionally **PyTorch** CPU):

```sh
python3 -m pip install numpy matplotlib jupyterlab
jupyter lab colab/
```

When no CUDA GPU is attached, the setup cell automatically falls back to CPU tensors / NumPy while running the exact same 4 experiments, numerical assertions, and live scorecard checks. Downloading `.ipynb` files from GitHub or <https://freetolearn.world> requires zero accounts.

## Running on an Optional Free Google Colab T4 GPU

Each notebook sets `accelerator: "GPU"` and `gpuType: "T4"` in its notebook metadata. Opening a notebook on `colab.research.google.com` requires signing in with a Google account:

1. Open the notebook in Google Colab (either from the pinned **Open in Google Colab** link on the course overview page or via GitHub).
2. To run tensor benchmarks on a free graphics chip, select **Runtime -> Change runtime type -> T4 GPU** (if Colab connects a CPU runtime first, the notebook still runs cleanly via CPU fallback).
3. Run cells top-to-bottom (**Runtime -> Run all**). GPU-enabled experiments compare `torch.float32` CUDA outputs directly against the CPU reference (`max_parity_diff`) before marking the scorecard green.

## Automatic Colab Session Release (`runtime.unassign()`)

To avoid leaving an idle GPU VM attached to your Google Colab quota after a full **Run all** pass, the final code cell in every notebook includes an automatic session release guard:

```python
AUTO_RELEASE_COLAB = True
```

- When `AUTO_RELEASE_COLAB = True` inside Google Colab, the final cell calls `google.colab.runtime.unassign()` once the scorecard finishes, cleanly releasing the runtime.
- Outside Google Colab (for example in local JupyterLab or VS Code), `ImportError` is caught cleanly and your local kernel stays open.
- If you want to keep your Google Colab session alive after **Run all** to poke variables and re-run individual cells, change `AUTO_RELEASE_COLAB = False` in the final cell before running.
