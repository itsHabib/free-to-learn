function editOneLine() {
  const $ = (id) => document.getElementById(id);
  const story = cinemaKit.story;
  for (const [id, name] of Object.entries({
    "message-one": "first",
    suggestion: "proposed",
    "message-two": "next",
    "worked-line": "fixed",
    "bad-line": "other",
  }))
    $(id).textContent = story[name];
  let input = 2;
  const trials = [2, 1, 0, 5];
  const options = trials.map((value) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = value;
    b.onclick = () => {
      input = value;
      run();
    };
    $("inputs").append(b);
    return b;
  });
  function run() {
    const floor = +$("floor").value,
      cost = +$("cost").value;
    const attempt = (left) => Math.max(floor, left - cost);
    const expected = (left) => cinemaWorked.book(left);
    const passing = trials.filter((left) => attempt(left) === expected(left));
    options.forEach((b, i) =>
      b.setAttribute("aria-pressed", String(trials[i] === input)),
    );
    const n = attempt(input);
    let why = "The result matches.";
    if (n !== expected(input)) {
      if (floor === 1 && input <= 1)
        why =
          "The first number forces the result up to one. Try a floor of zero.";
      else why = "One click took two seats. Change how many you subtract.";
    }
    $("sample").textContent =
      input + " → " + n + "  ·  Expected " + expected(input) + ". " + why;
    $("tally").textContent =
      passing.length +
      " of 4 passed. " +
      (passing.length === 4
        ? "You can use your line in a copy of the starter."
        : "Check another starting number.");
    $("copy-line").hidden = passing.length !== 4;
    $("copied-line").textContent = "";
    $("reply-next").hidden = passing.length !== 4;
  }
  $("initial").onclick = () => {
    $("floor").value = 0;
    $("cost").value = 2;
    run();
  };
  $("suggested").onclick = () => {
    $("floor").value = 1;
    $("cost").value = 1;
    run();
  };
  $("floor").onchange = $("cost").onchange = run;
  $("copy-line").onclick = async () => {
    const line =
      "return Math.max(" +
      $("floor").value +
      ", left - " +
      $("cost").value +
      ");";
    try {
      await navigator.clipboard.writeText(line);
      $("copied-line").textContent =
        "Copied. Replace the line beginning with return in ledger.js.";
    } catch {
      const field = document.createElement("textarea");
      field.setAttribute("aria-label", "Working line to copy");
      field.readOnly = true;
      field.value = line;
      $("copied-line").replaceChildren(field);
      field.focus();
      field.select();
    }
  };
  run();
}
