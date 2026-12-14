import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const files={'/':'index.html','/index.html':'index.html','/login.html':'login.html','/style.css':'style.css','/images/logo.png':'images/logo.png','/favicon.ico':'favicon.ico','/videos/demo-11-2.mp4':'videos/demo-11-2.mp4'};
const mime={html:'text/html; charset=utf-8',css:'text/css',png:'image/png',ico:'image/x-icon',mp4:'video/mp4'};
const server=createServer(async(req,res)=>{try{const file=files[new URL(req.url,'http://localhost').pathname];if(!file){res.statusCode=404;return res.end()}res.setHeader('Content-Type',mime[file.split('.').at(-1)]);res.end(await readFile(file))}catch{res.statusCode=500;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch();
 const page=await browser.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 const calc='https://fietsinruil.fietsserviceid.nl/';
 await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 for(const width of [320,390,768,1024,1440]){
  await page.setViewportSize({width,height:900});
  await page.goto(origin+'/');
  await page.locator('.brand img').evaluate(img=>img.decode());
  assert.equal(await page.locator('h1').count(),1);
  assert.ok(await page.locator('h1').isVisible());
  assert.equal(await page.locator('.amount').innerText(),'€ 525,00');
  assert.equal(await page.locator('.features article').count(),6);
  assert.equal(await page.locator('video[controls]:not([autoplay])').count(),1);
  assert.equal(await page.locator('video source').getAttribute('src'),'videos/demo-11-2.mp4');
  assert.equal(await page.locator('form, input, script').count(),0);
  assert.ok(await page.locator('a[href="'+calc+'"]').count()>=3);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,'Horizontal overflow at '+width);
  assert.equal(await page.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].every(a=>document.getElementById(a.hash.slice(1)))),true);
  assert.equal(await page.locator('a[href*="/nieuw/"]').count(),0);
  await page.locator('.faq summary').first().click();assert.equal(await page.locator('.faq details').first().evaluate(e=>e.open),true);
  if(width===1440||width===390){await page.screenshot({path:'website-'+width+'.png',fullPage:true})}
 }
 await page.goto(origin+'/login.html');assert.equal(await page.locator('input,form').count(),0);assert.equal(await page.locator('a[href="'+calc+'"]').count(),1);assert.deepEqual(errors,[]);
 console.log('Website gecontroleerd op 320, 390, 768, 1024 en 1440 px; navigatie, logo, voorbeeld, FAQ en dealerlogin geslaagd.');
}finally{await browser?.close();await new Promise(r=>server.close(r))}
