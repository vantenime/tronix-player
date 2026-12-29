// Taps, swipes and auto-hide on the player. Usage: node test/gesture-test.js page.html
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:360,height:700}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
const html=fs.readFileSync(path.resolve(process.argv[2]||'app/src/main/assets/index.html'),'utf8');
await p.route('http://butr.test/**',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}));await p.goto('http://butr.test/');await p.waitForTimeout(500);
const quiet=()=>p.evaluate(()=>document.querySelector('#player').classList.contains('quiet'));
const time=()=>p.textContent('#pel'), hud=()=>p.evaluate(()=>document.querySelector('#hud').textContent);
const drag=async(x1,y1,x2,y2)=>{await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x2,y2,{steps:6});await p.mouse.up()};
const tap=async()=>{await p.mouse.click(180,220);await p.waitForTimeout(450)};
await p.click('.bigplay');await p.waitForTimeout(700);
console.log('controls shown at start:',!await quiet());
await tap();console.log('tap hides:',await quiet());await tap();console.log('tap shows:',!await quiet());
await p.waitForTimeout(4800);console.log('auto hides:',await quiet());await tap();
await drag(80,300,80,200);console.log('left swipe:',await hud());await drag(290,300,290,200);console.log('right swipe:',await hud());
const a=await time();await drag(60,200,260,205);await p.waitForTimeout(500);console.log('seek swipe:',a,'->',await time());
const c=await time();await p.mouse.click(320,220);await p.mouse.click(320,220);await p.waitForTimeout(500);console.log('double tap forward:',c,'->',await time());
await p.mouse.move(180,220);await p.mouse.down();await p.waitForTimeout(800);console.log('hold:',await hud());await p.mouse.up();
await p.click('#player [data-act=panel]');await p.mouse.click(20,200);console.log('outside tap closes panel:',await p.locator('#panel').isHidden());
console.log('errors:',errors);await br.close()})();
