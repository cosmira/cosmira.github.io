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

// Keep the tallest example in the layout while switching between variants.
document.querySelectorAll('[data-comparison]').forEach(comparison => {
  const tabs = comparison.querySelectorAll('[data-option]');
  const choices = comparison.querySelector('select');

  function show(index) {
    const group = comparison.dataset.sync
      ? document.querySelectorAll('[data-sync="' + comparison.dataset.sync + '"]')
      : [comparison];
    group.forEach(example => {
      const panes = example.querySelectorAll('.pane');
      panes.forEach((pane, i) => { pane.inert = i !== index; });
      const copy = example.querySelector('.bar [data-copy]');
      if (copy) copy.dataset.copy = panes[index].querySelector('code').id;
      example.querySelectorAll('[data-option]').forEach((button, i) => {
        button.setAttribute('aria-pressed', String(i === index));
      });
    });
  }

  if (choices) {
    choices.hidden = false;
    choices.addEventListener('change', () => show(choices.selectedIndex));
    show(choices.selectedIndex);
  } else {
    comparison.querySelector('.switch').hidden = false;
    tabs.forEach((button, i) => button.addEventListener('click', () => show(i)));
  }
});

document.querySelectorAll('.vote').forEach(vote => {
  const options = vote.querySelectorAll('button');
  const answer = vote.nextElementSibling;
  options.forEach(button => {
    button.disabled = false;
    button.addEventListener('click', () => {
      options.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      answer.querySelector('p').hidden = true;
      answer.querySelector('div').inert = false;
    });
  });
});

// Highlight only the text so the comparison marks and live config controls stay in place.
if (window.hljs) {
  document.querySelectorAll('pre code, .vote code, .calls code, .decision code').forEach(code => {
    const language = code.parentElement.dataset.language || 'php';
    const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
    const parts = [];
    while (walker.nextNode()) {
      if (walker.currentNode.textContent.trim()) parts.push(walker.currentNode);
    }
    for (const part of parts) {
      if (part.parentElement.matches('.diff mark, .examples mark')) continue;
      const span = document.createElement('span');
      span.innerHTML = hljs.highlight(part.textContent, {language, ignoreIllegals: true}).value;
      part.replaceWith(span);
    }
  });
}
