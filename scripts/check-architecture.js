// Run with playwright-cli on the homepage.
async page => {
  await page.locator('.features summary').click();
  await page.getByRole('link', { name: 'Architecture', exact: true }).click();
  await page.waitForURL('**/architecture.html');
  await page.evaluate(() => document.fonts.ready);

  const examples = page.locator('section:first-child pre:visible');
  const code = await examples.allInnerTexts();
  if (code.length !== 2 || !code[0].includes('Invoice::where') || !code[1].includes('Billing::isPaid') ||
      !await page.locator('.namespaces .private').isVisible()) {
    throw new Error('Expected the namespace tree and both payment checks on arrival');
  }

  await page.evaluate(() => {
    navigator.clipboard.writeText = async text => { window.copied = text; };
  });
  for (const shared of [false, true]) {
    for (const factories of [false, true]) {
      await page.locator('#shared').setChecked(shared);
      await page.locator('#factories').setChecked(factories);
      for (const [option, enabled] of [['shared', shared], ['factories', factories]]) {
        const row = page.locator(option === 'shared' ? '[data-shared]' : '.closing');
        const highlighted = await row.evaluate(el =>
          el.offsetWidth === el.closest('pre').clientWidth &&
          getComputedStyle(el).boxShadow !== 'none');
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
