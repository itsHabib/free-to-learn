// The handoff is plain text. There is no console or pasted-code runner.
(() => {
  const find = (id) => document.getElementById(id);
  const text = find("one-text").textContent;
  const report = find("one-result");
  const feedback = find("one-feedback");
  for (const line of document.querySelectorAll("#one-review [data-extra]")) {
    line.onclick = () => {
      const correct = line.dataset.extra === "true";
      feedback.textContent =
        (correct ? "Right. " : "That line returns the answer. ") +
        feedback.dataset.note +
        (correct ? "" : " Try the other line.");
      for (const b of line.parentElement.children)
        b.classList.toggle("one-hit", correct && b === line);
    };
  }
  // Select the existing worked version. No pasted code is evaluated.
  find("one-run").onclick = () => {
    const worked = document.querySelector('#worked, [data-worked="yes"]');
    worked.click();
    worked.focus({ preventScroll: true });
    worked.scrollIntoView({ block: "start" });
  };
  find("one-copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(text);
      report.textContent =
        "Copied the job and example. Paste them in a new chat.";
    } catch {
      const copy = find("one-manual");
      copy.hidden = false;
      copy.value = text;
      copy.focus();
      copy.select();
      report.textContent =
        "Select Copy on your device, then paste in a new chat.";
    }
  };
})();
