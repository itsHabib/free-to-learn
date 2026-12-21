(() => {
  const get = (id) => document.getElementById(id);
  const paper = get("paper"),
    ink = paper.getContext("2d");
  const ground = document.createElement("canvas");
  ground.width = 1200;
  ground.height = 1600;
  nightTown(ground.getContext("2d"), 1200, 1600, 600, 864, 1024, true);
  function lettering(text, y, size, font, color, maxWidth) {
    ink.font = size + "px " + font;
    const width = ink.measureText(text).width;
    if (width > maxWidth)
      ink.font = Math.floor((size * maxWidth) / width) + "px " + font;
    ink.fillStyle = color;
    ink.fillText(text, 600, y, maxWidth);
  }
  function print() {
    ink.drawImage(ground, 0, 0);
    ink.save();
    ink.textAlign = "center";
    ink.strokeStyle = "#efcf88";
    ink.lineWidth = 2;
    ink.strokeRect(28, 28, 1144, 1544);
    ink.strokeStyle = "#efcf885e";
    ink.strokeRect(36, 36, 1128, 1528);
    lettering(
      "✦     L A N T E R N    F E S T I V A L     ✦",
      114,
      27,
      "DM, system-ui",
      "#ffdb9b",
      684,
    );
    ink.font = "157px Georgia, serif";
    const a = ink.measureText("Night").width;
    ink.font = "italic 157px Georgia, serif";
    const b = ink.measureText("Parade").width;
    ink.translate(600, 264);
    const scale = Math.min(1, 974 / (a + b + 34));
    ink.scale(scale, scale);
    ink.textAlign = "left";
    ink.fillStyle = "#ffd384";
    ink.fillText("Parade", (a - b + 34) / 2, 0);
    ink.font = "157px Georgia, serif";
    ink.fillStyle = "#fff4d7";
    ink.fillText("Night", -(a + b + 34) / 2, 0);
    ink.restore();
    ink.save();
    ink.textAlign = "center";
    ink.shadowColor = "#07151daf";
    ink.shadowBlur = 26;
    ink.shadowOffsetY = 26;
    ink.drawImage(Desk.visible(), 88, 352, 1024, 1024);
    ink.shadowColor = "transparent";
    ink.fillStyle = "#071e24e8";
    ink.fillRect(134, 1385, 932, 100);
    ink.fillStyle = "#eec280";
    ink.fillRect(134, 1385, 932, 2);
    ink.fillRect(134, 1483, 932, 2);
    lettering(
      get("tag").value.trim() || "Lantern Festival",
      1452,
      46,
      "DM, system-ui",
      "#ffeabb",
      850,
    );
    lettering(
      "Free to Learn  ·  Night Parade  ·  CC BY 4.0",
      1543,
      21,
      "DM, system-ui",
      "#e8d7ab",
      600,
    );
    ink.restore();
  }
  let dirty = true,
    shown = false;
  function mark() {
    dirty = true;
    if (!shown) return;
    requestAnimationFrame(() => {
      if (dirty) {
        print();
        dirty = false;
      }
    });
  }
  new IntersectionObserver(
    (entries) => {
      shown = entries[0].isIntersecting;
      if (shown) mark();
    },
    { rootMargin: "120px" },
  ).observe(paper);
  Desk.onLight(mark);
  document.fonts.ready.then(mark);
  get("tag").oninput = () => {
    get("saved").textContent = "";
    mark();
  };
  get("download").onclick = () => {
    print();
    const a = document.createElement("a");
    a.download = "Night-Parade-" + get("code").textContent + ".png";
    a.href = paper.toDataURL("image/png");
    a.click();
    get("saved").textContent =
      "Look in your downloads for the 1200 × 1600 print. If your browser opens a preview, save the picture from there.";
  };
  get("copy").onclick = async () => {
    const cue = get("code").textContent;
    try {
      await navigator.clipboard.writeText(cue);
      get("loaded").textContent =
        "Copied " + cue + ". A friend can paste this in Night Parade.";
    } catch {
      const range = document.createRange();
      const selection = window.getSelection();
      range.selectNodeContents(get("code"));
      selection.removeAllRanges();
      selection.addRange(range);
      get("loaded").textContent =
        "Copy the selected lighting code and give it to a friend.";
    }
  };
  get("load").onsubmit = (e) => {
    e.preventDefault();
    if (!Desk.openCode(get("cue").value)) {
      get("loaded").textContent =
        "That code didn’t open. Check that you copied the whole FIG1 code. Your lights are unchanged.";
      return;
    }
    get("loaded").textContent =
      "Opened this light and angle. When two ideas give the same picture, the first matching one is selected.";
    get("main").focus({ preventScroll: true });
    get("poster").scrollIntoView();
  };
})();
