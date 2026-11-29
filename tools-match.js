async function matchJ(tag,tpls,yrs,idxUrl){
  await collect(tag,tpls,yrs);
  const D=JSON.parse(window.__dump); const P=D.players;
  const idx=await (await fetch(idxUrl)).json();
  const nk=s=>s.toLowerCase().replace(/\b(jr|sr|ii|iii|iv)\b\.?/g,'').replace(/[^a-z]/g,'');
  const by={}; P.forEach(([y,n,h])=>{const k=nk(n); (by[k]=by[k]||{n,h,ys:[]}).ys.push(y);});
  const out=[];
  Object.entries(by).forEach(([k,v])=>{const hits=idx[k]; if(!hits)return; const jl=Math.max(...v.ys), jf=Math.min(...v.ys);
    const ok=hits.filter(([m,fy])=>fy>jf && fy>=jl && fy<=jl+3).sort((a,b)=>a[1]-b[1]); if(!ok.length)return;
    out.push(tag+'|'+ok[0][0]+'|'+(ok[0][1]%100)+'|'+v.n+'|'+jf%100+'-'+jl%100+'|'+(v.h||'').split('/')[0].trim());});
  return 'n='+P.length+' m='+out.length+' ## '+out.join(';');
}
