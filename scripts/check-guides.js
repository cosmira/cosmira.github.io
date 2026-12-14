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
        const plain = await page.locator('pre code, .vote code').evaluateAll(blocks =>
          blocks.filter(code => !code.querySelector('[class*="hljs-"], b')).map(code => code.innerText));
        if (plain.length) throw new Error('Unhighlighted code on ' + name + ': ' + plain.join(', '));
      }
      if (name === 'duplication') await page.locator('.source summary').click();
      if (name === 'ai-agents') {
        if (await page.locator('main select').count()) throw new Error('Expected one shared checklist');
        await page.locator('.cursor summary').click();
        await page.locator('.report summary').click();
        const overflow = await page.locator('pre').evaluateAll(blocks =>
          blocks.some(block => block.scrollWidth > block.clientWidth + 1));
        if (overflow) throw new Error('Agent code exceeds the panel at ' + width);
        const checklist = await page.locator('#agents').innerText();
        if (!checklist.includes('vendor/bin/soda quality')) throw new Error('Missing Soda command');
      }
      for (const comparison of await page.locator('[data-comparison]').all()) {
        const height = (await comparison.boundingBox()).height;
        const select = comparison.locator('select');
        const panes = await comparison.locator('.pane').all();
        for (const [index, pane] of panes.entries()) {
          if (await select.count()) await select.selectOption({ index });
          else await comparison.locator('[data-option]').nth(index).click();
          if (!await pane.isVisible() || await comparison.locator('.pane:visible').count() !== 1) {
            throw new Error('Unexpected variant on ' + name);
          }
          if (await comparison.getAttribute('data-sync')) {
            if (await page.locator('[data-option="' + index + '"][aria-pressed=true]').count() !== 2) {
              throw new Error('The diagram and PHP disagree');
            }
          }
          if (await pane.locator('.counts').count()) {
            const counts = await pane.locator('dd').allTextContents();
            if (counts.join('/') !== ['0/1', '1/0'][index]) throw new Error('Incorrect delivery counts');
          }
          for (const option of await pane.locator('.vote button').all()) {
            await option.click();
            if (!await pane.locator('.answer a').first().isVisible()) throw new Error('Missing explanation');
          }
          if (height !== (await comparison.boundingBox()).height) {
            throw new Error('Height changed on ' + name + ' at ' + width);
          }
        }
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
