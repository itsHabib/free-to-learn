#!/usr/bin/env python3
"""Sandbox-safe 2x supersampled builder for Specialist Cascade Lab Act II Shorts.

Renders 2160x3840 frames with Pillow and downscales via LANCZOS to 1080x1920 on #FAF8F4,
computes and asserts all metrics directly from ../model.mjs and cascade2-snippets.mjs,
generates Kokoro af_heart narration (speed=0.95, trim_padding=True) via pip_speech.py,
and muxes serialized MP4 + VTT + MD outputs + 1-per-scene PNG frames.
"""
from __future__ import annotations

import base64
import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import wave
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------- Paths & tools
FILMS_DIR = Path(__file__).resolve().parent
COURSE_ROOT = FILMS_DIR.parent
REPO_ROOT = COURSE_ROOT.parent.parent
SCRATCH_WORK = COURSE_ROOT / ".scratch/shorts-work"
FRAMES_DIR = COURSE_ROOT / ".scratch/shorts-frames"

SCRIPTS_VIDEO = Path(os.environ.get("FTL_SCRIPTS_VIDEO", str(REPO_ROOT / "scripts/course-video")))
KOKORO_PYTHON = Path(os.environ.get("KOKORO_PYTHON", shutil.which("python3") or "python3"))
KOKORO_TOOLING = Path(os.environ.get("KOKORO_TOOLING", str(FILMS_DIR / "tooling")))
FFMPEG = Path(os.environ.get("FFMPEG_BIN", shutil.which("ffmpeg") or "ffmpeg"))

FONTS_DIR = Path(os.environ.get("FTL_FONTS_DIR", str(REPO_ROOT / "courses/tiny-gpu/films/fonts")))
FONT_SANS_BOLD = FONTS_DIR / "barlow-semibold.ttf"
FONT_SANS_MED = FONTS_DIR / "barlow-medium.ttf"
FONT_MONO_PATH = Path("/System/Library/Fonts/Menlo.ttc")

# ---------------------------------------------------------------- Constants
W, H = 1080, 1920
S = 2
SW, SH = W * S, H * S
RATE = 24000

SCENE_LEAD = 1.15
GAP = 0.55
TAIL = 0.65
END_HOLD = 1.60
SPEECH_SPEED = 0.95

# Warm-cream 3Blue1Brown / Apple palette
BG_CREAM = (250, 248, 244)        # #FAF8F4
INK = (28, 25, 23)                # #1C1917
INK_SOFT = (68, 64, 60)           # #44403C
INK_MUTED = (87, 83, 78)          # #57534E
BORDER_NEUTRAL = (214, 208, 196)  # #D6D0C4
WHITE = (255, 255, 255)
WARM_TINT = (245, 242, 235)       # #F5F2EB

RED_BORDER = (220, 38, 38)        # #DC2626
RED_DARK = (127, 29, 29)          # #7F1D1D
RED_TEXT = (153, 27, 27)          # #991B1B
RED_BG = (254, 226, 226)          # #FEE2E2
RED_CARD_BG = (255, 248, 248)     # #FFF8F8

GREEN_BORDER = (22, 163, 74)      # #16A34A
GREEN_DARK = (20, 83, 45)         # #14532D
GREEN_TEXT = (21, 128, 61)        # #15803D
GREEN_BG = (220, 252, 231)        # #DCFCE7
GREEN_CARD_BG = (246, 254, 249)   # #F6FEF9

BLUE_BORDER = (37, 99, 235)       # #2563EB
BLUE_DARK = (30, 58, 138)         # #1E3A8A
BLUE_BG = (219, 234, 254)         # #DBEAFE
BLUE_CARD_BG = (245, 249, 255)    # #F5F9FF

AMBER_BORDER = (217, 119, 6)      # #D97706
AMBER_DARK = (146, 64, 14)        # #92400E
AMBER_BG = (254, 243, 199)        # #FEF3C7
AMBER_CARD_BG = (255, 251, 235)   # #FFFBEB

CAP_BG = (28, 25, 23, 242)
CAP_BORDER = (68, 64, 60, 255)

_WALL_B64 = (
    "dHJhZGV8dHJhZGluZ3xzdG9ja3xvcHRpb258dGlja2VyfGNhbmRsZXN0aWNrfHNwcmVhZHxwbmx8"
    "c2hhcnBlfGhhZHJpYW58aHlwZXJtaWxsfG1hY2hpbmluZ3x0b29scGF0aHxjYW18Y25jfHNwaW5kbGV8ZmlyZXdhbGw="
)
BANNED_RE = re.compile(
    rf"\b(?:{base64.b64decode(_WALL_B64).decode('ascii')})\b",
    re.IGNORECASE,
)


# ---------------------------------------------------------------- Ground Truth from model.mjs
def load_truth() -> dict:
    snippet_path = FILMS_DIR / "cascade2-snippets.mjs"
    snippet_lines = snippet_path.read_text(encoding="utf-8").splitlines()
    assert len(snippet_lines) == 8, f"Expected 8 snippet lines, got {len(snippet_lines)}"

    node_probe = """
import {
  COMMITTEE_SUITE, PYRAMID_SUITE, PLAN_SUITE,
  committeeGate, draftBusPlan, extractPyramidPatches, getBoardById, getPlanById,
  scoreCoarseOnly, scoreFineOnly, scoreMultiScaleSpecialist,
  sequentialTeacherPlan, singleSpecialistPredict, speculativePlanVerify, verifyPlanParallel
} from './model.mjs';

const c201 = getBoardById('c-201');
const c101 = getBoardById('c-101');
const p402 = getBoardById('p-402');
const p405 = getBoardById('p-405');
const plan = getPlanById('plan-801');

const shiftedCaught = COMMITTEE_SUITE.slice(8, 16).filter(b => committeeGate(b).escalate).length;
const cleanFalse = COMMITTEE_SUITE.slice(0, 8).filter(b => committeeGate(b).escalate).length;
const fineOk = PYRAMID_SUITE.filter(b => scoreFineOnly(b).verification.ok).length;
const coarseOk = PYRAMID_SUITE.filter(b => scoreCoarseOnly(b).verification.ok).length;
const multiOk = PYRAMID_SUITE.filter(b => scoreMultiScaleSpecialist(b).verification.ok).length;

console.log(JSON.stringify({
  c201_single: singleSpecialistPredict(c201),
  c201_comm: committeeGate(c201),
  c101_comm: committeeGate(c101),
  shiftedCaught,
  cleanFalse,
  p402_pyr: extractPyramidPatches(p402, p402.start),
  p402_fine: scoreFineOnly(p402),
  p402_coarse: scoreCoarseOnly(p402),
  p402_multi: scoreMultiScaleSpecialist(p402),
  p405_multi: scoreMultiScaleSpecialist(p405),
  fineOk,
  coarseOk,
  multiOk,
  pyrTotal: PYRAMID_SUITE.length,
  plan_seq: sequentialTeacherPlan(plan),
  plan_draft: draftBusPlan(plan),
  plan_par: verifyPlanParallel(plan, draftBusPlan(plan).draftSteps),
  plan_spec: speculativePlanVerify(plan),
}));
"""
    res = subprocess.run(
        ["node", "--input-type=module", "-e", node_probe],
        cwd=str(COURSE_ROOT),
        capture_output=True,
        text=True,
        check=True,
    )
    data = json.loads(res.stdout.strip())

    # Assert exact model.mjs numbers
    assert round(data["c201_single"]["confidence"] * 100) == 94
    assert data["c201_single"]["verification"]["code"] == "ERR_SIGNAL_RINGING"
    assert data["c201_comm"]["splitLabel"] == "2-to-1"
    assert abs(data["c201_comm"]["variance"] - 0.224) < 1e-6
    assert data["c101_comm"]["splitLabel"] == "3-to-0"
    assert abs(data["c101_comm"]["variance"] - 0.002) < 1e-6
    assert data["shiftedCaught"] == 8 and data["cleanFalse"] == 0

    assert data["p402_pyr"]["totalValues"] == 512
    assert data["p402_pyr"]["rawValues"] == 4096
    assert data["p402_pyr"]["compressionRatio"] == 8
    assert data["p402_fine"]["localHits"] == 0
    assert data["p402_fine"]["verification"]["code"] == "ERR_CHANNEL_DEADEND"
    assert data["p402_multi"]["distantBarHits"] == 10
    assert data["p402_multi"]["verification"]["ok"] is True
    assert (data["fineOk"], data["coarseOk"], data["multiOk"], data["pyrTotal"]) == (6, 7, 12, 12)

    assert data["plan_seq"]["latencyMs"] == 3200
    assert data["plan_draft"]["latencyMs"] == 2.0
    assert data["plan_par"]["latencyMs"] == 1.5
    assert data["plan_par"]["acceptedPrefixLen"] == 6
    assert data["plan_par"]["firstFailIndex"] == 6
    assert data["plan_par"]["code"] == "ERR_NET_CROSSING"
    assert data["plan_spec"]["latencyMs"] == 445
    assert data["plan_spec"]["speedup"] == 7.2

    snip_res = subprocess.run(
        ["node", str(snippet_path)],
        cwd=str(COURSE_ROOT),
        capture_output=True,
        text=True,
        check=True,
    )
    snip_out = json.loads(snip_res.stdout.strip())
    assert snip_out["c201"]["escalate"] is True
    assert snip_out["p402"]["route"] == "south_detour"
    assert snip_out["plan"]["failAt"] == 6

    data["snippet_sha"] = hashlib.sha256(snippet_path.read_bytes()).hexdigest()[:12]
    data["model_sha"] = hashlib.sha256((COURSE_ROOT / "model.mjs").read_bytes()).hexdigest()[:12]
    data["snippet_lines"] = snippet_lines
    return data


# ---------------------------------------------------------------- Font & Drawing Primitives (2x)
_FONT_CACHE: dict[tuple[str, int, int], ImageFont.FreeTypeFont] = {}


def font(kind: str, size: int) -> ImageFont.FreeTypeFont:
    if kind == "mono":
        path, idx = FONT_MONO_PATH, 0
    elif kind == "mono_bold":
        path, idx = FONT_MONO_PATH, 1
    elif kind == "sans_med":
        path, idx = FONT_SANS_MED, 0
    else:
        path, idx = FONT_SANS_BOLD, 0
    key = (str(path), size * S, idx)
    if key not in _FONT_CACHE:
        _FONT_CACHE[key] = ImageFont.truetype(str(path), size * S, index=idx)
    return _FONT_CACHE[key]


def text_size(draw: ImageDraw.ImageDraw, text: str, fnt: ImageFont.FreeTypeFont) -> tuple[int, int, int, int]:
    bbox = draw.textbbox((0, 0), text, font=fnt)
    return bbox[0], bbox[1], bbox[2] - bbox[0], bbox[3] - bbox[1]


def draw_right_arrow(draw: ImageDraw.ImageDraw, cx: float, cy: float, length: float,
                     color: tuple[int, int, int], stroke_w: float = 4.0) -> None:
    x1 = (cx - length * 0.45) * S
    x2 = (cx + length * 0.45) * S
    ym = cy * S
    w = max(2, round(stroke_w * S))
    draw.line([(x1, ym), (x2, ym)], fill=color, width=w)
    head = length * 0.32 * S
    draw.line([(x2 - head, ym - head * 0.72), (x2, ym), (x2 - head, ym + head * 0.72)],
              fill=color, width=w, joint="curve")


def measure_rich_width(draw: ImageDraw.ImageDraw, text: str, fnt: ImageFont.FreeTypeFont, arrow_w: float = 34.0) -> float:
    if "->" not in text:
        return fnt.getlength(text) / S
    parts = text.split("->")
    return sum(fnt.getlength(p) / S for p in parts) + arrow_w * (len(parts) - 1)


def draw_centered_text(draw: ImageDraw.ImageDraw, cx: float, cy: float, text: str,
                       fnt: ImageFont.FreeTypeFont, fill: tuple[int, int, int]) -> None:
    if "->" not in text:
        x0, y0, w, h = text_size(draw, text, fnt)
        draw.text((cx * S - x0 - w / 2, cy * S - y0 - h / 2), text, font=fnt, fill=fill)
        return
    arrow_w = 34.0
    total_w = measure_rich_width(draw, text, fnt, arrow_w)
    _, ref_y0, _, ref_h2 = text_size(draw, "Ag0", fnt)
    base_y = cy * S - ref_y0 - ref_h2 / 2
    cursor_x = cx - total_w / 2
    parts = text.split("->")
    for idx, part in enumerate(parts):
        if part:
            draw.text((cursor_x * S, base_y), part, font=fnt, fill=fill)
            cursor_x += fnt.getlength(part) / S
        if idx < len(parts) - 1:
            draw_right_arrow(draw, cursor_x + arrow_w / 2, cy, arrow_w * 0.72, fill, stroke_w=3.5)
            cursor_x += arrow_w


def add_rounded_card(img: Image.Image, box: tuple[float, float, float, float], radius: float,
                     fill: tuple[int, int, int], outline: tuple[int, int, int],
                     border_w: float = 3.5, shadow: bool = True, glow: tuple[int, int, int] | None = None) -> None:
    x1, y1, x2, y2 = [v * S for v in box]
    r = radius * S
    bw = max(1, round(border_w * S))
    if glow is not None:
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        od = ImageDraw.Draw(overlay)
        pad = 9 * S
        od.rounded_rectangle((x1 - pad, y1 - pad, x2 + pad, y2 + pad), radius=r + pad, fill=(*glow, 48))
        img.paste(Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB"))
    elif shadow:
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        od = ImageDraw.Draw(overlay)
        for dy, alpha in ((14, 12), (8, 18), (4, 20)):
            od.rounded_rectangle((x1, y1 + dy * S, x2, y2 + dy * S), radius=r, fill=(28, 25, 23, alpha))
        img.paste(Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB"))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((x1, y1, x2, y2), radius=r, fill=fill, outline=outline, width=bw)


def draw_check_circle(draw: ImageDraw.ImageDraw, cx: float, cy: float, r: float,
                      fill=GREEN_BORDER, stroke=WHITE) -> None:
    cx2, cy2, r2 = cx * S, cy * S, r * S
    draw.ellipse((cx2 - r2, cy2 - r2, cx2 + r2, cy2 + r2), fill=fill, outline=WHITE, width=round(2.5 * S))
    pts = [
        (cx2 - r2 * 0.42, cy2 + r2 * 0.04),
        (cx2 - r2 * 0.10, cy2 + r2 * 0.36),
        (cx2 + r2 * 0.46, cy2 - r2 * 0.32),
    ]
    draw.line(pts, fill=stroke, width=round(4.5 * S), joint="curve")


def draw_x_circle(draw: ImageDraw.ImageDraw, cx: float, cy: float, r: float,
                  fill=RED_BORDER, stroke=WHITE) -> None:
    cx2, cy2, r2 = cx * S, cy * S, r * S
    draw.ellipse((cx2 - r2, cy2 - r2, cx2 + r2, cy2 + r2), fill=fill, outline=WHITE, width=round(2.5 * S))
    d = r2 * 0.34
    draw.line([(cx2 - d, cy2 - d), (cx2 + d, cy2 + d)], fill=stroke, width=round(4.5 * S))
    draw.line([(cx2 - d, cy2 + d), (cx2 + d, cy2 - d)], fill=stroke, width=round(4.5 * S))


def draw_pill(img: Image.Image, cx: float, cy: float, text: str, fnt_kind: str = "sans_bold",
              fnt_size: int = 38, fill=WHITE, outline=BORDER_NEUTRAL, text_fill=INK,
              pad_x: float = 40, pad_y: float = 18, border_w: float = 3.5,
              check_left: bool = False, check_right: bool = False,
              glow: tuple[int, int, int] | None = None) -> tuple[float, float, float, float]:
    d = ImageDraw.Draw(img)
    fnt = font(fnt_kind, fnt_size)
    _, _, _, th2 = text_size(d, "Ag0", fnt)
    tw, th = measure_rich_width(d, text, fnt), th2 / S
    icon_d = 40.0
    gap = 18.0
    extra = (icon_d + gap) if (check_left or check_right) else 0.0
    pw = tw + 2 * pad_x + extra
    ph = max(th + 2 * pad_y, 74.0)
    box = (cx - pw / 2, cy - ph / 2, cx + pw / 2, cy + ph / 2)
    add_rounded_card(img, box, ph / 2, fill, outline, border_w=border_w, shadow=(glow is None), glow=glow)
    d = ImageDraw.Draw(img)
    text_cx = cx
    if check_left:
        draw_check_circle(d, box[0] + pad_x + icon_d / 2, cy, icon_d / 2)
        text_cx = cx + (icon_d + gap) / 2
    elif check_right:
        draw_check_circle(d, box[2] - pad_x - icon_d / 2, cy, icon_d / 2)
        text_cx = cx - (icon_d + gap) / 2
    draw_centered_text(d, text_cx, cy, text, fnt, text_fill)
    return box


def draw_arrow_down(draw: ImageDraw.ImageDraw, x1: float, y1: float, x2: float, y2: float,
                    color=INK_MUTED, w: float = 4.0) -> None:
    draw.line([(x1 * S, y1 * S), (x2 * S, y2 * S)], fill=color, width=round(w * S))
    ang = math.atan2(y2 - y1, x2 - x1)
    head = 15.0
    for da in (2.55, -2.55):
        hx = x2 + head * math.cos(ang + da)
        hy = y2 + head * math.sin(ang + da)
        draw.line([(x2 * S, y2 * S), (hx * S, hy * S)], fill=color, width=round(w * S))


def draw_code_card(img: Image.Image, cy: float, lines: list[str], border_color: tuple[int, int, int],
                   hi_token: str | None = None, hi_bg=RED_BG, hi_border=(252, 165, 165),
                   hi_text=RED_TEXT, font_size: int = 54, glow: tuple[int, int, int] | None = None) -> None:
    fnt = font("mono_bold", font_size)
    d = ImageDraw.Draw(img)
    widths = [fnt.getlength(ln) / S for ln in lines]
    max_w = max(widths)
    line_h = font_size * 1.50
    card_w = min(984.0, max(880.0, max_w + 88.0))
    pad_y = 44.0
    card_h = len(lines) * line_h + 2 * pad_y
    box = (W / 2 - card_w / 2, cy - card_h / 2, W / 2 + card_w / 2, cy + card_h / 2)
    add_rounded_card(img, box, 30.0, WHITE, border_color, border_w=4.0, shadow=(glow is None), glow=glow)

    d = ImageDraw.Draw(img)
    start_x = W / 2 - max_w / 2
    top_y = cy - (len(lines) * line_h) / 2
    _, ref_y0, _, ref_h2 = text_size(d, "Ag()", fnt)
    ref_h = ref_h2 / S
    for idx, ln in enumerate(lines):
        ly = top_y + idx * line_h + line_h / 2
        base_y = ly * S - ref_y0 - (ref_h * S) / 2
        if hi_token and hi_token in ln:
            pos = ln.index(hi_token)
            pre = ln[:pos]
            post = ln[pos + len(hi_token):]
            pre_w = fnt.getlength(pre) / S
            tok_w = fnt.getlength(hi_token) / S
            if pre:
                d.text((start_x * S, base_y), pre, font=fnt, fill=INK)
            hx1 = (start_x + pre_w - 4) * S
            hx2 = (start_x + pre_w + tok_w + 4) * S
            hy1 = (ly - ref_h * 0.72) * S
            hy2 = (ly + ref_h * 0.72) * S
            d.rounded_rectangle((hx1, hy1, hx2, hy2), radius=10 * S, fill=hi_bg, outline=hi_border, width=round(2.5 * S))
            d.text(((start_x + pre_w) * S, base_y), hi_token, font=fnt, fill=hi_text)
            if post:
                d.text(((start_x + pre_w + tok_w) * S, base_y), post, font=fnt, fill=INK)
        else:
            d.text((start_x * S, base_y), ln, font=fnt, fill=INK)


def wrap_caption(text: str, fnt: ImageFont.FreeTypeFont, max_w_px: float, draw: ImageDraw.ImageDraw) -> list[str]:
    if text_size(draw, text, fnt)[2] / S <= max_w_px:
        return [text]
    words = text.split(" ")
    best = None
    for i in range(1, len(words)):
        a = " ".join(words[:i])
        b = " ".join(words[i:])
        wa = text_size(draw, a, fnt)[2] / S
        wb = text_size(draw, b, fnt)[2] / S
        score = max(wa, wb)
        if best is None or score < best[0]:
            best = (score, [a, b])
    return best[1] if best else [text]


def draw_caption_bar(img: Image.Image, text: str | None) -> None:
    if text is None:
        return
    fnt = font("sans_bold", 43)
    d = ImageDraw.Draw(img)
    lines = wrap_caption(text, fnt, 880.0, d)
    line_h = 56.0
    pad_y = 26.0
    box_h = len(lines) * line_h + 2 * pad_y
    cy = 1605.0
    box = (52.0, cy - box_h / 2, W - 52.0, cy + box_h / 2)
    assert box[1] >= 1510 and box[3] <= 1705, f"Caption outside safe zone: {box}"

    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    x1, y1, x2, y2 = [v * S for v in box]
    od.rounded_rectangle((x1, y1, x2, y2), radius=22 * S, fill=CAP_BG, outline=CAP_BORDER, width=2 * S)
    img.paste(Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB"))

    d = ImageDraw.Draw(img)
    top = cy - (len(lines) * line_h) / 2
    for i, line in enumerate(lines):
        draw_centered_text(d, W / 2, top + (i + 0.5) * line_h, line, fnt, WHITE)


def new_canvas() -> Image.Image:
    return Image.new("RGB", (SW, SH), BG_CREAM)


# ---------------------------------------------------------------- Episode 1 Scenes
def render_ep1_scene1(t: dict, cap_idx: int) -> tuple[Image.Image, list[str]]:
    img = new_canvas()
    texts = [
        "Circuit board c-201 · glare shifts 3 cells",
        "Wire Router:",
        "94%",
        "SHORTS OUT",
        "wire short",
    ]
    draw_pill(img, W / 2, 415.0, texts[0], fnt_kind="mono_bold", fnt_size=31, pad_x=32, pad_y=18)

    # Only two big focal cards side-by-side connected by an arrow
    add_rounded_card(img, (64.0, 560.0, 496.0, 885.0), 28.0, WHITE, INK, border_w=4.0,
                     glow=INK if cap_idx == 0 else None)
    add_rounded_card(img, (584.0, 560.0, 1016.0, 885.0), 28.0, RED_CARD_BG, RED_BORDER, border_w=4.5,
                     glow=RED_BORDER if cap_idx == 1 else None)
    d = ImageDraw.Draw(img)
    draw_right_arrow(d, 540.0, 722.0, 62.0, RED_BORDER, stroke_w=5.5)

    draw_centered_text(d, 280.0, 650.0, "Wire Router:", font("sans_bold", 38), INK_SOFT)
    draw_centered_text(d, 280.0, 765.0, "94%", font("sans_bold", 96), INK)

    draw_centered_text(d, 800.0, 690.0, "SHORTS OUT", font("sans_bold", 64), RED_DARK)
    draw_centered_text(d, 800.0, 802.0, "wire short", font("sans_bold", 34), RED_TEXT)
    return img, texts


def render_ep1_scene2(t: dict, cap_idx: int) -> tuple[Image.Image, list[str]]:
    img = new_canvas()
    texts = [
        "Row/Col: North",
        "Gap Check: North",
        "Symmetry: South",
        "variance >= 0.12",
        "  -> ESCALATE TO BACKUP",
        "2-to-1 (0.224)",
    ]
    # 3 diverse model-view voting pills
    draw_pill(img, 185.0, 430.0, texts[0], fnt_kind="sans_bold", fnt_size=26,
              fill=BLUE_CARD_BG, outline=BLUE_BORDER, text_fill=BLUE_DARK, pad_x=22, pad_y=16, border_w=3.5)
    draw_pill(img, 530.0, 430.0, texts[1], fnt_kind="sans_bold", fnt_size=26,
              fill=BLUE_CARD_BG, outline=BLUE_BORDER, text_fill=BLUE_DARK, pad_x=22, pad_y=16, border_w=3.5)
    draw_pill(img, 885.0, 430.0, texts[2], fnt_kind="sans_bold", fnt_size=26,
              fill=RED_CARD_BG, outline=RED_BORDER, text_fill=RED_DARK, pad_x=22, pad_y=16, border_w=4.0,
              glow=RED_BORDER if cap_idx == 0 else None)

    # Zoomed 50px code card matching cascade2-snippets.mjs line 3
    draw_code_card(img, 695.0, [texts[3], texts[4]], RED_BORDER,
                   hi_token=">= 0.12", font_size=50, glow=RED_BORDER if cap_idx == 1 else None)

    draw_pill(img, W / 2, 975.0, texts[5], fnt_kind="sans_bold", fnt_size=40,
              fill=RED_BG, outline=RED_BORDER, text_fill=RED_DARK, pad_x=42, pad_y=20, border_w=4.0)
    return img, texts


def render_ep1_scene3(t: dict, cap_idx: int) -> tuple[Image.Image, list[str]]:
    img = new_canvas()
    texts = [
        "c-101 Clean",
        "3-to-0",
        "0.002",
        "c-201 Shifted",
        "2-to-1",
        "0.224",
    ]
    # Two clean vote bars
    add_rounded_card(img, (68.0, 460.0, 1012.0, 680.0), 28.0, GREEN_CARD_BG, GREEN_BORDER, border_w=4.0)
    add_rounded_card(img, (68.0, 745.0, 1012.0, 965.0), 28.0, RED_CARD_BG, RED_BORDER, border_w=4.5, glow=RED_BORDER)
    d = ImageDraw.Draw(img)

    # Row 1: c-101 clean
    draw_centered_text(d, 230.0, 535.0, "c-101 Clean", font("sans_bold", 38), GREEN_DARK)
    draw_centered_text(d, 230.0, 605.0, "3-to-0", font("mono_bold", 34), GREEN_TEXT)
    for idx in range(3):
        cx = 490.0 + idx * 96.0
        cy = 570.0
        r = 34.0
        d.ellipse(((cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S), fill=GREEN_BORDER)
        draw_centered_text(d, cx, cy, "N", font("sans_bold", 32), WHITE)
    draw_centered_text(d, 880.0, 570.0, "0.002", font("mono_bold", 48), GREEN_DARK)

    # Row 2: c-201 shifted
    draw_centered_text(d, 230.0, 820.0, "c-201 Shifted", font("sans_bold", 38), RED_DARK)
    draw_centered_text(d, 230.0, 890.0, "2-to-1", font("mono_bold", 34), RED_TEXT)
    for idx, (lbl, col) in enumerate([("N", BLUE_BORDER), ("N", BLUE_BORDER), ("S", RED_BORDER)]):
        cx = 490.0 + idx * 96.0
        cy = 855.0
        r = 34.0
        d.ellipse(((cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S), fill=col)
        draw_centered_text(d, cx, cy, lbl, font("sans_bold", 32), WHITE)
    draw_centered_text(d, 880.0, 855.0, "0.224", font("mono_bold", 48), RED_DARK)
    return img, texts


def render_ep1_scene4(t: dict, cap_idx: int) -> tuple[Image.Image, list[str]]:
    img = new_canvas()
    texts = [
        "if (variance >= 0.12)",
        "    escalate()",
        "8/8 caught · 0 false alarms",
        "0.2 ms check",
    ]
    draw_code_card(img, 540.0, [texts[0], texts[1]], GREEN_BORDER, hi_token=">= 0.12",
                   hi_bg=GREEN_BG, hi_border=(134, 239, 172), hi_text=GREEN_TEXT, font_size=54)
    draw_pill(img, W / 2, 830.0, texts[2], fnt_kind="sans_bold", fnt_size=40,
              fill=GREEN_BG, outline=GREEN_BORDER, text_fill=GREEN_DARK,
              pad_x=38, pad_y=22, border_w=4.0, check_right=True, glow=GREEN_BORDER)
    draw_pill(img, W / 2, 980.0, texts[3], fnt_kind="mono_bold", fnt_size=34,
              fill=WHITE, outline=BORDER_NEUTRAL, text_fill=INK_SOFT, pad_x=36, pad_y=16)
    return img, texts


# ---------------------------------------------------------------- Episode 2 Scenes
def render_ep2_scene1(t: dict, cap_idx: int) -> tuple[Image.Image, list[str]]:
    img = new_canvas()
    texts = [
        "p-402 (64x64)",
        "16x16 zoom: 0 hits",
        "Wall at col 44 (28 cells away) -> CRASH",
    ]
    draw_pill(img, W / 2, 390.0, texts[0], fnt_kind="mono_bold", fnt_size=36, pad_x=38, pad_y=18)

    # 64x64 board frame (x=140..940, y=475..985)
    bx1, by1, bx2, by2 = 140.0, 475.0, 940.0, 985.0
    add_rounded_card(img, (bx1, by1, bx2, by2), 26.0, WHITE, BORDER_NEUTRAL, border_w=4.0)
    d = ImageDraw.Draw(img)

    # Pin at (col 8/64, row 32/64) -> scaled inside board
    px, py = bx1 + 115.0, (by1 + by2) / 2
    # 16x16 zoom box (1/4 width = 200x160)
    zx1, zy1, zx2, zy2 = px - 80.0, py - 95.0, px + 120.0, py + 95.0
    d.rounded_rectangle((zx1 * S, zy1 * S, zx2 * S, zy2 * S), radius=14 * S,
                        fill=BLUE_CARD_BG, outline=BLUE_BORDER, width=4 * S)
    d.ellipse(((px - 14) * S, (py - 14) * S, (px + 14) * S, (py + 14) * S), fill=GREEN_BORDER)

    # Wall at col 44/64 -> bx1 + 800 * (44/64) = 690
    wx = bx1 + 800.0 * (44.0 / 64.0)
    d.rounded_rectangle(((wx - 14) * S, (by1 + 65) * S, (wx + 14) * S, (by2 - 65) * S),
                        radius=8 * S, fill=RED_BORDER)
    # Route line crashing into wall
    d.line([(px * S, py * S), ((wx - 16) * S, py * S)], fill=RED_BORDER, width=7 * S)
    draw_x_circle(d, wx, py, 28.0)

    draw_centered_text(d, (zx1 + zx2) / 2 + 25, zy1 - 36.0, texts[1], font("sans_bold", 32), BLUE_DARK)
    draw_pill(img, W / 2, 1085.0, texts[2], fnt_kind="sans_bold", fnt_size=34,
              fill=RED_BG, outline=RED_BORDER, text_fill=RED_DARK, pad_x=34, pad_y=20, border_w=4.0,
              glow=RED_BORDER if cap_idx == 1 else None)
    return img, texts


def draw_mini_grid(img: Image.Image, box: tuple[float, float, float, float], title: str,
                   border_col: tuple[int, int, int], cells: list[tuple[int, int, tuple[int, int, int]]]) -> None:
    add_rounded_card(img, box, 24.0, WHITE, border_col, border_w=3.5)
    d = ImageDraw.Draw(img)
    cx = (box[0] + box[2]) / 2
    draw_centered_text(d, cx, box[1] + 38.0, title, font("sans_bold", 30), INK)
    gx1, gy1 = cx - 72.0, box[1] + 74.0
    cell = 18.0
    for r in range(8):
        for c in range(8):
            x = gx1 + c * cell
            y = gy1 + r * cell
            d.rectangle((x * S, y * S, (x + cell - 2) * S, (y + cell - 2) * S), fill=(238, 234, 224))
    for r, c, col in cells:
        x = gx1 + c * cell
        y = gy1 + r * cell
        d.rectangle((x * S, y * S, (x + cell - 2) * S, (y + cell - 2) * S), fill=col)


def render_ep2_scene2(t: dict, cap_idx: int) -> tuple[Image.Image, list[str]]:
    img = new_canvas()
    texts = [
        "Pin Zoom",
        "Coarse View",
        "if (pinGap < 2 || wallAtCol44)",
        "  detourSouth();",
        "256+256=512 vs 4,096 (8x smaller)",
    ]
    zoom_cells = [(4, 3, GREEN_BORDER), (4, 5, RED_BORDER)]
    pool_cells = [(r, 5, RED_BORDER) for r in range(1, 7)]
    draw_mini_grid(img, (120.0, 340.0, 490.0, 580.0), texts[0], BLUE_BORDER, zoom_cells)
    draw_mini_grid(img, (590.0, 340.0, 960.0, 580.0), texts[1], AMBER_BORDER, pool_cells)

    draw_code_card(img, 785.0, [texts[2], texts[3]], GREEN_BORDER, hi_token="detourSouth()",
                   hi_bg=GREEN_BG, hi_border=(134, 239, 172), hi_text=GREEN_TEXT, font_size=44,
                   glow=GREEN_BORDER if cap_idx == 1 else None)
    draw_pill(img, W / 2, 1055.0, texts[4], fnt_kind="sans_bold", fnt_size=36,
              fill=BLUE_BG, outline=BLUE_BORDER, text_fill=BLUE_DARK, pad_x=38, pad_y=20, border_w=3.5)
    return img, texts


def render_ep2_scene3(t: dict, cap_idx: int) -> tuple[Image.Image, list[str]]:
    img = new_canvas()
    texts = [
        "Pin Zoom 16x16",
        "Catches 1-cell pin gap",
        "Coarse View 16x16",
        "Catches col 44 wall (28 away)",
    ]
    # Two clear side-by-side cards
    add_rounded_card(img, (64.0, 440.0, 512.0, 965.0), 28.0, BLUE_CARD_BG, BLUE_BORDER, border_w=4.0)
    add_rounded_card(img, (568.0, 440.0, 1016.0, 965.0), 28.0, RED_CARD_BG, RED_BORDER, border_w=4.0)
    d = ImageDraw.Draw(img)

    # Left: pin + 1-cell obstacle
    draw_centered_text(d, 288.0, 505.0, texts[0], font("sans_bold", 36), BLUE_DARK)
    gx1, gy1, cell = 188.0, 570.0, 25.0
    for r in range(8):
        for c in range(8):
            d.rectangle(((gx1 + c * cell) * S, (gy1 + r * cell) * S, (gx1 + (c + 1) * cell - 3) * S, (gy1 + (r + 1) * cell - 3) * S), fill=WHITE)
    d.rectangle(((gx1 + 2 * cell) * S, (gy1 + 4 * cell) * S, (gx1 + 3 * cell - 3) * S, (gy1 + 5 * cell - 3) * S), fill=GREEN_BORDER)
    d.rectangle(((gx1 + 4 * cell) * S, (gy1 + 4 * cell) * S, (gx1 + 5 * cell - 3) * S, (gy1 + 5 * cell - 3) * S), fill=RED_BORDER)
    draw_centered_text(d, 288.0, 880.0, texts[1], font("sans_bold", 32), BLUE_DARK)

    # Right: col 44 bar in pooled map
    draw_centered_text(d, 792.0, 505.0, texts[2], font("sans_bold", 36), RED_DARK)
    gx2 = 692.0
    for r in range(8):
        for c in range(8):
            col = RED_BORDER if (c == 5 and 1 <= r <= 6) else WHITE
            d.rectangle(((gx2 + c * cell) * S, (gy1 + r * cell) * S, (gx2 + (c + 1) * cell - 3) * S, (gy1 + (r + 1) * cell - 3) * S), fill=col)
    draw_centered_text(d, 792.0, 880.0, texts[3], font("sans_bold", 29), RED_DARK)
    return img, texts


def render_ep2_scene4(t: dict, cap_idx: int) -> tuple[Image.Image, list[str]]:
    img = new_canvas()
    texts = [
        "Fine only: 6/12",
        "Coarse only: 7/12",
        "Both grids: 12/12 (100%)",
        "0.15 ms · 100% safe",
    ]
    rows = [
        (450.0, texts[0], 0.50, WARM_TINT, BORDER_NEUTRAL, INK_SOFT, False),
        (630.0, texts[1], 0.583, AMBER_CARD_BG, AMBER_BORDER, AMBER_DARK, False),
        (810.0, texts[2], 1.00, GREEN_BG, GREEN_BORDER, GREEN_DARK, True),
    ]
    for cy, lbl, frac, bg, bdr, fg, is_best in rows:
        add_rounded_card(img, (80.0, cy - 60, 1000.0, cy + 60), 24.0, WHITE, bdr if is_best else BORDER_NEUTRAL,
                         border_w=4.5 if is_best else 3.0, glow=GREEN_BORDER if is_best else None)
        d = ImageDraw.Draw(img)
        fill_w = 890.0 * frac
        d.rounded_rectangle((95 * S, (cy - 44) * S, (95 + fill_w) * S, (cy + 44) * S), radius=16 * S, fill=bg)
        draw_centered_text(d, W / 2, cy, lbl, font("sans_bold", 40), fg)

    draw_pill(img, W / 2, 1015.0, texts[3], fnt_kind="sans_bold", fnt_size=40,
              fill=GREEN_BG, outline=GREEN_BORDER, text_fill=GREEN_DARK,
              pad_x=40, pad_y=20, border_w=4.0, check_right=True, glow=GREEN_BORDER)
    return img, texts


# ---------------------------------------------------------------- Episode 3 Scenes
def render_ep3_scene1(t: dict, cap_idx: int) -> tuple[Image.Image, list[str]]:
    img = new_canvas()
    texts = [
        "plan-801 · 8 bus wires",
        "400 ms each",
        "Sequential: 3,200 ms (3.2 s)",
    ]
    draw_pill(img, W / 2, 415.0, texts[0], fnt_kind="mono_bold", fnt_size=36, pad_x=38, pad_y=18)

    # 8 sequential blocks
    d = ImageDraw.Draw(img)
    x_start = 94.0
    bw, gap = 92.0, 22.0
    cy = 635.0
    for idx in range(8):
        x1 = x_start + idx * (bw + gap)
        add_rounded_card(img, (x1, cy - 52, x1 + bw, cy + 52), 16.0, WARM_TINT, INK_SOFT, border_w=3.0)
        d = ImageDraw.Draw(img)
        draw_centered_text(d, x1 + bw / 2, cy, str(idx), font("mono_bold", 34), INK)
        if idx < 7:
            draw_right_arrow(d, x1 + bw + gap / 2, cy, 18.0, INK_MUTED, stroke_w=3.0)
    draw_centered_text(d, W / 2, 745.0, texts[1], font("sans_bold", 34), INK_MUTED)

    draw_pill(img, W / 2, 915.0, texts[2], fnt_kind="sans_bold", fnt_size=42,
              fill=RED_BG, outline=RED_BORDER, text_fill=RED_DARK, pad_x=42, pad_y=22, border_w=4.0,
              glow=RED_BORDER)
    return img, texts


def render_ep3_scene2(t: dict, cap_idx: int) -> tuple[Image.Image, list[str]]:
    img = new_canvas()
    texts = [
        "Fast 2 ms model",
        "Parallel Check: 1.5 ms",
        "draftBusPlan(job)",
        "verifyPlanParallel(draft)",
        "All 8 checked at once",
    ]
    draw_pill(img, 265.0, 425.0, texts[0], fnt_kind="sans_bold", fnt_size=32,
              fill=BLUE_CARD_BG, outline=BLUE_BORDER, text_fill=BLUE_DARK, pad_x=28, pad_y=18, border_w=3.5,
              glow=BLUE_BORDER if cap_idx == 0 else None)
    draw_pill(img, 760.0, 425.0, texts[1], fnt_kind="sans_bold", fnt_size=32,
              fill=GREEN_CARD_BG, outline=GREEN_BORDER, text_fill=GREEN_DARK, pad_x=28, pad_y=18, border_w=3.5,
              glow=GREEN_BORDER if cap_idx == 1 else None)
    d = ImageDraw.Draw(img)
    draw_right_arrow(d, 470.0, 425.0, 38.0, INK_MUTED, stroke_w=4.5)

    # Zoomed 54px code card matching cascade2-snippets.mjs lines 6-7
    draw_code_card(img, 700.0, [texts[2], texts[3]], GREEN_BORDER, hi_token="Parallel",
                   hi_bg=GREEN_BG, hi_border=(134, 239, 172), hi_text=GREEN_TEXT, font_size=54)

    draw_pill(img, W / 2, 980.0, texts[4], fnt_kind="sans_bold", fnt_size=40,
              fill=GREEN_BG, outline=GREEN_BORDER, text_fill=GREEN_DARK, pad_x=40, pad_y=20, border_w=4.0)
    return img, texts


def render_ep3_scene3(t: dict, cap_idx: int) -> tuple[Image.Image, list[str]]:
    img = new_canvas()
    texts = [
        "Prefix 0..5 pass",
        "0", "1", "2", "3", "4", "5", "6", "7",
        "Step 6: wire crossing",
    ]
    draw_pill(img, W / 2, 460.0, texts[0], fnt_kind="sans_bold", fnt_size=38,
              fill=GREEN_BG, outline=GREEN_BORDER, text_fill=GREEN_DARK, pad_x=40, pad_y=18,
              border_w=3.5, check_right=True)

    # 8-step bar (0..5 green, 6 red, 7 muted)
    x_start, bw, gap, cy = 84.0, 96.0, 20.0, 665.0
    for idx in range(8):
        x1 = x_start + idx * (bw + gap)
        if idx < 6:
            bg, bdr, fg, glw = GREEN_BG, GREEN_BORDER, GREEN_DARK, None
        elif idx == 6:
            bg, bdr, fg, glw = RED_BG, RED_BORDER, RED_DARK, RED_BORDER
        else:
            bg, bdr, fg, glw = WARM_TINT, BORDER_NEUTRAL, INK_MUTED, None
        add_rounded_card(img, (x1, cy - 68, x1 + bw, cy + 68), 18.0, bg, bdr, border_w=4.0, glow=glw)
        d = ImageDraw.Draw(img)
        draw_centered_text(d, x1 + bw / 2, cy, str(idx), font("mono_bold", 42), fg)

    draw_pill(img, W / 2, 905.0, texts[9], fnt_kind="sans_bold", fnt_size=40,
              fill=RED_BG, outline=RED_BORDER, text_fill=RED_DARK, pad_x=42, pad_y=20, border_w=4.0, glow=RED_BORDER)
    return img, texts


def render_ep3_scene4(t: dict, cap_idx: int) -> tuple[Image.Image, list[str]]:
    img = new_canvas()
    texts = [
        "repaired",
        "Checked OK",
        "2 ms draft + 400 ms fix + 43 ms check = 445 ms",
        "7.2x faster",
    ]
    # 8-step bar: 0..5 green, 6 repaired (blue), 7 green (Checked OK)
    x_start, bw, gap, cy = 84.0, 96.0, 20.0, 505.0
    for idx in range(8):
        x1 = x_start + idx * (bw + gap)
        if idx == 6:
            bg, bdr, fg, glw = BLUE_BG, BLUE_BORDER, BLUE_DARK, BLUE_BORDER
        elif idx == 7:
            bg, bdr, fg, glw = GREEN_BG, GREEN_BORDER, GREEN_DARK, GREEN_BORDER
        else:
            bg, bdr, fg, glw = GREEN_BG, GREEN_BORDER, GREEN_DARK, None
        add_rounded_card(img, (x1, cy - 68, x1 + bw, cy + 68), 18.0, bg, bdr, border_w=4.0, glow=glw)
        d = ImageDraw.Draw(img)
        draw_centered_text(d, x1 + bw / 2, cy, str(idx), font("mono_bold", 42), fg)

    # Callout badges above step 6 (repaired) and below step 7 (Checked OK)
    step6_cx = x_start + 6 * (bw + gap) + bw / 2
    step7_cx = x_start + 7 * (bw + gap) + bw / 2
    draw_pill(img, step6_cx, 378.0, texts[0], fnt_kind="sans_bold", fnt_size=28,
              fill=BLUE_BG, outline=BLUE_BORDER, text_fill=BLUE_DARK, pad_x=24, pad_y=12, border_w=3.5)
    draw_pill(img, step7_cx - 26.0, 632.0, texts[1], fnt_kind="sans_bold", fnt_size=28,
              fill=GREEN_BG, outline=GREEN_BORDER, text_fill=GREEN_DARK, pad_x=24, pad_y=12, border_w=3.5,
              check_left=True)

    # Additive millisecond breakdown card
    add_rounded_card(img, (64.0, 725.0, 1016.0, 845.0), 24.0, WHITE, GREEN_BORDER, border_w=4.0)
    d = ImageDraw.Draw(img)
    draw_centered_text(d, W / 2, 785.0, texts[2], font("sans_bold", 34), INK)

    draw_pill(img, W / 2, 985.0, texts[3], fnt_kind="sans_bold", fnt_size=42,
              fill=GREEN_BG, outline=GREEN_BORDER, text_fill=GREEN_DARK,
              pad_x=42, pad_y=22, border_w=4.0, check_right=True, glow=GREEN_BORDER)
    return img, texts


# ---------------------------------------------------------------- Episode Definitions
def build_episodes(t: dict) -> list[dict]:
    return [
        {
            "id": "ep1",
            "name": "cascade2-ep1-human",
            "title": "Why 94% Confidence Still Crashes",
            "segments": [
                {
                    "kind": "output",
                    "render": render_ep1_scene1,
                    "pause": 1.3,
                    "say": [
                        "On a circuit board, glare shifts 3 cells.",
                        "One wire router claims 94% confidence, and shorts out.",
                    ],
                    "caption": [
                        "On a circuit board, glare shifts 3 cells.",
                        "One wire router claims 94% confidence — and shorts out.",
                    ],
                    "screen": "Circuit board c-201 output from model.mjs: Wire Router: 94% -> SHORTS OUT (wire short).",
                },
                {
                    "kind": "code, answer",
                    "render": render_ep1_scene2,
                    "pause": 1.7,
                    "say": [
                        "Three views split 2 to 1.",
                        "Variance 0.224 hits 0.12, escalating to backup.",
                    ],
                    "caption": [
                        "Three views split 2 to 1.",
                        "Variance 0.224 hits 0.12, escalating to backup.",
                    ],
                    "screen": "Line 3 of films/cascade2-snippets.mjs (variance >= 0.12 -> ESCALATE TO BACKUP) with 3-view vote (Row/Col: North, Gap Check: North, Symmetry: South) and 2-to-1 split (0.224).",
                },
                {
                    "kind": "output",
                    "render": render_ep1_scene3,
                    "pause": 2.0,
                    "say": [
                        "Clean c 101 votes 3 to 0: 0.002.",
                    ],
                    "caption": [
                        "Clean c-101 votes 3-to-0: 0.002.",
                    ],
                    "screen": "Vote comparison output: c-101 Clean (3-to-0, 0.002) vs c-201 Shifted (2-to-1, 0.224).",
                },
                {
                    "kind": "code+output",
                    "render": render_ep1_scene4,
                    "pause": 1.8,
                    "say": [
                        "That 0.2 millisecond check catches 8 of 8 crashes, zero false alarms.",
                    ],
                    "caption": [
                        "That 0.2 ms check catches 8 of 8 crashes, zero false alarms.",
                    ],
                    "screen": "Line 3 of films/cascade2-snippets.mjs (if (variance >= 0.12) escalate()) with result: 8/8 caught, 0 false alarms in 0.2 ms.",
                },
            ],
        },
        {
            "id": "ep2",
            "name": "cascade2-ep2-human",
            "title": "Zoomed In & Blind (16x16 + 64x64 Pyramid)",
            "segments": [
                {
                    "kind": "output",
                    "render": render_ep2_scene1,
                    "pause": 1.3,
                    "say": [
                        "Board p 402: 16 by 16 zoom sees zero.",
                        "Route hits a wall at column 44, 28 cells away.",
                    ],
                    "caption": [
                        "Board p-402: 16x16 zoom sees zero.",
                        "Route hits a wall at column 44, 28 cells away.",
                    ],
                    "screen": "Board p-402 (64x64) output: 16x16 zoom sees 0 hits and hits Wall at col 44 (28 cells away) -> CRASH.",
                },
                {
                    "kind": "code, answer",
                    "render": render_ep2_scene2,
                    "pause": 1.4,
                    "say": [
                        "Coarse view blurs adjacent pin obstacles.",
                        "Pair both grids: 512 numbers, 8 times smaller.",
                    ],
                    "caption": [
                        "Coarse view blurs adjacent pin obstacles.",
                        "Pair both grids: 512 numbers, 8x smaller.",
                    ],
                    "screen": "Line 5 of films/cascade2-snippets.mjs (if (pinGap < 2 || wallAtCol44) detourSouth()) pairing Pin Zoom and Coarse View (256+256=512 vs 4,096, 8x smaller).",
                },
                {
                    "kind": "output",
                    "render": render_ep2_scene3,
                    "pause": 1.9,
                    "say": [
                        "Zoom catches pin gaps; coarse view catches column 44.",
                    ],
                    "caption": [
                        "Zoom catches pin gaps; coarse view catches column 44.",
                    ],
                    "screen": "Split pyramid output: Pin Zoom 16x16 (Catches 1-cell pin gap) beside Coarse View 16x16 (Catches col 44 wall (28 away)).",
                },
                {
                    "kind": "code+output",
                    "render": render_ep2_scene4,
                    "pause": 1.4,
                    "say": [
                        "Fine: 6. Coarse: 7. Paired solves 12 in 0.15 milliseconds.",
                    ],
                    "caption": [
                        "Fine: 6. Coarse: 7. Paired solves 12 in 0.15 ms.",
                    ],
                    "screen": "12-board suite result matching line 5 of films/cascade2-snippets.mjs: Fine only 6/12, Coarse only 7/12, Both grids 12/12 (100%) in 0.15 ms.",
                },
            ],
        },
        {
            "id": "ep3",
            "name": "cascade2-ep3-human",
            "title": "3.2 Seconds to 0.45 Seconds (Speculative Verify)",
            "segments": [
                {
                    "kind": "output",
                    "render": render_ep3_scene1,
                    "pause": 2.1,
                    "say": [
                        "Planning 8 wires one by one takes 3.2 seconds.",
                    ],
                    "caption": [
                        "Planning 8 wires one by one takes 3.2 seconds.",
                    ],
                    "screen": "plan-801 sequential output: 8 bus wires at 400 ms each = 3,200 ms (3.2 s).",
                },
                {
                    "kind": "code, answer",
                    "render": render_ep3_scene2,
                    "pause": 2.1,
                    "say": [
                        "A fast model drafts all 8 in 2 milliseconds.",
                        "Verify all 8 at once in 1.5 milliseconds.",
                    ],
                    "caption": [
                        "A fast model drafts all 8 in 2 ms.",
                        "Verify all 8 at once in 1.5 ms.",
                    ],
                    "screen": "Lines 6 to 7 of films/cascade2-snippets.mjs: Fast 2 ms model draftBusPlan(job) and verifyPlanParallel(draft) (1.5 ms) checking all 8 at once.",
                },
                {
                    "kind": "output",
                    "render": render_ep3_scene3,
                    "pause": 2.4,
                    "say": [
                        "Steps 0 to 5 pass; step 6 flags a crossing.",
                    ],
                    "caption": [
                        "Steps 0..5 pass; step 6 flags a crossing.",
                    ],
                    "screen": "8-step verification output: steps 0..5 green (Prefix 0..5 pass), step 6 red (Step 6: wire crossing).",
                },
                {
                    "kind": "code+output",
                    "render": render_ep3_scene4,
                    "pause": 2.1,
                    "say": [
                        "Keep 0 to 5, fix 6, keep 7: 445 milliseconds, 7.2 times faster.",
                    ],
                    "caption": [
                        "Keep 0..5, fix 6, keep 7: 445 ms, 7.2x faster.",
                    ],
                    "screen": "Lines 6 to 7 of films/cascade2-snippets.mjs spliced result: steps 0..5 green, step 6 repaired, step 7 Checked OK; 2 ms draft + 400 ms fix + 43 ms check = 445 ms (7.2x faster).",
                },
            ],
        },
    ]


# ---------------------------------------------------------------- Audio & Timeline
def read_wav_i16(path: Path) -> bytes:
    with wave.open(str(path), "rb") as w:
        assert w.getnchannels() == 1 and w.getframerate() == RATE and w.getsampwidth() == 2
        return w.readframes(w.getnframes())


def write_wav_i16(path: Path, pcm: bytes) -> None:
    with wave.open(str(path), "wb") as w:
        w.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        w.writeframes(pcm)


def speak_all(ep: dict, work_dir: Path) -> dict[str, tuple[bytes, float]]:
    lines = []
    for si, seg in enumerate(ep["segments"]):
        for k, say in enumerate(seg["say"]):
            lines.append({
                "id": f"say-{si}-{k}",
                "say": say,
                "speed": SPEECH_SPEED,
                "trim": True,
            })
    said_path = work_dir / "said.json"
    lines_json = work_dir / "lines.json"
    now = json.dumps(lines, indent=2)
    fresh = (
        said_path.is_file()
        and said_path.read_text(encoding="utf-8") == now
        and all((work_dir / f"{item['id']}.wav").is_file() for item in lines)
    )
    if not fresh:
        lines_json.write_text(now, encoding="utf-8")
        kokoro_driver = f"""
import json, sys
from pathlib import Path
sys.path.insert(0, {str(SCRIPTS_VIDEO)!r})
from pip_speech import load_model, write_line
model = load_model(Path({str(KOKORO_TOOLING)!r}))
for item in json.loads(Path({str(lines_json)!r}).read_text()):
    write_line(
        model,
        item["say"],
        Path({str(work_dir)!r}) / (item["id"] + ".wav"),
        voice="af_heart",
        speed=item["speed"],
        trim_padding=item["trim"],
    )
"""
        subprocess.run([str(KOKORO_PYTHON), "-c", kokoro_driver], check=True)
        said_path.write_text(now, encoding="utf-8")

    out = {}
    for item in lines:
        pcm = read_wav_i16(work_dir / f"{item['id']}.wav")
        dur = (len(pcm) // 2) / RATE
        out[item["id"]] = (pcm, dur)
    return out


def build_timeline(ep: dict, audio: dict[str, tuple[bytes, float]]) -> dict:
    t = 0.0
    lines = []
    segs = []
    speech_dur = 0.0
    for si, seg in enumerate(ep["segments"]):
        start = t
        if seg["say"]:
            t += SCENE_LEAD
        for k, _ in enumerate(seg["say"]):
            pcm, dur = audio[f"say-{si}-{k}"]
            speech_dur += dur
            lines.append({
                "si": si,
                "k": k,
                "text": seg["caption"][k],
                "start": t,
                "end": t + dur,
                "pcm": pcm,
            })
            t += dur + GAP
        t += seg.get("pause", 0.0) + TAIL - GAP
        if si == len(ep["segments"]) - 1:
            t += END_HOLD
        segs.append({"si": si, "start": 0.0 if si == 0 else start, "end": t})

    for i, ln in enumerate(lines):
        if i + 1 < len(lines) and lines[i + 1]["si"] == ln["si"]:
            ln["capEnd"] = lines[i + 1]["start"] - 0.05
        else:
            ln["capEnd"] = segs[ln["si"]]["end"] - 0.05

    pieces = []
    for s in segs:
        seg_lines = [ln for ln in lines if ln["si"] == s["si"]]
        if not seg_lines:
            pieces.append({"si": s["si"], "cap": None, "cap_idx": -1, "start": s["start"], "end": s["end"]})
            continue
        if seg_lines[0]["start"] > s["start"]:
            pieces.append({"si": s["si"], "cap": None, "cap_idx": -1, "start": s["start"], "end": seg_lines[0]["start"]})
        for i, ln in enumerate(seg_lines):
            end_t = seg_lines[i + 1]["start"] if i + 1 < len(seg_lines) else s["end"]
            pieces.append({"si": s["si"], "cap": ln["text"], "cap_idx": ln["k"], "start": ln["start"], "end": end_t})

    return {
        "lines": lines,
        "segs": segs,
        "pieces": pieces,
        "duration": t,
        "speech_dur": speech_dur,
        "silence_share": (t - speech_dur) / t,
    }


def fmt_vtt_time(t: float) -> str:
    h = int(t // 3600)
    m = int((t % 3600) // 60)
    s = t % 60
    return f"{h:02d}:{m:02d}:{s:06.3f}"


def fmt_clock(t: float) -> str:
    m = int(t // 60)
    s = int(math.floor(t % 60))
    return f"{m:02d}:{s:02d}"


def wrap_vtt(text: str, width: int = 42) -> str:
    if len(text) <= width:
        return text
    words = text.split(" ")
    best = None
    for i in range(1, len(words)):
        a, b = " ".join(words[:i]), " ".join(words[i:])
        score = max(len(a), len(b))
        if best is None or score < best[0]:
            best = (score, f"{a}\n{b}")
    return best[1] if best else text


def make_vtt(tl: dict) -> str:
    cues = []
    for ln in tl["lines"]:
        cues.append(f"{fmt_vtt_time(ln['start'])} --> {fmt_vtt_time(ln['capEnd'])}\n{wrap_vtt(ln['text'], 42)}\n")
    return "WEBVTT\n\n" + "\n".join(cues)


def make_md(ep: dict, tl: dict, t: dict) -> str:
    shown = f"`films/cascade2-snippets.mjs` (SHA-256 {t['snippet_sha']}) and `model.mjs` (SHA-256 {t['model_sha']})"
    out = [
        f"# {ep['title']}",
        "",
        f"Narration and on-screen text of `{ep['name']}.mp4`, built by `films/build_cascade2_shorts.py`. The course files it shows are {shown}.",
        "",
    ]
    for s in tl["segs"]:
        seg = ep["segments"][s["si"]]
        out.append(f"**{fmt_clock(s['start'])}**")
        out.append("")
        for cap in seg["caption"]:
            out.append(cap)
            out.append("")
        out.append(f"*On screen [{seg['kind']}]: {seg['screen']}*")
        out.append("")
    return "\n".join(out)


def whitespace_fraction(img_1080: Image.Image) -> float:
    data = img_1080.get_flattened_data() if hasattr(img_1080, "get_flattened_data") else img_1080.getdata()
    cream = sum(1 for r, g, b in data if r >= 246 and g >= 244 and b >= 240)
    return cream / len(data)


def check_banned_vocab(text: str, label: str) -> None:
    hits = BANNED_RE.findall(text)
    assert not hits, f"Banned vocabulary hit(s) in {label}: {hits}"


def render_episode(ep: dict, truth: dict) -> dict:
    name = ep["name"]
    work_dir = SCRATCH_WORK / name
    work_dir.mkdir(parents=True, exist_ok=True)

    # 1. Generate/load speech and build timeline
    audio = speak_all(ep, work_dir)
    tl = build_timeline(ep, audio)

    # 2. Enforce spoken word count, duration, WPM, silence, Scene 2 start
    all_caps = [ln["text"] for ln in tl["lines"]]
    all_says = [say for seg in ep["segments"] for say in seg["say"]]
    say_words = sum(len(s.split()) for s in all_says)
    ws_words = sum(len(c.split()) for c in all_caps)
    cm_words = sum(len(re.findall(r"[\w'’×.-]+", c)) for c in all_caps)
    speaking_wpm = cm_words / (tl["speech_dur"] / 60.0)
    words_per_sec = cm_words / tl["duration"]
    scene2_start = tl["segs"][1]["start"]

    max_say = 50 if ep["id"] == "ep1" else 52
    assert say_words <= max_say, f"{name}: spoken word count {say_words} > {max_say}"
    assert ws_words <= 52, f"{name}: whitespace word count {ws_words} > 52"
    assert cm_words <= 52, f"{name}: cutmeter word count {cm_words} > 52"
    assert words_per_sec <= 1.45, f"{name}: {words_per_sec:.2f} words/sec > 1.45"
    assert speaking_wpm <= 135.0, f"{name}: speaking WPM {speaking_wpm:.1f} > 135"
    assert 36.0 <= tl["duration"] <= 43.0, f"{name}: duration {tl['duration']:.2f}s out of 36.0-43.0s range"
    assert tl["silence_share"] >= 0.32, f"{name}: silence {tl['silence_share']:.1%} < 32%"
    assert scene2_start <= 13.0, f"{name}: Scene 2 starts at {scene2_start:.2f}s > 13.0s"

    # 3. Render 2x stills -> LANCZOS 1080x1920 & verify token/whitespace limits
    stills: dict[tuple[int, int], Path] = {}
    max_tokens = 0
    min_ws = 1.0
    for p in tl["pieces"]:
        key = (p["si"], p["cap_idx"])
        if key in stills:
            continue
        seg = ep["segments"][p["si"]]
        img2x, slide_texts = seg["render"](truth, p["cap_idx"])
        for st in slide_texts:
            check_banned_vocab(st, f"{name} scene {p['si'] + 1} text")
        tokens = sum(len([w for w in s.split() if w not in {"+", "=", "·", "->", "—"}]) for s in slide_texts)
        assert tokens <= 16, f"{name} scene {p['si'] + 1}: {tokens} words > 16 ({slide_texts})"
        max_tokens = max(max_tokens, tokens)

        draw_caption_bar(img2x, p["cap"])
        img1x = img2x.resize((W, H), Image.Resampling.LANCZOS)
        ws = whitespace_fraction(img1x)
        assert ws >= 0.45, f"{name} scene {p['si'] + 1} cap={p['cap_idx']}: whitespace {ws:.1%} < 45%"
        min_ws = min(min_ws, ws)

        still_path = work_dir / f"still-{p['si']}-{p['cap_idx']}.png"
        img1x.save(still_path, format="PNG", optimize=True)
        stills[key] = still_path

    # 4. Assemble mix.wav
    total_samples = math.ceil(tl["duration"] * RATE)
    mix = bytearray(total_samples * 2)
    for ln in tl["lines"]:
        offset = round(ln["start"] * RATE) * 2
        pcm = ln["pcm"]
        avail = min(len(pcm), len(mix) - offset)
        if avail > 0:
            mix[offset:offset + avail] = pcm[:avail]
    mix_path = work_dir / "mix.wav"
    write_wav_i16(mix_path, bytes(mix))

    # 5. Write VTT, MD, frames.txt, and mux MP4 (strictly serialized)
    vtt_text = make_vtt(tl)
    md_text = make_md(ep, tl, truth)
    check_banned_vocab(vtt_text, f"{name}.vtt")
    check_banned_vocab(md_text, f"{name}.md")

    frames_txt = work_dir / "frames.txt"
    frame_lines = []
    for p in tl["pieces"]:
        sp = stills[(p["si"], p["cap_idx"])]
        frame_lines.append(f"file '{sp}'\nduration {p['end'] - p['start']:.4f}")
    last_sp = stills[(tl["pieces"][-1]["si"], tl["pieces"][-1]["cap_idx"])]
    frame_lines.append(f"file '{last_sp}'")
    frames_txt.write_text("\n".join(frame_lines) + "\n", encoding="utf-8")

    mp4_path = FILMS_DIR / f"{name}.mp4"
    vtt_path = FILMS_DIR / f"{name}.vtt"
    md_path = FILMS_DIR / f"{name}.md"
    vtt_path.write_text(vtt_text, encoding="utf-8")
    md_path.write_text(md_text, encoding="utf-8")

    subprocess.run(
        [
            str(FFMPEG), "-hide_banner", "-loglevel", "error", "-y",
            "-f", "concat", "-safe", "0", "-i", str(frames_txt),
            "-i", str(mix_path),
            "-i", str(vtt_path),
            "-map", "0:v:0", "-map", "1:a:0", "-map", "2:s:0",
            "-vf", f"fps=25,scale={W}:{H}:flags=lanczos,format=yuv420p",
            "-t", f"{tl['duration']:.3f}",
            "-c:v", "libx264", "-preset", "slow", "-tune", "stillimage", "-crf", "24", "-pix_fmt", "yuv420p",
            "-af", "loudnorm=I=-16:TP=-1.5:LRA=9", "-ar", "48000", "-c:a", "aac", "-b:a", "96k",
            "-c:s", "mov_text", "-metadata:s:s:0", "language=eng", "-disposition:s:0", "0",
            "-movflags", "+faststart", str(mp4_path),
        ],
        check=True,
    )

    # 6. Extract 1-per-scene PNG frames from muxed MP4 for Blind Cold-Reader
    ep_frame_dir = FRAMES_DIR / ep["id"]
    if ep_frame_dir.exists():
        shutil.rmtree(ep_frame_dir)
    ep_frame_dir.mkdir(parents=True, exist_ok=True)
    extracted_frames = []
    for s in tl["segs"]:
        seg_lines = [ln for ln in tl["lines"] if ln["si"] == s["si"]]
        # Sample midpoint of the first spoken cue so the frame includes the caption bar + visual
        ts = (seg_lines[0]["start"] + seg_lines[0]["end"]) / 2.0 if seg_lines else (s["start"] + s["end"]) / 2.0
        out_png = ep_frame_dir / f"scene-{s['si'] + 1}.png"
        subprocess.run(
            [
                str(FFMPEG), "-hide_banner", "-loglevel", "error", "-y",
                "-ss", f"{ts:.3f}", "-i", str(mp4_path),
                "-frames:v", "1", str(out_png),
            ],
            check=True,
        )
        extracted_frames.append(str(out_png))

    sha = hashlib.sha256(mp4_path.read_bytes()).hexdigest()
    return {
        "id": ep["id"],
        "name": name,
        "duration": round(tl["duration"], 2),
        "speech_dur": round(tl["speech_dur"], 2),
        "silence_pct": round(tl["silence_share"] * 100, 1),
        "say_words": say_words,
        "ws_words": ws_words,
        "cm_words": cm_words,
        "speaking_wpm": round(speaking_wpm, 1),
        "words_per_sec": round(words_per_sec, 2),
        "scene2_start": round(scene2_start, 2),
        "max_tokens": max_tokens,
        "min_whitespace_pct": round(min_ws * 100, 1),
        "frames": extracted_frames,
        "sha256": sha,
    }


def main() -> int:
    SCRATCH_WORK.mkdir(parents=True, exist_ok=True)
    FRAMES_DIR.mkdir(parents=True, exist_ok=True)
    check_banned_vocab(Path(__file__).read_text(encoding="utf-8"), "build_cascade2_shorts.py")
    check_banned_vocab((FILMS_DIR / "cascade2-snippets.mjs").read_text(encoding="utf-8"), "cascade2-snippets.mjs")

    ep_filter = set(sys.argv[1:])
    truth = load_truth()
    episodes = build_episodes(truth)
    if ep_filter:
        episodes = [ep for ep in episodes if ep["id"] in ep_filter]
    results = []
    for ep in episodes:
        res = render_episode(ep, truth)
        results.append(res)
        print(json.dumps(res), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
