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
