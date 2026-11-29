async function collect(tag, tpls, yrs){
  const out=[]; const cnt=[];
  for (const y of yrs){
    let best=null;
    for (const tpl of tpls){
      let t=""; try{ const r=await fetch(tpl.replace("{Y}",y).replace("{Y1}",y-1).replace("{YY}",String(y).slice(2))); if(r.ok) t=await r.text(); }catch(e){}
      if(!t) continue;
      const d=new DOMParser().parseFromString(t,"text/html");
      const title=(d.title||"").slice(0,60);
      const cards=[...d.querySelectorAll(".sidearm-roster-player,.s-person-card,li.sidearm-roster-list-item,.roster-card,li.roster-list-item,.player-card,tbody tr")];
      const seen=new Set(); const P=[];
      cards.forEach(c=>{
        const nmEl=c.querySelector(".roster-list-item__title,.sidearm-roster-player-name a,.s-person-details__personal-single-line,h3 a,h3,a[href*='roster/'],th a,td a");
        const fnE=c.querySelectorAll(".firstname"), lnE=c.querySelectorAll(".lastname");
        let nm=(fnE.length&&lnE.length)?(fnE[fnE.length-1].textContent+" "+lnE[lnE.length-1].textContent):(nmEl?nmEl.textContent:"").replace(/Jersey Number \d+/gi,"").replace(/\s+/g," ").trim(); if(!nm||nm.length>40||seen.has(nm)) return; seen.add(nm);
        const tx=c.textContent.replace(/\s+/g," ").replace(nm,"").trim(); const ht=(tx.match(/Hometown:?\s*([^:]+?)(?=\s+(?:High ?school|Previous|Full Bio|Major|$))/i)||[])[1]; const hs=(tx.match(/High ?school:?\s*([^:]+?)(?=\s+(?:Previous|Full Bio|Major|$))/i)||[])[1];
        P.push([y,nm,(ht||hs)?((ht||"")+" / "+(hs||"")).slice(0,80):tx.replace(/View More|Close|Full Bio|Position:|Class:|Height:|B\/T:/g,"").replace(/\s+/g," ").slice(-90)]);
      });
      for (const m of t.matchAll(/"first_name":"([^"]*)","last_name":"([^"]*)","hometown":"([^"]*)","highschool":"([^"]*)"/g)){ const nm=(m[1]+" "+m[2]).trim(); if(!seen.has(nm)){seen.add(nm); P.push([y,nm,m[3]+" / "+m[4]]);} }
      if(!best||P.length>best.P.length) best={P,title};
    }
    if(best){ out.push(...best.P); cnt.push(y%100+":"+best.P.length+(best.title.includes(String(y))||best.title.includes(String(y-1)+"-")?"":"?")); } else cnt.push(y%100+":x");
  }
  window.__dump=JSON.stringify({tag,host:location.host,players:out}); dumpPart(0);
  return tag+" "+cnt.join(" ")+" n="+out.length+" parts="+Math.ceil(window.__dump.length/45000);
}

function dumpText(obj){ document.body.innerHTML='<article><pre id="dump"></pre></article>'; document.getElementById('dump').textContent=typeof obj==="string"?obj:JSON.stringify(obj); return "dumped "+document.getElementById('dump').textContent.length; }

function dumpPart(i){ const t=window.__dump.slice(i*45000,(i+1)*45000); document.body.innerHTML='<article><pre id="dump"></pre></article>'; document.getElementById('dump').textContent=t; return "part "+i+" len "+t.length; }
