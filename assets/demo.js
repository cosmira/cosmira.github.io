(() => {
  const demo = document.querySelector('.demo');
  const next = demo.querySelector('.demo-next');
  const buttons = demo.querySelectorAll('[data-version]');
  const templates = demo.parentElement.querySelectorAll('template');
  const count = templates.length + 1;
  let current = Math.floor(Math.random() * count);

  // Every example shares the same grid cells so the longest text sizes each row.
  const append = (selector, text) => {
    const stack = demo.querySelector(selector);
    const item = stack.firstElementChild.cloneNode(true);
    item.textContent = text;
    stack.append(item);
    return item;
  };

  templates.forEach(template => {
    const data = template.dataset;
    append('#demo-title', data.title);
    append('.filename', data.file);
    demo.querySelector('.source code').append(...template.content.querySelector('code').children);
    append('.demo-outcome code', data.input);
    append('.demo-outcome div', data.before);
    append('.demo-outcome div', data.after).dataset.example = 'after';
    const link = append('.terminal-footer .demo-stack', data.rule + ' →');
    link.href = 'rules.html#' + data.rule;

    const result = demo.querySelector('#demo-result');
    const before = result.children[0].cloneNode(true);
    const after = result.children[1].cloneNode(true);
    before.querySelector('.result-note').replaceChildren(
      `src/${data.file} · ${data.location}`, document.createElement('br'), data.message
    );
    after.querySelector('.result-note').textContent = data.fix;
    result.append(before, after);
  });

  function show(version) {
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.version === version)));
    demo.querySelectorAll('.demo-stack').forEach(stack => {
      const paired = stack.firstElementChild.hasAttribute('data-example');
      Array.from(stack.children).forEach((item, index) => {
        const example = paired ? Math.floor(index / 2) : index;
        item.inert = example !== current || (paired && item.dataset.example !== version);
        item.setAttribute('aria-hidden', String(item.inert));
      });
    });
    demo.querySelector('#exit-status').textContent = version === 'after' ? 'exit 0' : 'exit 1';
  }

  buttons.forEach(button => button.addEventListener('click', () => show(button.dataset.version)));
  next.addEventListener('click', () => {
    current = (current + 1) % count;
    show('before');
  });
  show('before');
  demo.querySelector('.switch').hidden = false;
  next.hidden = false;
})();
