const PAT=[["hfc",/henry ford (college|community|cc|c\.c)|hfcc/],["jc",/jackson (college|cc|community)/],["mcc",/macomb (cc|community|c\.c|college)/],["mott",/mott (cc|community|c\.c|college)|c\.s\. mott/],["sc",/schoolcraft/],["sc4",/st\.? clair county|st\.? clair (cc|community)|sc4/],["acc",/alpena/],["bay",/bay college|bay de noc/],["delta",/delta college|delta (cc|community)/],["grcc",/grand rapids (cc|community|c\.c|jc|junior)|grcc/],["mmc",/mid[- ]michigan/],["mcc-j",/muskegon (cc|community|c\.c)/],["gocc",/glen oaks/],["kvcc",/kalamazoo valley|kvcc/],["kcc",/kellogg (cc|community|c\.c)/],["lmc",/lake michigan (college|cc)/],["lcc",/lansing (cc|community|c\.c)/],["mua",/ancilla/],["vu",/vincennes/],["b-s",/bryant (&|and) stratton/],["csc",/clark state/],["tri-c",/cuyahoga|tri-c\b/],["escc",/edison state (cc|community|college)|edison (cc|community)/],["lake",/lakeland (cc|community)/],["hock",/hocking/],["lccc",/lorain/],["occ",/owens (cc|community|c\.c)/],["tscc",/terra (state|cc|community)/],["ssc",/south suburban/],["mchenry",/mchenry/],["ohc",/olive[- ]harvey/],["triton",/triton (college|cc|jc)/],["kish",/kishwaukee/],["kkc",/kennedy[- ]king/],["madison",/madison (college|area tech)/],["bhc",/black hawk/],["rvc",/rock valley/],["morton",/morton (college|cc)/],["kankakee",/kankakee/],["svcc",/sauk valley/],["psc",/prairie state/],["highland",/highland (cc|community)(?!.{0,30}kan)/],["ecc",/elgin (cc|community)/],["mvcc",/moraine valley/],["matc",/milwaukee area tech|\bmatc\b/],["ivcc",/illinois valley/],["sandburg",/sandburg (college|cc)|carl sandburg college/],["clc",/college of lake county|lake county (cc|college)/],["harper",/harper (college|cc)|william rainey harper/],["jjc",/joliet (jc|junior)/],["oakton",/oakton/],["cod",/dupage/],["wcc",/waubonsee/],["jalc",/john a\.? logan/],["swic",/southwestern illinois|\bswic\b/],["lakeland",/lake land/],["wvc",/wabash valley/],["frontier",/frontier (cc|community)/],["ltc",/lincoln trail/],["rlc",/rend lake/],["kaskaskia",/kaskaskia/],["sic",/southeastern illinois/],["olney",/olney central/],["shawnee",/shawnee (cc|community)/],["heartland",/heartland (cc|community)/],["parkland",/parkland (college|cc)/],["icc",/illinois central/],["jwcc",/john wood/],["dacc",/danville area/],["llcc",/lincoln land/],["lc",/lewis (and|&) clark (cc|community|college)/],["src",/spoon river/],["wtc",/western technical/]];
async function scan(tpl, yrs){
  const out=[], cnt=[];
  const pages=await Promise.all(yrs.map(async y=>{ try{ const r=await fetch(tpl.replace("{Y}",y).replace("{Y1}",y-1).replace("{YY}",String(y).slice(2))); return r.ok? await r.text():""; }catch(e){return ""} }));
  for (let i=0;i<yrs.length;i++){ const y=yrs[i]; const t=pages[i];
    if(!t){cnt.push(y%100+":x");continue;}
    const d=new DOMParser().parseFromString(t,"text/html");
    let cards=[...d.querySelectorAll(".sidearm-roster-player,.s-person-card,li.sidearm-roster-list-item,.roster-card,li.roster-list-item,.player-card,tbody tr")];
    const seen=new Set(); let n=0;
    cards.forEach(c=>{
      const nmEl=c.querySelector(".roster-list-item__title,.sidearm-roster-player-name a,.s-person-details__personal-single-line,h3 a,h3,a[href*='roster/'],th a,td a");
      const fnE=c.querySelectorAll(".firstname"), lnE=c.querySelectorAll(".lastname");
        let nm=(fnE.length&&lnE.length)?(fnE[fnE.length-1].textContent+" "+lnE[lnE.length-1].textContent):(nmEl?nmEl.textContent:"").replace(/Jersey Number \d+/gi,"").replace(/\s+/g," ").trim(); if(!nm||nm.length>40) return;
      if(seen.has(nm)) return; seen.add(nm); n++;
      const tx=c.textContent.replace(/\s+/g," ").toLowerCase();
      for(const [id,re] of PAT){ if(re.test(tx)){ out.push(y%100+"|"+id+"|"+nm); break; } }
    });
    for (const m of t.matchAll(/"first_name":"([^"]*)","last_name":"([^"]*)"[^{}]{0,600}?"previous_school":"([^"]*)"/g)){
      const nm=(m[1]+" "+m[2]).trim(); const tx=m[3].toLowerCase(); if(!seen.has(nm)){seen.add(nm); n++;}
      for(const [id,re] of PAT){ if(re.test(tx)){ out.push(y%100+"|"+id+"|"+nm); break; } }
    }
    cnt.push(y%100+":"+n+(/previous school|prev\. school|last school|previous_school":"[^"]/i.test(t)?"":"*"));
  }
  const first={}; out.forEach(o=>{const [y,id,nm]=o.split("|"); const k=nm.toLowerCase(); if(!first[k]||+first[k][0]>+y) first[k]=[y,id,nm];});
  return cnt.join(" ")+" ## "+Object.values(first).map(a=>a.join("|")).join(";");
}
