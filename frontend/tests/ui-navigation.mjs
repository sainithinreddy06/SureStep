import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = 'http://127.0.0.1:4173';
const browser = await chromium.launch();
try {
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    try {
      await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.origin !== base) return route.abort();
        if (url.pathname.startsWith('/api/')) return route.fulfill({ status: 503, json: {} });
        return route.continue();
      });
      const noOverflow = async (view = 'page') => {
        const layout = await page.evaluate(() => ({
          width: innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          overflowing: [...document.querySelectorAll('main *, header *')]
            .filter(el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 1; })
            .slice(0, 12).map(el => ({ tag: el.tagName, class: el.getAttribute('class')?.slice(0, 120), right: Math.round(el.getBoundingClientRect().right) }))
        }));
        assert.ok(layout.scrollWidth <= layout.width + 1, `Horizontal overflow at ${width}px (${view}): ${JSON.stringify(layout)}`);
      };
      await page.goto(base);
      const demo = page.getByRole('button', { name: 'Explore Demo', exact: true });
      await demo.waitFor();
      await noOverflow();
      await demo.focus();
      await page.keyboard.press('Enter');
      await page.getByText('Demo mode · Simulated position', { exact: true }).waitFor();
      const nav = page.getByRole('navigation', { name: width >= 768 ? 'Main navigation' : 'Mobile navigation' });
      for (const name of [/Tactical Map/, /Risk & (Incidents|Weather)/, /Safety|SOS/, /Vision HUD/]) {
        const control = nav.getByRole('button', { name });
        await control.click();
        assert.equal(await control.getAttribute('aria-current'), 'page');
        await noOverflow(String(name));
      }
      const sunlight = page.getByRole('button', { name: 'Toggle outdoor sunlight mode' });
      const initial = await sunlight.getAttribute('aria-pressed');
      await sunlight.click();
      assert.notEqual(await sunlight.getAttribute('aria-pressed'), initial);
      assert.equal(await page.locator('body').evaluate(el => el.classList.contains('outdoor-mode')), initial !== 'true');
      await noOverflow();
      const units = page.getByRole('button', { name: /Units: .*Switch units/ });
      const oldUnits = await units.getAttribute('aria-label');
      await units.click();
      assert.notEqual(await units.getAttribute('aria-label'), oldUnits);
      await page.getByRole('button', { name: 'Open Ranger AI', exact: true }).click();
      await page.getByRole('button', { name: 'Close Ranger AI' }).click();
      await page.getByRole('button', { name: 'Close Ranger AI' }).waitFor({ state: 'hidden' });
      await page.getByRole('button', { name: 'Log hazard', exact: true }).click();
      await page.getByRole('heading', { name: 'Add Local Hazard Note' }).waitFor();
      await page.getByRole('button', { name: 'Cancel', exact: true }).click();
      await page.getByRole('heading', { name: 'Add Local Hazard Note' }).waitFor({ state: 'hidden' });
      await page.getByRole('button', { name: 'SureStep home' }).click();
      await demo.waitFor();
      await noOverflow();
      console.log(`Navigation, theme, units, dialogs and overflow: ${width}px passed`);
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
