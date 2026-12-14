import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const root=resolve(process.argv[2]||'demo-source');
const out=resolve('demo-recording');await mkdir(out,{recursive:true});
const allowed=new Set(['index.html','app.js','styles.css','data.json','sw.js','manifest.webmanifest','favicon.ico','icon-192.png','icon-512.png','logofietsserviceidtransparant-ezgif.com-resize.png']);
const fakeCode='FICTIEVE-DEMO-NIET-GELDIG';
const server=createServer(async(req,res)=>{try{
 const path=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html';
 res.setHeader('Cache-Control','no-store');
 if(path==='codes.json'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({price_eur_per_year:99,codes:[{code:fakeCode,active:true,expires:'2099-12-31',note:'Voorbeelddealer'}]}))}
 if(path==='notices.json'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({schema:'fiets-service-id-meldingen-v1',notices:[]}))}
 if(!allowed.has(path)){res.statusCode=404;return res.end()}
 const mime={html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',json:'application/json',webmanifest:'application/manifest+json',ico:'image/x-icon',png:'image/png'};
 res.setHeader('Content-Type',mime[path.split('.').at(-1)]||'application/octet-stream');res.end(await readFile(join(root,path)))
 }catch{res.statusCode=500;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch();let context;
try{
 context=await browser.newContext({viewport:{width:1440,height:810},deviceScaleFactor:1,locale:'nl-NL',timezoneId:'Europe/Amsterdam',serviceWorkers:'block',recordVideo:{dir:out,size:{width:1440,height:810}}});
 await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
 await context.addInitScript(({code})=>{localStorage.setItem('fsid_license_v1',JSON.stringify({code,expiresAt:'2099-12-31T23:59:59Z',serverExpiryDate:'2099-12-31',dealerName:'Voorbeelddealer'}));localStorage.setItem('fietsserviceid_release_seen_11_2','1')},{code:fakeCode});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const wait=ms=>page.waitForTimeout(ms);
 await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
 await page.locator('#licenseGate').waitFor({state:'hidden'});
 await page.waitForFunction(()=>document.querySelectorAll('#typeSelect option').length===9);
 await page.locator('#resultCard').waitFor({state:'visible'});
 await page.evaluate(()=>{const s=document.createElement('style');s.textContent='#video-caption{position:fixed;z-index:2147483647;inset:auto 0 0;background:#102d4df7;color:#fff;padding:19px 48px;display:flex;align-items:center;gap:25px;border-top:3px solid #168cf0;box-shadow:0 -4px 18px #102d4d22;font:600 23px/1.35 system-ui;pointer-events:none}#video-caption small{display:block;color:#a8d1f6;font-size:12px;letter-spacing:.13em;margin-bottom:4px}#video-caption .step{color:#8ac8ff;font-size:24px;min-width:100px}#video-cover{position:fixed;z-index:2147483646;inset:0;background:linear-gradient(130deg,#102d4d,#184772);color:white;display:flex;align-items:center;justify-content:center;text-align:center;padding:80px;font:18px/1.55 system-ui}#video-cover h1{font-size:66px;line-height:1.04;letter-spacing:-.05em;margin:24px 0}#video-cover p{font-size:24px;color:#d4e8fb}#video-cover img{width:205px;background:#fff;border-radius:12px;padding:14px;margin:0 auto 28px}#video-cover strong{color:#a5d5ff}#video-cover small{font-size:14px;letter-spacing:.14em;color:#a5d5ff}#video-cover[hidden]{display:none!important}.video-focus{outline:3px solid #168cf0!important;outline-offset:3px;transition:outline-color .15s}';document.head.append(s);
  const c=document.createElement('div');c.id='video-caption';c.innerHTML='<span class="step"></span><div><small>FIETS SERVICE ID / DEMONSTRATIE 11.2</small><span class="message"></span></div>';document.body.append(c);
  const cover=document.createElement('div');cover.id='video-cover';cover.innerHTML='<div><img src="/logofietsserviceidtransparant-ezgif.com-resize.png" alt="Fiets Service ID"><small>DEALER TOOLS / 11.2</small><h1>Meer inzicht.<br><strong>Een beter inruiladvies.</strong></h1><p>Van fietsgegevens naar een professionele offerte</p><p style="font-size:16px;margin-top:24px">Demonstratie met fictieve gegevens</p></div>';document.body.append(cover);});
 const caption=async(step,message)=>page.evaluate(({step,message})=>{document.querySelector('#video-caption .step').textContent=step;document.querySelector('#video-caption .message').textContent=message},{step,message});
 const focus=async(id)=>page.evaluate(id=>{document.querySelectorAll('.video-focus').forEach(e=>e.classList.remove('video-focus'));document.getElementById(id)?.classList.add('video-focus')},id);
 const scroll=async(id)=>{await page.evaluate(id=>{const el=document.getElementById(id);const y=el.getBoundingClientRect().top+window.scrollY-100;window.scrollTo({top:Math.max(0,y),behavior:'smooth'})},id);await wait(850)};
 await caption('DEMO','Een indicatieve taxatie, in drie overzichtelijke stappen.');await wait(4200);
 await page.locator('#video-cover').evaluate(e=>e.hidden=true);
 await caption('01 / 03','Vul het fietstype, merk, leeftijd en technische gegevens in.');
 await page.selectOption('#typeSelect','Ebike');await focus('typeSelect');await wait(700);
 await page.selectOption('#brandSelect','Gazelle');await focus('brandSelect');await wait(750);
 await page.fill('#modelInput','Voorbeeldmodel');await focus('modelInput');await wait(550);
 await page.selectOption('#stateSelect','Goed');await page.selectOption('#accuStateSelect','Goed');await focus('accuStateSelect');await wait(650);
 await page.fill('#ageInput','5');await focus('ageInput');await wait(600);
 await page.fill('#priceInput','2700');await focus('priceInput');await wait(650);
 await page.fill('#kmStandInput','8000');await focus('kmStandInput');await wait(1400);
 await caption('02 / 03','Neem reparatie, garantie, accucorrectie en de gewenste bijdrage mee.');
 await scroll('repairInput');await focus('repairInput');await page.fill('#repairInput','100');await wait(700);
 await focus('reserveInput');await page.fill('#reserveInput','75');await wait(700);
 await focus('marginInput');await page.fill('#marginInput','20');await wait(700);
 await focus('vatMode');await page.selectOption('#vatMode','margin');await caption('02 / 03','Margegoed? De calculator schat de margebtw automatisch met 21/121.');await wait(2600);
 await page.click('#calcBtn');await focus('resultCard');await scroll('resultCard');
 const amount=async id=>(await page.locator('#'+id).textContent()).replace(/\s/g,'');
 assert.equal(await amount('resultValue'),'€525,00');assert.equal(await amount('vatValue'),'€94,59');assert.equal(await amount('profitValue'),'€225,41');
 await caption('ADVIES','Inruiladvies € 525 • geschatte margebtw € 94,59 • bijdrage € 225,41.');await wait(4700);
 await page.locator('#resultCard details summary').click();await caption('INZICHT','Bekijk de waardefactoren en kosten achter het advies.');await wait(2400);await page.locator('#resultCard details summary').click();
 await caption('03 / 03','Maak een klantofferte met fietsgegevens, inruilprijs en geldigheidsduur.');
 await scroll('offerCard');await focus('offerName');await page.fill('#offerName','Voorbeeldklant');await wait(1800);
 await focus('offerTotal');await wait(2500);await scroll('directPrintBtn');await focus('downloadPdfBtn');
 await caption('OFFERTE','Print of download de offerte als PDF. Interne dealerkosten blijven buiten de klantofferte.');await wait(2400);
 await page.locator('footer [data-dealer-help]').click();await page.locator('#dealerHelpDialog').waitFor({state:'visible'});
 await page.fill('#dealerHelpSearch','margebtw');await caption('HULP','Het kenniscentrum geeft uitleg over taxeren, accu, btw en offertes.');await wait(3100);await page.locator('#dealerHelpDialog .whats-new-close').click();
 await page.evaluate(()=>{const cover=document.getElementById('video-cover');cover.hidden=false;cover.innerHTML='<div><img src="/logofietsserviceidtransparant-ezgif.com-resize.png" alt="Fiets Service ID"><small>FIETS SERVICE ID / INRUilCALCULATOR</small><h1>Probeer de vernieuwde<br><strong>inruilcalculator.</strong></h1><p>fietsinruil.fietsserviceid.nl</p><p style="font-size:20px;margin-top:22px">€ 99 per jaar, exclusief btw · Licentie aanvragen in de calculator</p><p style="font-size:15px;margin-top:14px">Indicatieve waardering. De dealer bepaalt de definitieve inruilprijs.</p></div>';});
 await caption('11.2','Voor professionele fietsdealers · Fiets Service ID');await wait(4400);
 assert.deepEqual(errors,[]);
 await page.close();
 await context.close();context=null;
 console.log('Demo opgenomen met actuele calculatorcode en fictieve lokale gegevens.');
}finally{await context?.close();await browser.close();await new Promise(r=>server.close(r))}
