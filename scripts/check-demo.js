// Run with playwright-cli run-code after opening the home page.
async page => {
  await page.evaluate(() => document.fonts.ready);
  const demo = page.locator('.demo');
  const next = demo.getByRole('button', { name: 'Next example' });
  const title = () => demo.locator('#demo-title > :visible').innerText();

  for (const width of [320, 375, 390, 520, 521, 800, 801, 960, 1100, 1101, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const first = await title();
    const seen = new Set();
    let baseline;

    for (let i = 0; i < 6; i++) {
      const current = await title();
      if (seen.has(current)) throw new Error('Repeated example ' + current);
      seen.add(current);
      if (await demo.locator('[data-version="before"]').getAttribute('aria-pressed') !== 'true') {
        throw new Error('New example did not start on Before');
      }

      for (const version of ['before', 'after']) {
        await demo.locator('[data-version="' + version + '"]').click();
        const heights = await demo.evaluate((card, version) => {
          for (const stack of card.querySelectorAll('.demo-stack')) {
            const active = stack.querySelectorAll(':scope > :not([inert])');
            if (active.length !== 1 || (active[0].dataset.example || version) !== version) {
              throw new Error('Unexpected panel in ' + stack.className);
            }
          }
          const blocks = [card, ...card.querySelectorAll('.demo-top, .demo-toolbar, .source, .demo-outcome, .terminal, #demo-result, .terminal-footer')];
          return blocks.map(block => {
            if (block.scrollWidth > block.clientWidth) throw new Error('Overflow in ' + block.className);
            return block.offsetHeight;
          });
        }, version);
        baseline ??= heights;
        if (heights.some((height, index) => height !== baseline[index])) {
          throw new Error(`${width}px, ${current}, ${version} changed heights from ${baseline} to ${heights}`);
        }
      }
      await next.click();
    }
    if (await title() !== first) throw new Error('Incomplete cycle');
  }
  return 'PASS six examples in both states at 11 viewport widths';
}
