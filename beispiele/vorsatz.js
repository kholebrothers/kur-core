import { GROUPS, RUECK } from './programm.js';
import { vorsatzStand, verschiebe } from '../domaene/vorsatz.js';
import { lokalesDatum } from '../domaene/mond.js';
const key = 'kur-core.hero-beispiel.v2';
export let zustand;
try { zustand = JSON.parse(localStorage.getItem(key)); } catch {}
if (!zustand?.log) zustand = {log:{}, v:null, best:0};
zustand.start ||= Object.keys(zustand.log).sort()[0] || lokalesDatum(new Date());
try { localStorage.setItem(key,JSON.stringify(zustand)); } catch {}
const habits = GROUPS.flatMap(g => g.habits).filter(h => h.type !== 'weekly');
export const heute = () => lokalesDatum(new Date());
export const dabei = d => Object.values(zustand.log[d] || {}).some(v => v === true || typeof v === 'number' && v > 0);
export function serie() {
  let d = heute(), n = 0, leer = 0;
  if (!dabei(d)) d = verschiebe(d,-1);
  for (let i=0;i<400;i++,d=verschiebe(d,-1)) {
    if (dabei(d)) { n++; leer=0; } else if (++leer >= 2) break;
  }
  return n;
}
let auswahl = false;
let offen = false, stufeWahl = 1, wann = 'heute', dauer = 1, rueck = false;
export function vorsatzKarte(onChange) {
  const root = document.createElement('div');
  const el = (tag, text, klasse) => { const e=document.createElement(tag); if(text)e.textContent=text; if(klasse)e.className=klasse; return e; };
  const button = (text, fn) => { const b=el('button',text,'v-knopf'); b.type='button'; b.onclick=fn; return b; };
  const speichern = () => {
    try { localStorage.setItem(key,JSON.stringify(zustand)); } catch {}
    zeichnen(); onChange();
  };
  const eintrag = (id, wert, d=heute()) => { (zustand.log[d] ||= {})[id]=wert; speichern(); };
  function zeichnen() {
    document.querySelector('#vorsatz-menue')?.remove();
    root.replaceChildren();
    const v=zustand.v, hb=habits.find(h=>h.id===v?.hid);
    const stand=v && hb ? vorsatzStand(v,heute(),zustand.log,hb) : null;
    if (stand?.zustand==='erfuellt' && v.n>zustand.best) {
      zustand.best=v.n;
      try { localStorage.setItem(key,JSON.stringify(zustand)); } catch {}
    }
    const kopf=el('div',null,'vorsatz-kopf');
    const task=el('label',null,'begleit-option');
    if (!v) {
      const check=el('input'); check.type='checkbox'; check.checked=!!zustand.log[heute()]?.['kein-druck'];
      check.onchange=()=>eintrag('kein-druck',check.checked);
      task.append(check,el('span','Bereitschaft genügt')); kopf.append(task);
    } else kopf.append(el('span',hb.name));
    const plus=button('+',()=>{offen=true;auswahl=false;zeichnen();}); plus.className='mehr'; plus.setAttribute('aria-label','Vorsatz wählen'); plus.setAttribute('aria-expanded',String(offen));
    kopf.append(plus); root.append(kopf);
    if (stand) {
      if (stand.zustand==='morgen') root.append(el('p','Ab morgen','v-hinweis'));
      if (stand.zustand==='verfallen') {
        root.append(el('p','Offen geblieben. Das ist in Ordnung.','v-hinweis'));
        if(stand.offen===verschiebe(heute(),-1)) root.append(button('Noch kurz aufschreiben',()=>{rueck=stand.offen;zeichnen();}));
        root.append(button('Nochmal morgen',()=>{zustand.v={...v,ab:verschiebe(heute(),1)};speichern();}));
      }
      if (stand.zustand==='laeuft') {
        root.append(el('p',v.n>1 ? `Tag ${Math.min(v.n,stand.getan+1)} von ${v.n}` : 'Für heute','v-hinweis'));
        const anlauf=zustand.log[verschiebe(heute(),-1)]?.['v-plan'];
        if(anlauf) root.append(el('p',`Gestern notiert: „${anlauf}“`,'v-hinweis'));
        const kontrolle=el('label',null,'begleit-option');
        const input=el('input');
        if(hb.type==='count') {input.type='number'; input.min=0; input.max=hb.target; input.value=zustand.log[heute()]?.[hb.id] || 0; input.onchange=()=>eintrag(hb.id,Math.max(0,Math.min(hb.target,Number(input.value)||0)));}
        else {input.type='checkbox';input.checked=!!zustand.log[heute()]?.[hb.id];input.onchange=()=>eintrag(hb.id,input.checked);}
        kontrolle.append(input,el('span',hb.type==='count' ? `von ${hb.target}` : 'Für heute getan')); root.append(kontrolle);
        if(stand.heuteGetan) root.append(el('p','Eingelöst.','v-hinweis'));
        else {
          root.append(el('p',stand.heuteGeschrieben ? 'Hingeschaut. Der Tag zählt.' : 'Bereitschaft genügt. Wenn es heute nicht geht, schreib kurz auf, was dazwischenkam — der Tag zählt genauso.','v-hinweis'));
          root.append(button(stand.heuteGeschrieben?'Notiz ändern':'Aufschreiben',()=>{rueck=heute();zeichnen();}));
        }
      }
      if(stand.zustand==='erfuellt') {
        root.append(el('p','Geschafft. Wie soll es weitergehen?','v-hinweis'));
        root.append(button('Nochmal einen Tag',()=>{zustand.v={...v,n:1,ab:verschiebe(heute(),1)};speichern();}));
        if(v.n<7) root.append(button(`${v.n+1} Tage in Folge`,()=>{zustand.v={...v,n:v.n+1,ab:verschiebe(heute(),1)};speichern();}));
      }
    }
    if(offen) {
      const dialog=el('dialog',null,'vorsatz-sheet');dialog.id='vorsatz-menue';
      dialog.setAttribute('aria-labelledby','vorsatz-menue-titel');
      const schliessen=()=>{offen=false;dialog.close();dialog.remove();plus.setAttribute('aria-expanded','false');plus.focus();};
      dialog.addEventListener('cancel',e=>{e.preventDefault();schliessen();});
      const titel=el('h2',auswahl ? 'Eine Sache. Klein halten.' : 'Wie weit möchtest du gehen?');titel.id='vorsatz-menue-titel';dialog.append(titel);
      if(!zustand.einfuehrung) {
        dialog.append(el('p','Nichts muss. Ein kleiner Vorsatz ist eine Einladung. Machen oder kurz aufschreiben, was dazwischenkam: beides lässt deinen Tag zählen.','v-einstieg'));
        dialog.append(el('p','Du beginnst mit einem Tag. Nach dem ersten erfüllten Vorsatz kannst du mehrere Tage wählen.','v-hinweis'));
      }
      if(!auswahl) {
        const stufen=el('div',null,'v-stufen');
        ['Nichts muss','Ein Tag','Mehrere Tage'].forEach((name,i)=>{
          const b=button(name,()=>{
            zustand.einfuehrung=true;
            if(i===0){zustand.v=null;offen=false;speichern();plus.focus();}
            else {stufeWahl=i;dauer=i===1?1:2;wann='heute';auswahl=true;zeichnen();}
          });
          b.disabled=i===2 && zustand.best<1; b.title=b.disabled?'Erst einen Tagesvorsatz erfüllen':'';
          if(b.disabled) b.textContent+=' 🔒';
          stufen.append(b);
        });dialog.append(stufen);
      } else {
        const timing=el('div',null,'v-stufen');
        ['heute','morgen'].forEach(w=>{const b=button(`Ab ${w}`,()=>{wann=w;zeichnen();});b.setAttribute('aria-pressed',String(w===wann));timing.append(b);});dialog.append(timing);
        if(stufeWahl===2) {
          const label=el('label','Dauer ');const select=el('select');
          for(let n=2;n<=Math.min(7,zustand.best+1);n++){const o=el('option',`${n} Tage`);o.value=n;select.append(o);}select.value=dauer;select.onchange=()=>{dauer=Number(select.value);};label.append(select);dialog.append(label);
        }
        GROUPS.forEach(g=>{
          const tasks=g.habits.filter(h=>h.type!=='weekly');if(!tasks.length)return;
          dialog.append(el('h3',g.title,'v-gruppe'));
          const liste=el('div',null,'v-tasks');
          tasks.forEach(h=>liste.append(button(h.name,()=>{
            zustand.v={hid:h.id,n:stufeWahl===2?dauer:1,ab:wann==='heute'?heute():verschiebe(heute(),1)};
            zustand.einfuehrung=true;offen=false;speichern();
            root.querySelector('.mehr')?.focus();
          })));dialog.append(liste);
        });
        dialog.append(button('Zurück',()=>{auswahl=false;zeichnen();}));
      }
      const fertig=button('Später',schliessen);fertig.classList.add('v-spaeter');dialog.append(fertig);
      document.body.append(dialog);dialog.showModal();
    }
    if(rueck) {
      const form=el('form');form.append(el('p','Ein Satz reicht, kein Feld muss.','v-hinweis'));
      for(const f of RUECK){const label=el('label',f.frage,'v-frage');const input=el('textarea');input.name=f.id;input.rows=2;input.maxLength=280;input.placeholder=f.platz;input.value=zustand.log[rueck]?.[f.id]||'';label.append(input);form.append(label);}
      const save=el('button','Merken','v-knopf');save.type='submit';form.append(save);
      form.onsubmit=e=>{e.preventDefault();const log=zustand.log[rueck]||={};for(const [k,v] of new FormData(form))log[k]=v;log.bereit=true;rueck=false;speichern();};root.append(form);
    }
  }
  zeichnen();return root;
}
