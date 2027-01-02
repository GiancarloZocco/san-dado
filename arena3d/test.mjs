import {chromium} from 'playwright';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:390,height:780}});
const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,300))});p.on('pageerror',e=>errs.push(e.message));
await p.goto(new URL('./dist/index.html',import.meta.url).href);
await p.waitForFunction(()=>window.__t,null,{timeout:90000}).catch(()=>{});
const shot=n=>p.screenshot({path:`s_${n}.png`,timeout:90000});
const adv=async s=>{await p.evaluate(async s=>{for(let i=0;i<s*30;i++){window.__t.step(1/30);await 0;await 0;await 0;}},s)};
await p.evaluate(()=>window.__t.freeze());
const seq=process.argv.slice(2).length?process.argv.slice(2):['x:0.5','a','x:0.75','x:2.5','f','x:1.9','x:2','h','x:2.2','x:1.6','x:0.5','x:2'];
let i=0;for(const s of seq){if(s.startsWith('x:')){await adv(+s.slice(2));await shot(String(i++).padStart(2,'0'));}else await p.evaluate(id=>window.__t.run(id),s);}
console.log(await p.evaluate(()=>window.__t&&window.__t.info()),errs.slice(0,8));await b.close();
