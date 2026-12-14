const features = document.querySelector('.features');

function dismissFeatures(event) {
  if (!features.contains(event.target)) features.open = false;
}

document.addEventListener('click', dismissFeatures);
document.addEventListener('focusin', dismissFeatures);
features.addEventListener('keydown', event => {
  if (event.key === 'Escape' && features.open) {
    features.open = false;
    features.querySelector('summary').focus();
  }
});
features.addEventListener('click', event => {
  if (event.target.closest('a')) features.open = false;
});
