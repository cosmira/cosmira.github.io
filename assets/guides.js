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
      example.querySelectorAll('.pane').forEach((pane, i) => { pane.inert = i !== index; });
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
