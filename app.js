/* Mental Athletics: app
   Leest content.js (globale constanten MODS, DAYS, DN, STEPS, STARTERS, MOODS, LINES, TINT). */
{
const KEY='ma-v3',TOTAL=72;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>iso(new Date());
const fmt=d=>new Date(d+'T12:00').toLocaleDateString('nl-NL',{weekday:'short',day:'numeric',month:'short'});
const fresh=()=>({sound:true,rem:{time:'19:00'},remAsked:false,backupAt:null,backupN:0,backupSkip:0,installAsked:false,name:'',route:null,mod:0,week:1,sel:null,tab:'vandaag',flow:{},log:[],checkins:[],seen:false,logf:null});
function demo(){const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return iso(d)};
 const keepCi=S.checkins.filter(c=>c.date===today());
 return Object.assign(fresh(),{name:S.name||'',route:'actief',mod:1,week:2,seen:true,tab:S.tab,
 checkins:[{date:ago(19),mood:'Moe'},{date:ago(16),mood:'Onrustig'},{date:ago(14),mood:'Nieuwsgierig'},{date:ago(12),mood:'Onrustig'},{date:ago(2),mood:'Moe'},...keepCi],
 log:[{id:1,mod:0,week:4,day:'Vr',date:ago(19),eff:5,calm:7,mood:'Moe',text:'Tijdens het fietsen merkte ik dat mijn schouders omhoog kropen zodra ik aan werk dacht. Eerder dan normaal, dus winst.'},
 {id:2,mod:1,week:1,day:'Ma',date:ago(16),eff:4,calm:6,mood:'Onrustig',text:'Koffie als haak werkt. Na het eerste kopje meteen de warming-up, geen discussie met mezelf.'},
 {id:3,mod:1,week:1,day:'Wo',date:ago(14),eff:6,calm:5,mood:'Nieuwsgierig',text:'Beginnen was lastig na een lange werkdag. Wat hielp: tas stond al klaar bij de deur.'},
 {id:4,mod:1,week:1,day:'Vr',date:ago(12),eff:6,calm:8,mood:'Onrustig',text:'Mobiliteit na de training houden. Kleinste versie: 3 minuten heupen en rug.'},
 {id:5,mod:1,week:2,day:'Ma',date:ago(2),eff:7,calm:6,mood:'Moe',text:'Bijna overgeslagen. De haak was er wel, maar ik had geen plan B voor als het regent.'}]})}
let S;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S&&window.claude?.hot?.data?.log)S=window.claude.hot.data;
if(!S||!Array.isArray(S.log))S=fresh();
S=Object.assign(fresh(),S);
window.claude?.hot?.snapshot?.(()=>S);
/* ---------- opslag: alleen op dit apparaat ----------
   Er gaat niets naar een server: geen account, geen cloud. Zo verwerken wij geen persoonsgegevens.
   Bewaren en verhuizen gaat met een reisbestand (.json) dat de gebruiker zelf bewaart. */
try{Promise.resolve(navigator.storage?.persist?.()).catch(()=>{})}catch(e){}
try{localStorage.removeItem('ma-id')}catch(e){}
if(/^#r-/.test(location.hash)){try{history.replaceState(null,'',location.pathname)}catch(e){location.hash=''}}
delete S.cal;delete S.calToken;
let lastJSON=null;
function upcoming(n){const out=[];let m=S.mod,w=S.week;
 while(out.length<n&&m<6){for(const d of DAYS){if(out.length>=n)break;if(!entry(m,w,d))out.push({day:d,mod:m,week:w,title:DN[d]+' · '+MODS[m].d[d].p+' · '+MODS[m].n,q:MODS[m].d[d].q})}w++;if(w>4){w=1;m++}}return out}
const snap=()=>JSON.stringify(Object.assign({},S,{updatedAt:0}));
const save=()=>{const j=snap();if(j===lastJSON)return;lastJSON=j;S.updatedAt=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
async function giveFile(name,type,text,kind){
 const blob=new Blob([text],{type});
 if(kind==='cal'&&isIOS()){const u=URL.createObjectURL(blob);location.href=u;setTimeout(()=>URL.revokeObjectURL(u),60000);return true}
 if(kind!=='cal'&&navigator.canShare&&matchMedia('(pointer:coarse)').matches){try{const f=new File([blob],name,{type});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Mental Athletics'});return true}}catch(e){if(e&&e.name==='AbortError')return false}}
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return true}
async function backup(){
 const data=JSON.stringify({app:'mental-athletics',versie:1,bewaard:new Date().toISOString(),state:Object.assign({},S,{tab:'vandaag'})});
 if(!await giveFile('mental-athletics-reis-'+today()+'.json','application/json',data,'reis'))return;
 S.backupAt=today();S.backupN=S.log.length;render();toast('Je reisbestand is gemaakt. Bewaar het op een veilige plek.')}
async function restore(file){
 let d=null;try{d=JSON.parse(await file.text())}catch(e){}
 if(!d||d.app!=='mental-athletics'||!d.state||!Array.isArray(d.state.log)){toast('Dit is geen reisbestand van Mental Athletics');return}
 const keep=S;S=Object.assign(fresh(),d.state,{tab:'vandaag',seen:true});delete S.cal;delete S.calToken;lastJSON=null;render();
 toast('Je reis is teruggezet',()=>{S=keep;lastJSON=null;render()})}
const entry=(m,w,d)=>S.log.find(e=>e.mod===m&&e.week===w&&e.day===d);
const modDone=m=>S.log.filter(e=>e.mod===m).length;
const weekDone=(m,w)=>DAYS.every(d=>entry(m,w,d));
const nextDay=()=>DAYS.find(d=>!entry(S.mod,S.week,d))||'Vr';
const ciToday=()=>{const c=S.checkins.filter(c=>c.date===today()).pop();return c?c.mood:null};
const fullWeeks=()=>{let n=0;for(let m=0;m<6;m++)for(let w=1;w<=4;w++)if(weekDone(m,w))n++;return n};
const pct=()=>Math.round(S.log.length/TOTAL*100);
const view=$('view');
let chartRO=null,boostUntil=0,lastTab=null,sparkAt=0,mode=null,BP=null;

function render(){
 document.documentElement.style.setProperty('--acc',MODS[S.mod].c);
 document.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===S.tab));
 $('where').innerHTML=`Wereld ${S.mod+1} van 6 · <b>${esc(MODS[S.mod].n)}</b> · week ${S.week} van 4`;
 if(chartRO){chartRO.disconnect();chartRO=null}
 ({vandaag:vToday,reis:vJourney,log:vLog,inzicht:vInsight})[S.tab]();
 if(S.tab!==lastTab){view.classList.remove('fade');void view.offsetWidth;view.classList.add('fade');lastTab=S.tab}
 save();
}
const go=(tab)=>{S.tab=tab;render();document.querySelector('.panel').scrollTo?.({top:0})};

/* ---------- Vandaag ---------- */
function vToday(){
 const m=S.mod,M=MODS[m],day=S.sel&&DAYS.includes(S.sel)?S.sel:nextDay(),D=M.d[day],id=`${m}-${S.week}-${day}`;
 const e=entry(m,S.week,day),h=new Date().getHours(),greet=h<6?'Goedenacht':h<12?'Goedemorgen':h<18?'Goedemiddag':'Goedenavond',ci=ciToday();
 const route=S.route||'bank';
 let body;
 if(e)body=ceremony(m,day,e);
 else{
  const f=S.flow[id]||(S.flow[id]={step:0,eff:0,calm:0,text:'',mini:false}),st=f.step;
  const steps=`<ol class="stepper">${STEPS.map((s,i)=>`<li class="${i===st?'on':i<st?'ok':''}"><button data-s="${i}" ${i>st?'disabled':''}>${i+1}. ${s}</button></li>`).join('')}</ol>`;
  const scale=(k,label,lo,hi)=>`<div class="scale"><p>${label}<output>${f[k]||''}</output></p><div class="chips" role="group" aria-label="${label}">${Array.from({length:10},(_,i)=>`<button data-k="${k}" data-v="${i+1}" aria-pressed="${f[k]===i+1}">${i+1}</button>`).join('')}</div><div class="ends"><span>${lo}</span><span>${hi}</span></div></div>`;
  const parts=f.mini?[
   `<p class="lab">Kernversie · ongeveer 2 minuten</p><p class="task">Beweeg 2 minuten op je eigen manier: loop een rondje, rek je uit of loop een trap op en af. Daarna doen we samen één ademhaling.</p>
    <div class="acts"><button class="btn main" id="m0">Gedaan, één ademhaling</button><button class="link" id="full">Toch de hele sessie</button></div>`,
   `${scale('calm','Hoeveel rust voel je nu in je hoofd?','onrustig','helemaal rustig')}
    <div class="acts"><button class="btn main" id="n1" ${f.calm?'':'disabled'}>Verder</button></div>`,
   `<p class="lab">Eén vraag</p><p class="q">${esc(D.q)}</p>
    <textarea id="txt" aria-label="Je antwoord" placeholder="Eén zin is genoeg vandaag.">${esc(f.text)}</textarea>
    <div class="acts"><button class="btn main" id="sv" ${f.text.trim()?'':'disabled'}>Opslaan in je logboek</button></div>`]:[
   `<p class="lab">Opdracht · ${route==='bank'?'Weer in beweging':'Al actief'}</p><p class="task">${esc(D[route])}</p>
    <div class="acts">${/box breathing/i.test(D[route])?'<button class="btn" id="box">Start box breathing</button>':''}<button class="btn main" id="n0">Gedaan, verder</button><button class="link" id="swap">Past dit niet? Kies de andere route</button></div>
    <button class="link" id="mini">Zware dag? Doe alleen de kern, in 2 minuten</button>`,
   `${scale('eff','Hoe zwaar was het?','licht','maximaal')}${scale('calm','Hoeveel rust voel je nu in je hoofd?','onrustig','helemaal rustig')}
    <div class="acts"><button class="btn main" id="n1" ${f.eff&&f.calm?'':'disabled'}>Verder</button></div>`,
   `<p class="lab">Reflectie</p><p class="q">${esc(D.q)}</p>
    <div class="starters">${STARTERS.map(s=>`<button data-st="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <textarea id="txt" aria-label="Je antwoord" placeholder="Schrijf wat er nu in je opkomt.">${esc(f.text)}</textarea>
    <div class="acts"><button class="btn main" id="sv" ${f.text.trim()?'':'disabled'}>Opslaan in je logboek</button><button class="link" id="land2">Eerst landen? Drie ademhalingen</button></div>`];
  body=steps+parts[st];
 }
 view.innerHTML=`<div class="hrow"><p class="hello">${greet}${S.name?', '+esc(S.name):''}.${ci?` <span>Je kwam binnen: <b>${esc(ci.toLowerCase())}</b></span>`:''}</p><button class="pill" id="land"><i></i>Even landen</button></div>
 <div class="jr"><span>${S.log.length} van ${TOTAL} sessies</span><div class="pbar"><i style="width:${pct()}%"></i></div></div>
 <p class="k">Wereld ${m+1} · ${esc(M.n)} · week ${S.week} van 4</p><h2>${DN[day]} · ${D.p}</h2>
 <div class="week" role="group" aria-label="Sessies deze week">${DAYS.map(d=>`<button class="wd${entry(m,S.week,d)?' ok':''}" id="d-${d}" data-d="${d}" aria-pressed="${d===day}"><b>${d}</b>${M.d[d].p}</button>`).join('')}</div>
 <div class="card">${body}</div>
 <details class="about"><summary>Waar gaat deze wereld over?</summary><p>${esc(M.m)}</p></details>`;
 view.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{S.sel=b.dataset.d;render()});
 $('land').onclick=()=>breathe('rust',3);
 if(e){bindCeremony(day);return}
 const f=S.flow[id];
 view.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{f.step=+b.dataset.s;render()});
 if(f.step===0&&f.mini){$('m0').onclick=()=>{f.step=1;save();breathe('rust',1)};$('full').onclick=()=>{f.mini=false;render()}}
 else if(f.step===0){$('mini').onclick=()=>{f.mini=true;render()};const bx=$('box');if(bx)bx.onclick=()=>breathe('box',4);$('n0').onclick=()=>{f.step=1;render()};$('swap').onclick=()=>{S.route=route==='bank'?'actief':'bank';render();toast('Route aangepast')}}
 if(f.step===1){view.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{f[b.dataset.k]=+b.dataset.v;render()});$('n1').onclick=()=>{f.step=2;render();$('txt').focus({preventScroll:true})}}
 if(f.step===2){const ta=$('txt');
  ta.oninput=ev=>{f.text=ev.target.value;$('sv').disabled=!f.text.trim();save()};
  if(!f.mini)view.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const s=b.dataset.st.replace(' …',' ');ta.value=(ta.value.trim()?ta.value.trimEnd()+'\n':'')+s;f.text=ta.value;$('sv').disabled=false;ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length);save()});
  $('sv').onclick=()=>{S.log.push({id:Date.now(),mod:m,week:S.week,day,date:today(),eff:f.mini?0:f.eff,calm:f.calm,mood:ci||undefined,mini:f.mini||undefined,text:f.text.trim()});delete S.flow[id];S.sel=day;sparkAt=performance.now();chime();buzz([20,80,40]);render();if(innerWidth<900)scrollTo({top:0,behavior:still?'auto':'smooth'})}
  const l2=$('land2');if(l2)l2.onclick=()=>breathe('rust',3)}
}
function ceremony(m,day,e){
 const M=MODS[m],n=S.log.length,nd=DAYS[DAYS.indexOf(day)+1],seal=`<div class="seal" aria-hidden="true">✓</div>`;
 if(day==='Vr'&&weekDone(m,S.week)){
  if(S.week<4){const ws=DAYS.map(d=>entry(m,S.week,d));
   return `<div class="cer">${seal}<h3>Week ${S.week} voltooid</h3><p class="lab">${n} van ${TOTAL} sessies · ${pct()}% van je reis</p>
   ${ws.map(x=>`<blockquote><small>${DN[x.day]}</small>${esc(x.text)}</blockquote>`).join('')}
   <div class="carry"><p class="lab">Neem deze vraag mee naar week ${S.week+1}</p><p class="q">${esc(M.d.Ma.q)}</p></div>
   <div class="acts"><button class="btn main" id="adv">Door naar week ${S.week+1}</button></div></div>`}
  const mine=S.log.filter(x=>x.mod===m),first=mine[0],last=mine[mine.length-1],nx=MODS[m+1];
  return `<div class="cer">${seal}<h3>${esc(M.n)} voltooid</h3><p class="lab">Wereld ${m+1} van 6 · ${pct()}% van je reis</p>
   <blockquote><small>Je eerste woorden hier</small>${esc(first.text)}</blockquote><blockquote><small>Je laatste woorden hier</small>${esc(last.text)}</blockquote>
   ${nx?`<div class="carry"><p class="lab">Je volgende wereld: ${esc(nx.n)}</p><p class="q">${esc(nx.m)}</p></div><div class="acts"><button class="btn main" id="adv">Reis door naar ${esc(nx.n)}</button></div>`:`<div class="carry"><p class="q">Je hebt de hele reis gemaakt. Lees terug wat je onderweg schreef.</p></div><div class="acts"><button class="btn main" id="tolog">Open je logboek</button></div>`}</div>`}
 const miss=DAYS.find(d=>!entry(m,S.week,d));
 const target=nd&&!entry(m,S.week,nd)?nd:miss;
 return `<div class="cer">${seal}<h3>${e.mini?'Kern gedaan':'Sessie voltooid'}</h3><p class="lab">${e.mini?'Ook op een zware dag kwam je opdagen. Dat telt. · ':''}${n} van ${TOTAL} sessies · ${pct()}% van je reis</p>
  <blockquote>${esc(e.text)}</blockquote>
  ${target?`<div class="carry"><p class="lab">Neem deze vraag mee naar ${DN[target].toLowerCase()}</p><p class="q">${esc(M.d[target].q)}</p></div>
  <div class="acts"><button class="btn main" id="nx" data-go="${target}">Tot ${DN[target].toLowerCase()}</button></div>`:''}${offer()}</div>`;
}
function offer(){
 if(!S.remAsked)return `<div class="offer"><h4>Zullen we je herinneren?</h4><p>Je sessies komen in je eigen agenda, met de vraag van die dag erin.</p>${remControls()}<button class="link" id="remno">Nee, dank je</button></div>`;
 const n=S.log.length;if(n-(S.backupN||0)>=6&&n-(S.backupSkip||0)>=6)return `<div class="offer"><h4>Bewaar je reis</h4><p>Je woorden staan alleen op dit apparaat. Bewaar af en toe een reisbestand, bijvoorbeeld in iCloud of Google Drive. Dan raak je ze nooit kwijt.</p><div class="acts"><button class="btn main" id="bk">Reis bewaren</button><button class="link" id="bkno">Later</button></div></div>`;
 if(S.log.length>=2&&!S.installAsked&&!standalone())return `<div class="offer"><h4>Zet je reis op je beginscherm</h4><p>${installHint()}</p><div class="acts">${deferredPrompt?'<button class="btn main" id="inst">Installeren</button>':''}<button class="link" id="instno">Later</button></div></div>`;
 return '';
}
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const installHint=()=>isIOS()?'Tik in Safari op het deelicoon en kies "Zet op beginscherm". Dan opent Mental Athletics als een eigen app.':deferredPrompt?'Dan opent Mental Athletics als een eigen app, zonder browserbalk.':'Kies in het menu van je browser "Installeren" of "Toevoegen aan startscherm".';
let deferredPrompt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e});
function remControls(){const opts=[];for(let h=6;h<=22;h++)for(const mm of ['00','30'])opts.push(String(h).padStart(2,'0')+':'+mm);
 return `<div class="field"><label for="rt">Hoe laat wil je trainen?</label><select id="rt">${opts.map(o=>`<option${o===S.rem.time?' selected':''}>${o}</option>`).join('')}</select></div>
 <div class="acts"><button class="btn main" id="calD">Zet in je agenda</button></div>
 <p class="note">Op maandag, woensdag en vrijdag, voor alle sessies die nog komen. Loop je voor of achter, of kies je een andere tijd? Zet ze dan opnieuw in je agenda, dan schuiven de afspraken mee. Google Agenda op een computer: Instellingen, Importeren.</p>`}
function bindRem(){const rt=$('rt');if(!rt)return;rt.onchange=()=>{S.rem.time=rt.value;save()};
 $('calD').onclick=async()=>{const now=new Date(),items=planDates(upcoming(TOTAL),S.rem.time,now);if(!items.length){toast('Er staan geen sessies meer open');return}
  if(!await giveFile('mental-athletics-agenda.ics','text/calendar',buildIcs(items,S.rem.time,location.origin,now),'cal'))return;
  const was=S.remAsked;S.remAsked=true;save();if(!was&&S.tab==='vandaag')render();toast('Open het bestand om je sessies toe te voegen')}}
function bindCeremony(){
 bindRem();const rn=$('remno');if(rn)rn.onclick=()=>{S.remAsked=true;render()};
 const bk=$('bk');if(bk)bk.onclick=backup;const bkn=$('bkno');if(bkn)bkn.onclick=()=>{S.backupSkip=S.log.length;render()};
 const ino=$('instno');if(ino)ino.onclick=()=>{S.installAsked=true;render()};
 const ins=$('inst');if(ins)ins.onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();try{await deferredPrompt.userChoice}catch(e){}deferredPrompt=null;S.installAsked=true;render()};
 const nx=$('nx');if(nx)nx.onclick=()=>{S.sel=nx.dataset.go;render()};
 const tl=$('tolog');if(tl)tl.onclick=()=>go('log');
 const a=$('adv');if(a)a.onclick=()=>{if(S.week<4){S.week++;boostUntil=performance.now()+900}else if(S.mod<5){S.mod++;S.week=1;boostUntil=performance.now()+1800}S.sel=null;render()};
}

/* ---------- Reis ---------- */
function vJourney(){
 view.innerHTML=`<h2>Je reis</h2><p class="lab" style="margin-top:10px">Zes werelden, 24 weken, ${TOTAL} sessies. Elke wereld opent als je de vorige hebt afgerond.</p>
 <div class="stops">${MODS.map((M,i)=>{const st=i<S.mod?'done':i===S.mod?'now':'next',c=modDone(i);
  return `<div class="stop ${st}" id="stop-${i}" style="--c:${M.c}"><div class="orb"></div><div>
   <p class="lab">Wereld ${i+1} · <b>${st==='done'?'afgerond':st==='now'?'je bent hier':'opent na wereld '+i}</b></p><h3>${esc(M.n)}</h3>
   <p class="tx">${esc(M.m)}</p>
   ${st!=='next'?`<div class="dots" aria-label="${c} van 12 sessies">${Array.from({length:12},(_,k)=>`<i class="${k<c?'f':''}"></i>`).join('')}</div>`:''}
   ${st==='now'?`<div class="acts" style="margin-top:14px"><button class="btn main" data-today>Verder met week ${S.week}</button></div>`:''}
   ${st==='done'&&c?`<button class="link" data-read="${i}">Lees je ${c} reflecties</button>`:''}</div></div>`}).join('')}</div>`;
 view.querySelectorAll('[data-today]').forEach(b=>b.onclick=()=>go('vandaag'));
 view.querySelectorAll('[data-read]').forEach(b=>b.onclick=()=>{S.logf=+b.dataset.read;go('log')});
}

/* ---------- Logboek ---------- */
function vLog(){
 const mods=[...new Set(S.log.map(e=>e.mod))].sort();
 const L=[...S.log].filter(e=>S.logf==null||e.mod===S.logf).reverse();
 view.innerHTML=`<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;align-items:end"><h2>Logboek</h2>${S.log.length?'<button class="btn" id="copy">Kopieer alles</button>':''}</div>
 ${mods.length>1?`<div class="filters" role="group" aria-label="Filter op wereld"><button data-f="" aria-pressed="${S.logf==null}">Alles</button>${mods.map(i=>`<button data-f="${i}" aria-pressed="${S.logf===i}">${esc(MODS[i].n)}</button>`).join('')}</div>`:''}
 ${L.length?L.map(e=>`<div class="entry"><div class="meta"><b>${esc(MODS[e.mod].n)}</b><span>week ${e.week} · ${DN[e.day]}</span><span>${esc(fmt(e.date))}</span><span>${e.mini?'kernversie · rust '+e.calm:'zwaar '+e.eff+' · rust '+e.calm}</span>${e.mood?`<span>binnengekomen ${esc(e.mood.toLowerCase())}</span>`:''}</div>
  <p class="eq">${esc(MODS[e.mod].d[e.day].q)}</p><p class="et">${esc(e.text)}</p><button class="link" data-x="${e.id}">Verwijderen</button></div>`).join('')
  :`<div class="empty"><p class="serif">Hier komt je verhaal.</p><p>Elke reflectie die je schrijft, bewaar je hier. Over een paar weken lees je terug hoe je bent veranderd.</p><div class="acts"><button class="btn main" id="start">Naar je eerste sessie</button></div></div>`}`;
 view.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{S.logf=b.dataset.f===''?null:+b.dataset.f;render()});
 view.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const i=S.log.findIndex(e=>e.id==b.dataset.x),[gone]=S.log.splice(i,1);render();toast('Reflectie verwijderd',()=>{S.log.splice(i,0,gone);render()})});
 const st=$('start');if(st)st.onclick=()=>go('vandaag');
 const cp=$('copy');if(cp)cp.onclick=async()=>{const t=S.log.map(e=>`${MODS[e.mod].n}, week ${e.week} ${DN[e.day]} (${e.date}) · zwaar ${e.eff}, rust ${e.calm}\n${MODS[e.mod].d[e.day].q}\n${e.text}`).join('\n\n');try{await navigator.clipboard.writeText(t);toast('Gekopieerd')}catch(err){toast('Kopiëren lukte niet')}};
}

/* ---------- Inzicht ---------- */
function vInsight(){
 const n=S.log.length,avg=(a,k)=>a.length?a.reduce((s,e)=>s+e[k],0)/a.length:0,nl=x=>x.toFixed(1).replace('.',',');
 let html=`<h2>Inzicht</h2>`;
 if(n<2)html+=`<div class="empty"><p class="serif">Na een paar sessies zie je hier patronen.</p><p>Hoe je binnenkomt, hoe je eruit gaat, en hoe je woorden veranderen. Doe nog ${2-n} ${2-n===1?'sessie':'sessies'} om je eerste inzicht te openen.</p></div>`;
 else{
  const byMood=Object.keys(MOODS).map(k=>{const a=S.log.filter(e=>e.mood===k);return{k,n:a.length,c:avg(a,'calm')}}).filter(x=>x.n);
  const first=S.log[0],last=S.log[n-1];
  html+=`<div class="figs"><div class="fg"><b>${n}</b><small>sessies gedaan</small></div><div class="fg"><b>${fullWeeks()}</b><small>volle weken</small></div><div class="fg"><b>${nl(avg(S.log,'calm'))}</b><small>gem. rust na een sessie</small></div></div>
  <div class="blk"><h3>Rust en inspanning per sessie</h3><div class="fig"><svg id="ch" role="img" aria-label="Lijngrafiek van rust en inspanning per sessie"></svg></div>
   <div class="legend"><span><i style="background:var(--acc)"></i>Rust in je hoofd</span><span><i style="background:var(--faint)"></i>Inspanning</span></div></div>
  ${byMood.length?`<div class="blk"><h3>Hoe je binnenkwam, en hoe je eruit ging</h3><p class="lab" style="margin:6px 0 10px">Gemiddelde rust na de sessie, per stemming bij binnenkomst.</p>
   ${byMood.map(x=>`<div class="row"><span style="color:var(--ink)">${x.k}</span><div class="meter"><i style="width:${x.c*10}%"></i></div><span>${nl(x.c)} rust · ${x.n}×</span></div>`).join('')}</div>`:''}
  <div class="blk"><h3>Toen en nu</h3><div class="tn"><blockquote><small>${esc(fmt(first.date))} · je eerste woorden</small>${esc(first.text)}</blockquote><blockquote><small>${esc(fmt(last.date))} · je laatste woorden</small>${esc(last.text)}</blockquote></div></div>`;
 }
 html+=`<div class="blk"><h3>Jij</h3>
  <div class="field"><label for="nm2">Hoe mag ik je noemen?</label><input type="text" id="nm2" maxlength="30" value="${esc(S.name)}" placeholder="Je voornaam"></div>
  <div class="field"><label>Je route</label><div class="seg" role="group" aria-label="Route"><button data-r="bank" aria-pressed="${(S.route||'bank')==='bank'}">Weer in beweging</button><button data-r="actief" aria-pressed="${S.route==='actief'}">Al actief</button></div></div>
  <div class="acts"><button class="btn" id="replay">Opening opnieuw bekijken</button><button class="btn" id="demo">Voorbeeldtraject laden</button><button class="link" id="reset">Opnieuw beginnen</button></div></div>
 <div class="blk"><h3>Herinneringen</h3>${remControls()}</div>
 <div class="blk"><h3>Op je beginscherm</h3><p class="lab" style="margin-top:8px">${standalone()?'Mental Athletics staat al als app op dit apparaat.':installHint()}</p>${!standalone()&&deferredPrompt?'<div class="acts"><button class="btn main" id="inst">Installeren</button></div>':''}</div>
 <div class="blk"><h3>Je reis bewaren</h3>
  <p class="lab" style="margin-top:8px">Alles wat je hier schrijft, staat alleen op dit apparaat. Wij kunnen het niet zien. Bewaar daarom af en toe een reisbestand, bijvoorbeeld in iCloud of Google Drive. Daarmee zet je je reis terug, ook op een nieuwe telefoon.</p>
  <div class="acts" style="margin-top:12px"><button class="btn" id="bk">Reis bewaren als bestand</button><button class="btn" id="rs">Reis terugzetten</button></div>
  <input type="file" id="rsf" accept=".json,application/json" hidden>
  <p class="note">${S.backupAt?'Laatst bewaard op '+esc(fmt(S.backupAt))+'.':'Je hebt nog geen reisbestand bewaard.'}</p></div>`;
 view.innerHTML=html;
 const s=$('ch');if(s){const draw=()=>{const W=s.clientWidth,H=s.clientHeight,L=28,R=10,T=10,B=24,N=S.log.length,x=i=>L+(N<2?0:i*(W-L-R)/(N-1)),y=v=>T+(10-v)*(H-T-B)/9;
  const path=k=>{let p='',up=true;S.log.forEach((e,i)=>{if(!e[k]){up=true;return}p+=`${up?'M':'L'}${x(i).toFixed(1)},${y(e[k]).toFixed(1)}`;up=false});return p};
  s.innerHTML=[1,5,10].map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(238,232,220,.08)"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end" font-size="12" fill="#646b78">${v}</text>`).join('')
  +`<path d="${path('eff')}" fill="none" stroke="#646b78" stroke-width="1.5" stroke-dasharray="4 4"/><path d="${path('calm')}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round"/>`
  +S.log.map((e,i)=>`<circle cx="${x(i)}" cy="${y(e.calm)}" r="3.5" fill="var(--acc)"/>`).join('')
  +`<text x="${L}" y="${H-4}" font-size="12" fill="#646b78">sessie 1</text><text x="${W-R}" y="${H-4}" font-size="12" fill="#646b78" text-anchor="end">sessie ${N}</text>`};
  chartRO=new ResizeObserver(draw);chartRO.observe(s)}
 bindRem();$('bk').onclick=backup;$('rs').onclick=()=>$('rsf').click();$('rsf').onchange=ev=>{const f=ev.target.files[0];ev.target.value='';if(f)restore(f)};
 const ins=$('inst');if(ins)ins.onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();try{await deferredPrompt.userChoice}catch(e){}deferredPrompt=null;render()};
 $('nm2').onchange=ev=>{S.name=ev.target.value.trim();save();toast('Opgeslagen')};
 view.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{S.route=b.dataset.r;render()});
 $('replay').onclick=()=>startIntro(true);
 $('demo').onclick=()=>{const keep=S;S=demo();render();toast('Voorbeeldtraject geladen',()=>{S=keep;render()})};
 let armed=false;$('reset').onclick=ev=>{if(!armed){armed=true;ev.target.textContent='Zeker weten? Klik nogmaals';return}const keep=S;S=Object.assign(fresh(),{name:S.name,seen:true});render();toast('Je reis is gewist',()=>{S=keep;render()})};
}

let tt;
function toast(msg,undo){$('tmsg').textContent=msg;$('undo').style.display=undo?'':'none';$('undo').onclick=()=>{undo&&undo();$('toast').classList.remove('on')};$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),5000)}
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{if(b.dataset.t==='log'&&S.tab!=='log')S.logf=null;go(b.dataset.t)});

/* ---------- geluid ---------- */
let AC=null,master,wind,windF,brG,brF,droneF;
function audioInit(){if(AC)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C();
 master=AC.createGain();master.gain.value=0;const comp=AC.createDynamicsCompressor();master.connect(comp);comp.connect(AC.destination);
 droneF=AC.createBiquadFilter();droneF.type='lowpass';droneF.frequency.value=520;droneF.Q.value=.6;const dg=AC.createGain();dg.gain.value=.05;droneF.connect(dg);dg.connect(master);
 [[55,'sine',0],[55.4,'sine',0],[82.41,'triangle',-4],[110,'sine',3],[164.81,'sine',-6],[220.5,'sine',2]].forEach(([f,t,dt],i)=>{const o=AC.createOscillator();o.type=t;o.frequency.value=f;o.detune.value=dt;const g=AC.createGain();g.gain.value=i>3?.25:.6;o.connect(g);g.connect(droneF);o.start()});
 const lfo=AC.createOscillator();lfo.frequency.value=.045;const lg=AC.createGain();lg.gain.value=220;lfo.connect(lg);lg.connect(droneF.frequency);lfo.start();
 const buf=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate),dd=buf.getChannelData(0);let b0=0;for(let i=0;i<dd.length;i++){const w=Math.random()*2-1;b0=.985*b0+.015*w;dd[i]=w*.35+b0*3}
 const mk=()=>{const n=AC.createBufferSource();n.buffer=buf;n.loop=true;n.start();return n};
 windF=AC.createBiquadFilter();windF.type='bandpass';windF.frequency.value=380;windF.Q.value=.8;wind=AC.createGain();wind.gain.value=.015;mk().connect(windF);windF.connect(wind);wind.connect(master);
 brF=AC.createBiquadFilter();brF.type='lowpass';brF.frequency.value=400;brG=AC.createGain();brG.gain.value=0;mk().connect(brF);brF.connect(brG);brG.connect(master);}
function audioOn(){if(S.sound===false)return;audioInit();if(!AC)return;AC.resume?.();master.gain.setTargetAtTime(.55,AC.currentTime,1.2);drawSnd()}
function audioOff(){if(AC)master.gain.setTargetAtTime(0,AC.currentTime,.3);drawSnd()}
function audioTick(b,vv){if(!AC||S.sound===false)return;const t=AC.currentTime;
 wind.gain.setTargetAtTime(.012+Math.min(.16,vv*.11),t,.25);windF.frequency.setTargetAtTime(320+Math.min(1600,vv*1100),t,.3);
 brG.gain.setTargetAtTime(b*.16,t,.12);brF.frequency.setTargetAtTime(280+b*1300,t,.15)}
function chime(vol){if(!AC||S.sound===false)return;const t=AC.currentTime,v=vol||1;[[523.25,0],[783.99,.09],[1046.5,.18],[1318.5,.3]].forEach(([f,d])=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.07*v,t+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+3.2);o.connect(g);g.connect(master);o.start(t+d);o.stop(t+d+3.4)})}
function buzz(p){if(S.sound!==false&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}}
function drawSnd(){const on=S.sound!==false;$('snd').innerHTML=on?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';$('snd').setAttribute('aria-pressed',String(on))}
$('snd').onclick=()=>{S.sound=S.sound===false;save();S.sound?audioOn():audioOff()};
drawSnd();
addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend?.();else if(S.sound!==false)AC.resume?.()});

/* ---------- cosmos + opening ---------- */
const cv=$('sky'),cx=cv.getContext('2d'),stage=$('stage');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=0,H=0,dpr=1,mx=0,my=0,tmx=0,tmy=0,hits=[],intro=true,first=!S.seen,sc='lines',sc0=performance.now(),timers=[];
let last=null,v=.05,I=0,cyF=.5,zF=0,rK=.7;
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const stars=Array.from({length:620},()=>({a:rnd()*6.283,k:.04+rnd()*1.2,d0:rnd(),r:rnd(),p:rnd()*6.28}));
const NEB=['#16335f','#0f4a4f','#5a3d1c','#2a4a7a','#123a5a','#4a3418'].map((c,i)=>({c,a:rnd()*6.283,k:.3+rnd()*.9,d0:i/6+rnd()*.1,r:.25+rnd()*.3}));
const base=MODS.map((_,i)=>i*1.9+0.6);
function size(){dpr=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr}
const ro=new ResizeObserver(()=>{size();if(still)frame(performance.now())});ro.observe(cv);
const T=(f,ms)=>timers.push(setTimeout(f,ms));
const ease=x=>1-(1-Math.min(1,Math.max(0,x)))**3;
const PAT={rust:[['Adem in',4,1],['Adem uit',4,0]],box:[['Adem in',4,1],['Vasthouden',4,1],['Adem uit',4,0],['Vasthouden',4,0]]};
function startBreath(kind,cycles,after){const lead=1.2,ph=[];let s0=lead,lv=0;
 for(let c=0;c<cycles;c++)for(const [l,d,to] of PAT[kind]){ph.push({s:s0,e:s0+d,from:lv,to,l,c});lv=to;s0+=d}
 BP={t0:performance.now(),ph,end:s0};put('<p class="br">Even landen.</p>');
 ph.forEach(p=>T(()=>buzz(p.to>p.from?[35]:p.to<p.from?[12,70,12]:[8]),p.s*1000));
 ph.forEach(p=>T(()=>put(`<p class="br">${p.l}${cycles>1?`<span class="brc">${p.c+1} van ${cycles}</span>`:''}</p>`),p.s*1000));
 T(()=>{put('');T(()=>{BP=null;after()},900)},s0*1000)}
function breathe(kind,cycles){if(intro)return;timers.forEach(clearTimeout);timers=[];intro=true;mode='breathe';first=false;
 $('skip').textContent='Stoppen';document.body.classList.remove('arrive');document.body.classList.add('intro');sc='breath';sc0=performance.now();
 startBreath(kind,cycles,()=>{put('<p class="br">Goed gedaan.</p>');T(endIntro,2000)});if(still)frame(performance.now())}
const put=h=>{stage.innerHTML=h};
function scene(n){
 sc=n;sc0=performance.now();
 if(n==='welcome'){put(`<p class="ln">${S.name?'Fijn dat je er weer bent, <em>'+esc(S.name)+'</em>.':'Fijn dat je er weer bent.'}</p>`);T(()=>scene('breath'),3500)}
 if(n==='breath')startBreath('rust',1,()=>scene(first?'name':ciToday()?'dive':'ask'));
 if(n==='name'){put(`<div class="ask"><h2>Hoe mag ik je noemen?</h2><p>Zo spreek ik je aan, de hele reis lang.</p><form class="nf" id="nf"><input type="text" id="nm" maxlength="30" autocomplete="given-name" placeholder="Je voornaam" value="${esc(S.name)}"><button class="btn main">Verder</button></form><button class="later" id="later">Overslaan</button></div>`);
  $('nf').onsubmit=ev=>{ev.preventDefault();S.name=$('nm').value.trim();save();scene('route')};$('later').onclick=()=>scene('route');setTimeout(()=>$('nm')?.focus({preventScroll:true}),300)}
 if(n==='route'){put(`<div class="ask"><h2>Waar begin je${S.name?', '+esc(S.name):''}?</h2><p>Je kunt dit later altijd aanpassen.</p><div class="routes"><button data-r2="bank"><b>Weer in beweging komen</b><span>Rustig opbouwen en plezier vinden in bewegen.</span></button><button data-r2="actief"><b>Ik ben al actief</b><span>Verdieping zoeken in wat je al doet.</span></button></div></div>`);
  stage.querySelectorAll('[data-r2]').forEach(b=>b.onclick=()=>{S.route=b.dataset.r2;save();scene('ask')})}
 if(n==='ask'){put(`<div class="ask"><h2>Hoe kom je vandaag binnen?</h2><p>Er is geen goed of fout antwoord. Alleen een beginpunt.</p><div class="moods">${Object.keys(MOODS).map(m=>`<button data-m="${m}">${m}</button>`).join('')}</div><button class="later" id="later">Liever niet zeggen</button></div>`);
  stage.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>choose(b.dataset.m));$('later').onclick=()=>choose(null)}
 if(n==='dive'){put('');T(()=>scene('title'),2800)}
 if(n==='title'){const m=ciToday(),M=MODS[S.mod],d=nextDay();
  const sub=m?esc(MOODS[m]):'Lichaam als spiegel. Hoofd als kompas.';
  const res=first?'':`<p>Je gaat verder met ${DN[d].toLowerCase()} · ${M.d[d].p.toLowerCase()}, in ${esc(M.n)}.</p>`;
  chime(.6);put(`<div class="ttl"><h1>Mental Athletics</h1><p>${sub}</p>${res}<button class="btn main go" id="go">${first?'Begin je reis':'Ga verder'}</button></div>`);$('go').onclick=endIntro}
 if(still)frame(performance.now());
}
function choose(m){if(m){S.checkins.push({date:today(),mood:m});S.checkins=S.checkins.slice(-120);save();render()}scene(still?'title':'dive')}
function gate(){sc='gate';sc0=performance.now();
 put(`<div class="ask gate"><p class="serif">${S.seen&&S.name?'Welkom terug, '+esc(S.name)+'.':'Mental Athletics'}</p><p>Zet je geluid aan en neem even de tijd.</p><button class="btn main" id="enter">Binnenkomen</button><button class="later" id="nosnd">Zonder geluid</button></div>`);
 $('enter').onclick=()=>{S.sound=true;audioOn();runIntro()};$('nosnd').onclick=()=>{S.sound=false;audioOff();runIntro()};}
function runIntro(){
 if(still){scene(first?'name':ciToday()?'title':'ask');return}
 if(!first){scene('welcome');return}
 let i=0;const next=()=>{if(i<LINES.length){put(`<p class="ln">${LINES[i++]}</p>`);T(next,3600)}else scene('breath')};scene('lines');next();
}
function startIntro(again){timers.forEach(clearTimeout);timers=[];intro=true;first=!!again||!S.seen;zF=0;document.body.classList.remove('arrive');document.body.classList.add('intro');runIntro()}
function endIntro(){if(!intro)return;if(mode!=='breathe'){S.tab='vandaag';S.sel=null}intro=false;mode=null;BP=null;$('skip').textContent='Opening overslaan';timers.forEach(clearTimeout);put('');S.seen=true;if(!S.route)S.route='bank';document.body.classList.remove('intro');document.body.classList.add('arrive');render();if(still)requestAnimationFrame(()=>frame(performance.now()))}
$('skip').onclick=endIntro;
addEventListener('keydown',e=>{if(intro&&e.key==='Escape')endIntro()});
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();tmx=(e.clientX-r.left)/W-.5;tmy=(e.clientY-r.top)/H-.5});
cv.addEventListener('click',e=>{if(intro)return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const h=hits.find(p=>Math.hypot(p.x-x,p.y-y)<p.r+16);if(h){go('reis');const el=$('stop-'+h.i);if(el){el.scrollIntoView({behavior:still?'auto':'smooth',block:'center'});el.classList.add('hl')}}});
function ell(x,y,rx,ry,a0,a1){cx.beginPath();cx.ellipse(x,y,rx,ry,0,a0,a1)}
function frame(ms){
 const dt=last===null||still?.016:Math.min(.05,(ms-last)/1000);last=ms;
 const t=ms/1000,st=(ms-sc0)/1000;
 mx+=(tmx-mx)*.04;my+=(tmy-my)*.04;
 const vt=intro?({gate:.03,lines:.05,welcome:.04,breath:.022,name:.016,route:.016,ask:.018,dive:1.5,title:.01})[sc]:(ms<boostUntil?.9:.006);
 if(still)v=0;else{v+=(vt-v)*Math.min(1,dt*(vt>.5?2.4:1.1));I+=v*dt}
 const zt=!intro?1:sc==='dive'?.22:sc==='title'?1:0,ct=intro?(sc==='dive'||sc==='title'?.42:.5):(W<560?.56:.54),rt=intro?.7:.95;
 const kk=still?1:Math.min(1,dt*(sc==='title'?1.1:1.6));zF+=(zt-zF)*kk;cyF+=(ct-cyF)*kk;rK+=(rt-rK)*kk;
 cx.setTransform(dpr,0,0,dpr,0,0);cx.globalAlpha=1;cx.fillStyle='#000';cx.fillRect(0,0,W,H);
 const narrow=W<560,ccx=W*.5+mx*-14,ccy=H*cyF+my*-10,F=Math.max(W,H)*.5;
 const mood=ciToday();if(mood&&TINT[mood]){const c=TINT[mood],g=cx.createRadialGradient(ccx,ccy,0,ccx,ccy,Math.max(W,H)*.75);g.addColorStop(0,c+'aa');g.addColorStop(1,c+'00');cx.globalAlpha=.6;cx.fillStyle=g;cx.fillRect(0,0,W,H)}
 for(const n of NEB){const d=((n.d0-I*.45)%1+1)%1+.18,fa=Math.sin(Math.PI*Math.min(1,(d-.18)/1));if(fa<=0)continue;
  const x=ccx+(Math.cos(n.a)*n.k*F*.7+mx*-60)/d,y=ccy+(Math.sin(n.a)*n.k*F*.5+my*-40)/d,rr=n.r*F/d;
  const g=cx.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,n.c);g.addColorStop(1,n.c+'00');cx.globalAlpha=.55*fa;cx.fillStyle=g;cx.fillRect(x-rr,y-rr,rr*2,rr*2)}
 cx.lineCap='round';const tail=Math.max(v*.05,.0012);
 for(const s of stars){const d=((s.d0-I)%1+1)%1;if(d<.03)continue;
  const ux=Math.cos(s.a)*s.k*F+mx*-50,uy=Math.sin(s.a)*s.k*F+my*-35,x1=ccx+ux/d,y1=ccy+uy/d;
  if(x1<-20||x1>W+20||y1<-20||y1>H+20)continue;
  const x2=ccx+ux/(d+tail),y2=ccy+uy/(d+tail);
  cx.globalAlpha=Math.min(1,(1-d)*2.2)*(.75+.25*Math.sin(t*1.3+s.p));cx.strokeStyle=s.r>.82?'#cfe0ff':s.r<.06?'#f3dcae':'#fff';cx.lineWidth=.5+(1-d)*1.9;
  cx.beginPath();cx.moveTo(x2,y2);cx.lineTo(x1+.01,y1);cx.stroke()}
 let bAud=0;
 if(intro&&BP){const el=(ms-BP.t0)/1000,p=BP.ph.find(q=>el>=q.s&&el<q.e);let b=0,pr=0;
  if(p){const k=(el-p.s)/(p.e-p.s);b=p.from+(p.to-p.from)*(1-Math.cos(Math.PI*k))/2;pr=k}
  const ba=Math.min(1,el)*(el>BP.end?Math.max(0,1-(el-BP.end)/.8):1),r=Math.min(W,H)*(.07+.09*b);bAud=b*ba;
  const g=cx.createRadialGradient(ccx,ccy,r*.2,ccx,ccy,r*2.2);g.addColorStop(0,'rgba(233,194,125,.24)');g.addColorStop(1,'rgba(233,194,125,0)');
  cx.globalAlpha=ba;cx.fillStyle=g;cx.beginPath();cx.arc(ccx,ccy,r*2.2,0,6.283);cx.fill();
  cx.beginPath();cx.arc(ccx,ccy,r,0,6.283);cx.strokeStyle='#e9c27d';cx.lineWidth=1.5;cx.stroke();
  cx.beginPath();cx.arc(ccx,ccy,r*.62,0,6.283);cx.strokeStyle='rgba(233,194,125,.35)';cx.lineWidth=1;cx.stroke();
  if(p){cx.beginPath();cx.arc(ccx,ccy,r+12,-Math.PI/2,-Math.PI/2+pr*6.283);cx.strokeStyle='rgba(233,194,125,.7)';cx.lineWidth=2;cx.stroke()}}
 audioTick(bAud,v);
 hits=[];const z=zF;
 if(z>.01){
  const R=Math.min(W*.46,H*rK)*(.15+.85*z),Tl=.36,bh=R*.12,pa=intro?Math.max(0,(z-.5)*2):1;
  const P=MODS.map((M,i)=>{const ri=R*(.3+i*.14),a=base[i]+(still?0:t*.05/(1+i*.35));return{i,M,x:ccx+Math.cos(a)*ri,y:ccy+Math.sin(a)*ri*Tl,dz:Math.sin(a),ri}});
  P.forEach(p=>{cx.globalAlpha=pa;ell(ccx,ccy,p.ri,p.ri*Tl,0,6.283);cx.strokeStyle=p.i===S.mod&&!intro?p.M.c+'80':'rgba(238,232,220,.09)';cx.lineWidth=p.i===S.mod?1.4:1;cx.stroke()});
  const planet=p=>{const cur=p.i===S.mod&&!intro,r=(narrow?6:8)+p.i*.6+(cur?3:0),rr=r*(.85+.15*p.dz)*(.4+.6*z);
   cx.globalAlpha=pa;
   if(cur){const pulse=still?.5:(t*.6)%1;cx.beginPath();cx.arc(p.x,p.y,rr+4+pulse*18,0,6.283);cx.strokeStyle=p.M.c;cx.globalAlpha=.6*(1-pulse);cx.lineWidth=1.5;cx.stroke();cx.globalAlpha=pa}
   const g=cx.createRadialGradient(p.x-rr*.4,p.y-rr*.4,rr*.1,p.x,p.y,rr);g.addColorStop(0,p.M.c);g.addColorStop(1,'#0a0d14');
   cx.globalAlpha=pa*(p.i<=S.mod?1:.5);cx.beginPath();cx.arc(p.x,p.y,rr,0,6.283);cx.fillStyle=g;cx.fill();
   if(!intro){const c=modDone(p.i);cx.fillStyle='#f3d79c';
    for(let k=0;k<c;k++){const an=(still?0:t*.45)+k*6.283/12,ox=p.x+Math.cos(an)*(rr+7),oy=p.y+Math.sin(an)*(rr+7)*.62;cx.globalAlpha=.9;cx.beginPath();cx.arc(ox,oy,1.4,0,6.283);cx.fill()}
    if(cur&&sparkAt&&!still){const q=(ms-sparkAt)/1000;
     if(q<1.3){const e=ease(q/1.3),px=ccx+(p.x-ccx)*e,py=ccy+(p.y-ccy)*e-Math.sin(e*Math.PI)*50,g=cx.createRadialGradient(px,py,0,px,py,16);g.addColorStop(0,'rgba(255,240,205,1)');g.addColorStop(1,'rgba(233,194,125,0)');cx.globalAlpha=1;cx.fillStyle=g;cx.beginPath();cx.arc(px,py,16,0,6.283);cx.fill()}
     else if(q<2.6){const k=(q-1.3)/1.3;cx.globalAlpha=1-k;cx.strokeStyle='#e9c27d';cx.lineWidth=2;cx.beginPath();cx.arc(p.x,p.y,rr+4+k*46,0,6.283);cx.stroke()}
     else sparkAt=0}
    cx.globalAlpha=p.i<=S.mod?1:.6;cx.font=`${cur?600:400} 13px Geist,sans-serif`;cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='rgba(4,6,11,.85)';const lab=narrow?String(p.i+1):p.M.n;
    cx.strokeText(lab,p.x,p.y+rr+17);cx.fillStyle=cur?'#fff':'rgba(238,232,220,.75)';cx.fillText(lab,p.x,p.y+rr+17)}
   hits.push({x:p.x,y:p.y,r:rr,i:p.i})};
  P.filter(p=>p.dz<0).forEach(planet);
  cx.globalAlpha=Math.min(1,z*2);
  const glow=cx.createRadialGradient(ccx,ccy,bh*.8,ccx,ccy,bh*4.5);glow.addColorStop(0,'rgba(233,194,125,.3)');glow.addColorStop(1,'rgba(233,194,125,0)');cx.fillStyle=glow;cx.beginPath();cx.arc(ccx,ccy,bh*4.5,0,6.283);cx.fill();
  const disk=(a0,a1)=>{for(let k=0;k<6;k++){ell(ccx,ccy,bh*(1.5+k*.32),bh*(.28+k*.05),a0,a1);cx.strokeStyle=`rgba(255,${226-k*12},${176-k*18},${.55-k*.08})`;cx.lineWidth=bh*.16;cx.stroke()}};
  disk(Math.PI,2*Math.PI);
  cx.beginPath();cx.arc(ccx,ccy,bh*1.12,0,6.283);cx.strokeStyle='rgba(255,236,200,.85)';cx.lineWidth=bh*.07;cx.stroke();
  cx.beginPath();cx.arc(ccx,ccy,bh*1.3,Math.PI*1.05,Math.PI*1.95);cx.strokeStyle='rgba(233,194,125,.35)';cx.lineWidth=bh*.28;cx.stroke();
  cx.beginPath();cx.arc(ccx,ccy,bh,0,6.283);cx.fillStyle='#000';cx.fill();
  disk(0,Math.PI);
  P.filter(p=>p.dz>=0).forEach(planet);
 }
 cx.globalAlpha=1;
 if(!still)requestAnimationFrame(frame);
}
size();
if(!still)requestAnimationFrame(frame);
(()=>{
 first=!S.seen;render();drawSnd();gate();
 if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&!/claude\.ai$|claudeusercontent|claude\.site/.test(location.hostname))navigator.serviceWorker.register('/sw.js').catch(()=>{});
})();
}
