/* Salva i disegni di scene.html come PNG in assets/email/ (doppia risoluzione, pochi colori = file leggeri) */
const { chromium } = require('playwright'); const path = require('path'); const { execFileSync } = require('child_process');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 600, height: 1000 }, deviceScaleFactor: 2 })).newPage();
  await p.goto('file://' + path.join(__dirname, 'scene.html'));
  const dove = path.join(__dirname, '..', '..', 'assets', 'email');
  for (const n of ['copertura', 'contatti', 'assistenza', 'partner']) {
    const f = path.join(dove, n + '.png'); await p.locator('#' + n).screenshot({ path: f });
    execFileSync('python3', ['-c', 'import sys;from PIL import Image;f=sys.argv[1];Image.open(f).convert("RGB").quantize(256,method=Image.Quantize.MAXCOVERAGE,dither=Image.Dither.FLOYDSTEINBERG).save(f,optimize=True)', f]);
  }
  await b.close();
})();
