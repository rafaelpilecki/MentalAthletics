/* Mental Athletics: agenda-bestand
   De app maakt het .ics-bestand zelf, op het apparaat van de gebruiker. Er gaat niets naar een server.
   - planDates: de komende maandagen, woensdagen en vrijdagen vanaf nu.
   - buildIcs: één afspraak per sessie, met de vraag van die dag erin.
   De UID hangt aan de datum. Wie het bestand later opnieuw importeert, werkt dezelfde afspraken bij. */
const ICS_DAY={Ma:1,Wo:3,Vr:5};
function planDates(sessions,time,now){
 const d=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 const hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
 let allowToday=hm<time;const out=[];
 for(const s of sessions){
  let guard=0;
  while(guard++<14){if(d.getDay()===ICS_DAY[s.day]&&allowToday)break;d.setDate(d.getDate()+1);allowToday=true}
  out.push(Object.assign({},s,{date:d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')}));
  d.setDate(d.getDate()+1);allowToday=true;
 }
 return out;
}
function buildIcs(items,time,origin,now){
 const esc=s=>String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
 const fold=l=>{const o=[];let r=l;while(r.length>74){o.push(r.slice(0,74));r=' '+r.slice(74)}o.push(r);return o.join('\r\n')};
 const t=/^\d\d:\d\d$/.test(time||'')?time:'19:00',hm=t.replace(':','');
 const stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z'),seq=Math.floor(now.getTime()/60000)%2000000000;
 const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mental Athletics//NL','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Mental Athletics','X-WR-TIMEZONE:Europe/Amsterdam'];
 for(const s of items){
  L.push('BEGIN:VEVENT',`UID:${s.date}@mental-athletics`,`DTSTAMP:${stamp}`,`SEQUENCE:${seq}`,
   `DTSTART;TZID=Europe/Amsterdam:${s.date}T${hm}00`,'DURATION:PT20M',
   fold('SUMMARY:'+esc('Mental Athletics · '+s.title)),
   fold('DESCRIPTION:'+esc('Neem deze vraag mee:\n'+s.q+'\n\nOpen je reis: '+origin+'/')),
   `URL:${origin}/`,
   'BEGIN:VALARM','ACTION:DISPLAY',fold('DESCRIPTION:'+esc(s.title)),'TRIGGER:PT0M','END:VALARM','END:VEVENT');
 }
 L.push('END:VCALENDAR');
 return L.join('\r\n')+'\r\n';
}
