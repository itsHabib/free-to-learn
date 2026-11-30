const status = document.querySelector('[role="status"]');
const resets = new WeakMap();

function selectCode(code) {
  const range = document.createRange();
  range.selectNodeContents(code);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  return selection;
}

async function copy(code) {
  try {
    await navigator.clipboard.writeText(code.textContent);
    return true;
  } catch {
    const selection = selectCode(code);
    try {
      if (!document.execCommand('copy')) return false;
      selection.removeAllRanges();
      return true;
    } catch {
      return false;
    }
  }
}

for (const button of document.querySelectorAll('.listing button')) {
  const label = button.textContent;
  const code = button.parentElement.querySelector('code');
  button.hidden = false;
  button.addEventListener('click', async () => {
    const copied = await copy(code);
    status.textContent = copied ? 'Copied to clipboard.' : 'Text selected. Use your device’s copy command.';
    button.textContent = copied ? 'Copied' : 'Text selected';
    clearTimeout(resets.get(button));
    resets.set(button, setTimeout(() => { button.textContent = label; }, 1800));
  });
}
