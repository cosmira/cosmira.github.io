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
