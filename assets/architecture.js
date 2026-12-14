const review = document.querySelector('.review');
const versions = review.querySelectorAll('[data-show]');

review.querySelector('.switch').hidden = false;
versions.forEach(button => button.addEventListener('click', () => {
  review.dataset.version = button.dataset.show;
  versions.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  review.querySelectorAll('[data-panel]').forEach(panel => {
    panel.inert = panel.dataset.panel !== button.dataset.show;
  });
}));

const options = document.querySelector('fieldset');
function updateConfig() {
  document.querySelector('[data-shared]').hidden = !options.querySelector('#shared').checked;
  document.querySelectorAll('[data-factory]').forEach(part => {
    part.hidden = !options.querySelector('#factories').checked;
  });
}

options.hidden = false;
options.addEventListener('change', updateConfig);
updateConfig();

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
