// Run with playwright-cli on the homepage.
async page => {
  await page.getByRole('link', { name: 'Architecture', exact: true }).click();
  await page.waitForURL('**/architecture.html');
  await page.evaluate(() => document.fonts.ready);

  const review = page.locator('.review');
  for (const width of [320, 390, 521, 601, 850, 851, 1100, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const height = (await review.boundingBox()).height;
    for (const [button, code] of [['Revision', 'Billing::isPaid'], ['AI draft', 'Invoice::where']]) {
      await review.getByRole('button', { name: button }).click();
      if (!(await review.locator('pre:visible').innerText()).includes(code)) {
        throw new Error('Wrong example for ' + button);
      }
      if ((await review.boundingBox()).height !== height) {
        throw new Error('Card height changed at ' + width);
      }
    }
  }

  await page.evaluate(() => {
    navigator.clipboard.writeText = async text => { window.copied = text; };
  });
  for (const shared of [false, true]) {
    for (const factories of [false, true]) {
      await page.locator('#shared').setChecked(shared);
      await page.locator('#factories').setChecked(factories);
      for (const [option, enabled] of [['shared', shared], ['factories', factories]]) {
        const card = page.locator('label:has(#' + option + ')');
        const color = await card.evaluate(el => getComputedStyle(el).backgroundColor);
        const row = page.locator(option === 'shared' ? '[data-shared]' : '.closing');
        const highlighted = await row.evaluate((el, color) =>
          el.offsetWidth === el.closest('pre').clientWidth &&
          getComputedStyle(el).backgroundColor === color, color);
        if (highlighted !== enabled) throw new Error('Wrong highlight for ' + option);
      }
      await page.getByRole('button', { name: 'Copy config' }).click();
      const config = await page.evaluate(() => window.copied);
      if (!config.includes('RuleCatalog::standard()') ||
          config.includes('except:') !== shared ||
          config.includes(')->exclude([') !== factories) {
        throw new Error('Unexpected config for shared=' + shared + ', factories=' + factories);
      }
    }
  }
}
