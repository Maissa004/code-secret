/* Contrôle Edge : préférence sombre et conversion automatique Chromium.
   Ne reproduit pas l'algorithme spécifique de Samsung Internet. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { chromium } = require("playwright");
const root = path.join(__dirname, "..");
const allowed = new Set(["index.html","style.css","engine.js","script.js","pwa.js","planet.svg","manifest.webmanifest"]);
const types = {".html":"text/html; charset=utf-8",".css":"text/css",".js":"application/javascript",".svg":"image/svg+xml",".webmanifest":"application/manifest+json"};
const server = http.createServer((req,res)=>{
  const url = new URL(req.url,"http://localhost");
  const file = url.pathname === "/code-secret/" ? "index.html" : url.pathname.replace(/^\/code-secret\//,"");
  if (!url.pathname.startsWith("/code-secret/") || !allowed.has(file)) {res.writeHead(404);res.end();return;}
  res.writeHead(200,{"Content-Type":types[path.extname(file)],"Cache-Control":"no-store"});
  res.end(fs.readFileSync(path.join(root,file)));
});
(async()=>{
  let browser;
  try {
    await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
    browser = await chromium.launch({channel:"msedge",headless:true});
    const page = await browser.newPage({viewport:{width:390,height:844},serviceWorkers:"block"});
    const cdp = await page.context().newCDPSession(page);
    await page.goto("http://127.0.0.1:"+server.address().port+"/code-secret/?test=1");
    assert.equal(await page.locator('meta[name="color-scheme"]').getAttribute("content"),"only light");
    assert.equal(await page.locator("html").evaluate(e=>getComputedStyle(e).colorScheme),"light only");
    const secret = ["rouge","bleu","vert","jaune"];
    await page.evaluate(secret=>window.codeSecretTest.startGame({secret}),secret);
    for(const c of secret) await page.getByRole("button",{name:"Choisir "+c,exact:true}).click();
    await page.getByRole("button",{name:"Valider la proposition",exact:true}).click();
    assert.equal(await page.locator("#attempts").innerText(),"1 / 10 essais");
    assert.match(await page.locator("#message").innerText(),/Bravo/);
    const compare = async(selector,label)=>{
      await page.emulateMedia({colorScheme:"light"});
      await cdp.send("Emulation.setAutoDarkModeOverride",{enabled:false});
      const light = await page.locator(selector).screenshot();
      await page.emulateMedia({colorScheme:"dark"});
      await cdp.send("Emulation.setAutoDarkModeOverride",{enabled:true});
      const dark = await page.locator(selector).screenshot();
      assert.ok(light.equals(dark),label+" : rendu identique attendu");
      console.log("PASS : "+label+" identique en clair et avec assombrissement Chromium demandé.");
    };
    await compare("#palette","Palette des six couleurs");
    await compare(".history-colors","Couleurs de l’historique");
    await page.getByRole("button",{name:/Nouvelle partie/}).click();
    // Préparation par API seulement ; les coups passent par les boutons.
    await page.evaluate(secret=>window.codeSecretTest.startGame({secret}),secret);
    for(const c of secret) await page.getByRole("button",{name:"Choisir "+c,exact:true}).click();
    await compare("#positions","Proposition");
    await page.getByRole("button",{name:"Effacer",exact:true}).click();
    await page.getByRole("button",{name:"Choisir rouge",exact:true}).click();
    await page.getByRole("button",{name:"Valider la proposition",exact:true}).click();
    assert.equal(await page.locator("#attempts").innerText(),"0 / 10 essais");
    assert.equal(await page.locator("#history li").count(),0);
    for(const c of ["bleu","vert","jaune"]) await page.getByRole("button",{name:"Choisir "+c,exact:true}).click();
    await page.getByRole("button",{name:"Valider la proposition",exact:true}).click();
    assert.equal(await page.locator("#attempts").innerText(),"1 / 10 essais");
    assert.equal(await page.locator("#history li").count(),1);
    console.log("PASS : refus incomplet puis coup valide en préférence sombre.");
    await page.getByRole("button",{name:/Nouvelle partie/}).click();
    await page.evaluate(secret=>window.codeSecretTest.startGame({secret}),secret);
    for(let i=0;i<10;i++) {
      for(let j=0;j<4;j++)await page.getByRole("button",{name:"Choisir orange",exact:true}).click();
      await page.getByRole("button",{name:"Valider la proposition",exact:true}).click();
    }
    assert.deepEqual(await page.locator(".solution-name").allTextContents(),secret);
    await compare("#secret-display","Solution après défaite");
    if(process.env.DARK_SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.DARK_SCREENSHOT_DIR,"couleurs-apres.png"),fullPage:true});
    console.log("Edge "+browser.version()+" : contrôles locaux réussis. Samsung réel : non vérifié.");
  } finally {
    await browser?.close();
    await new Promise(resolve=>server.close(resolve));
  }
})().catch(error=>{console.error(error);process.exitCode=1;});

