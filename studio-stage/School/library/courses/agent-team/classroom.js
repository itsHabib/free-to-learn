const all = s=>document.querySelectorAll(s), $ = s=>document.querySelector(s);
const predictions = all("[data-predict]");
for (const button of predictions) {
  button.onclick = () => {
    for (const option of predictions)
      option.setAttribute("aria-pressed", String(option === button));
    const correct = button.dataset.predict === "new";
    $("#team-reply").innerHTML =
      (correct ? "Exactly. " : "B gets the updated file. ") +
      'Both chats use the same folder. B can end up testing A’s unfinished change. <a href="../Start.html#04">Try separate folders →</a>';
  };
}
