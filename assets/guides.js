const statusMessage = document.querySelector('.copy-status');
let clearStatus;
document.querySelectorAll('[data-copy]').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById(button.dataset.copy).innerText);
      statusMessage.textContent = 'Copied to clipboard.';
    } catch {
      statusMessage.textContent = 'Select the text and copy it manually.';
    }
    clearTimeout(clearStatus);
    clearStatus = setTimeout(() => { statusMessage.textContent = ''; }, 2500);
  });
});

// Highlight only the text so the live configuration and shell formatting stay in place.
if (window.hljs) {
  document.querySelectorAll('pre code, .calls code').forEach(code => {
    const language = code.parentElement.dataset.language || 'php';
    const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
    const parts = [];
    while (walker.nextNode()) {
      if (walker.currentNode.textContent.trim()) parts.push(walker.currentNode);
    }
    for (const part of parts) {
      const span = document.createElement('span');
      span.innerHTML = hljs.highlight(part.textContent, {language, ignoreIllegals: true}).value;
      part.replaceWith(span);
    }
  });
}
