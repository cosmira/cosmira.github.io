// Run with playwright-cli on the homepage.
async page => {
  const home = await page.evaluate(() => new URL('./', location.href).href);
  const features = ['architecture', 'business-logic', 'simplicity', 'duplication', 'readability', 'ai-agents'];
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const menu = page.locator('.features');
  const trigger = menu.locator('summary');

  for (const width of [320, 851, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(home);
    await trigger.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    if (!await menu.locator('a').first().evaluate(a => a === document.activeElement)) {
      throw new Error('Keyboard navigation missed Architecture');
    }
    await page.keyboard.press('Escape');
    if (!await trigger.evaluate(el => el === document.activeElement && !el.parentElement.open)) {
      throw new Error('Escape did not return focus to Features');
    }

    for (const name of [...features, 'research', 'rules']) {
      if (features.includes(name)) await trigger.click();
      await page.locator('.nav a[href="' + name + '.html"]').click();
      await page.waitForURL('**/' + name + '.html');
      await page.waitForLoadState('domcontentloaded');
      const current = page.locator('.nav [aria-current="page"]');
      if (await current.getAttribute('href') !== name + '.html') throw new Error('Wrong page ' + name);
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) {
        throw new Error('Overflow on ' + name + ' at ' + width);
      }
      await page.evaluate(() => {
        navigator.clipboard.writeText = async text => { window.copied = text; };
      });
      if (name !== 'rules') {
        const examples = {
          architecture: ['.namespaces', '.pair pre'],
          'business-logic': ['#decision', '#policy'],
          simplicity: ['#wrapper', '#direct'],
          duplication: ['#invoice', '#receipt'],
          readability: ['.calls', '#export'],
          'ai-agents': ['#agents', '#report', '#cursor', '#ci'],
          research: ['.chart', 'table tbody'],
        };
        for (const selector of examples[name]) {
          if (!await page.locator(selector).first().isVisible()) throw new Error('Missing ' + selector);
        }
        const misplaced = await page.locator('main p').evaluateAll(paragraphs =>
          paragraphs.filter(p => {
            if (getComputedStyle(p).textAlign !== 'center') return false;
            const box = p.getBoundingClientRect();
            const parent = p.parentElement.getBoundingClientRect();
            return Math.abs(box.left + box.right - parent.left - parent.right) > 2;
          }).map(p => p.innerText));
        if (misplaced.length) throw new Error('Off-center caption on ' + name + ': ' + misplaced.join(', '));
        if (name === 'business-logic' && width > 900) {
          const [before, after] = await page.locator('.comparison .file').evaluateAll(files =>
            files.map(file => file.getBoundingClientRect()));
          if (before.top !== after.top || before.bottom !== after.bottom) throw new Error('Uneven price examples');
        }
        const artwork = page.locator('.illustrated svg');
        if (await artwork.count()) {
          const { width, height } = await artwork.boundingBox();
          if (height < width / 2 || !await artwork.evaluate(svg => svg.getBBox().width)) {
            throw new Error('Missing or compressed illustration on ' + name);
          }
        }
        const broken = await page.locator('pre code, .calls code').evaluateAll(blocks =>
          blocks.filter(code => !code.getClientRects().length ||
            !code.querySelector('[class*="hljs-"], b') ||
            code.parentElement.scrollWidth > code.parentElement.clientWidth + 1
          ).map(code => code.textContent));
        if (broken.length) throw new Error('Hidden, overflowing or unstyled code on ' + name + ': ' + broken.join(', '));
      }
      for (const button of await page.locator('[data-copy]:visible').all()) await checkCopy(button);
    }
    await trigger.click();
    await page.mouse.click(4, 4);
    if (await menu.evaluate(el => el.open)) throw new Error('Outside click left menu open');
    await page.goto(home);
    if (width <= 520) await trigger.click();
    await page.locator('.nav a[href="./#install"]:visible').click();
    await page.waitForURL('**/#install');
  }

  async function checkCopy(button) {
    await page.evaluate(() => { window.copied = null; });
    await button.click();
    if (!await button.evaluate(el => window.copied && window.copied === document.getElementById(el.dataset.copy).innerText)) {
      throw new Error('Incorrect clipboard contents');
    }
  }

  if (errors.length) throw new Error(errors.join('\n'));
  return 'All navigation, examples and copy buttons passed';
}
