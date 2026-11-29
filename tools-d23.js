async function d23(id){
  const yrs=[2017,2018,2019,2020,2021,2022,2023,2024,2025,2026,2027];
  const T=['/sports/baseball/roster/{Y}','/sports/bsb/{Y1}-{YY}/roster','/sports/baseball/roster/season/{Y}?view=table','/sports/baseball/roster/{Y1}-{YY}'];
  let best=null;
  for(const t of T){ const r=await scan(t,yrs); const tot=r.split(' ## ')[0].split(' ').reduce((a,x)=>a+(+(x.split(':')[1]||'0').replace('*','')||0),0); if(!best||tot>best[0]) best=[tot,r,t]; if(tot>150) break; }
  let acc={}; try{acc=JSON.parse(window.name||'{}')}catch(e){}
  acc[id]=best[1]; window.name=JSON.stringify(acc);
  const m=(best[1].split(' ## ')[1]||''); return (id+' '+best[1].split(' ## ')[0]+' m='+(m?m.split(';').length:0)+' acc='+Object.keys(acc).length).replace(/[=&?]/g,' ');
}
function d23show(){document.body.innerHTML='<article><pre id="dump"></pre></article>';document.getElementById('dump').textContent=window.name;return window.name.length;}
