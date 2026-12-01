import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const mode = process.argv[2] || 'corretta';
if (!['iniziale','corretta'].includes(mode)) throw Error('Scegli iniziale o corretta');
const url = new URL(process.env.XMAS_URL || new URL('../index.html', import.meta.url));
url.searchParams.set('versione',mode);
const browser = await chromium.launch(process.env.BROWSER_CHANNEL ? {channel:process.env.BROWSER_CHANNEL} : {});
try {
  const page = await browser.newPage();
  await page.goto(url.href);
  await page.locator('#reset').click();
  for (const gesto of ['Ha aiutato un compagno','Ha condiviso la merenda']) {
    await page.locator('#gesto').selectOption({label:gesto});
    await page.getByRole('button',{name:'Registra buona azione'}).click();
  }
  assert.equal(await page.locator('#azioni li').count(),2);
  assert.match(await page.locator('#buoni').innerText(),/In attesa/);
  console.log('AC-01 PASS · Due gesti registrati, calcolo in attesa.');
  await page.locator('#calcola').click();
  for (let tentativo = 0; tentativo < 2; tentativo++) {
    const buoni = await page.locator('#buoni li').allTextContents();
    const cattivi = await page.locator('#cattivi li').allTextContents();
    console.log('Liste osservate', {buoni,cattivi});
    assert.deepEqual(buoni,['Sofia · 2 buone azioni'],'AC-02 · Sofia attesa tra i buoni');
    assert.deepEqual(cattivi,['Lista vuota']);
    if (tentativo === 0) {
      await page.reload();
      assert.equal(await page.locator('#azioni li').count(),2);
      await page.locator('#calcola').click();
    }
  }
  console.log('AC-02 PASS · Sofia tra i buoni. AC-03 PASS · Altri bambini fuori, gesti conservati.');
} finally { await browser.close(); }
