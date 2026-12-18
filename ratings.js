// Verkiezingssimulator België — nauwkeurigheidsscore per peiler, naar analogie van de FiveThirtyEight pollster ratings.
// Elke peiling uit de laatste 100 dagen voor een verkiezing wordt vergeleken met de uitslag in dezelfde regio.
// Bronnen: Wikipedia, "Opinion polling for the 2024 Belgian elections" en "Opinion polling for the 2019 Belgian federal election"
// (laatste veldwerkdag als datum); uitslagen Kamer per regio (FOD Binnenlandse Zaken, De Kamer).
(function (root) {
'use strict';

const WINDOW = 100;        // dagen voor de verkiezing die meetellen
const SHRINK = 4;          // aantal "gemiddelde" peilingen (plus-minus 0) waarmee de score naar nul gekrompen wordt
const UNKNOWN_WEIGHT = 0.9; // peilers zonder historiek wegen iets minder (zoals bij 538)

// Uitslag in % van de geldige stemmen, Kamer, per regio. compare = partijen waarop de fout berekend wordt.
// fold: hoe peilingpartijen samengeteld worden om met de lijsten op het stembiljet overeen te komen.
const RACES = [
  {id:'VL2024', election:'2024-06-09', region:'VL', label:'Kamer 2024, Vlaanderen',
   keys:['NVA','VB','CDV','ANDERS','VOORUIT','GROEN','PVDA','OTH'],
   result:[25.56,21.81,12.81,8.75,13.02,7.46,8.17,2.42],
   compare:['NVA','VB','CDV','ANDERS','VOORUIT','GROEN','PVDA'],
   polls:[
    ['2024-06-04','Ipsos',2000,[21.0,25.8,12.3,7.0,15.6,6.1,10.2,2.0]],
    ['2024-05-31','Cluster17',1140,[19.6,27.2,12.0,9.2,13.0,6.9,9.3,2.8]],
    ['2024-05-20','Ipsos',2000,[20.6,26.8,12.2,8.2,14.3,6.6,8.9,2.4]],
    ['2024-05-03','iVOX',1579,[21.4,26.3,12.5,7.7,13.5,8.2,8.8,1.7]],
    ['2024-04-18','Kantar',1016,[20.9,26.0,11.6,10.4,11.5,6.0,12.2,1.4]],
    ['2024-03-18','Ipsos',1000,[20.4,27.4,13.1,8.3,11.4,7.8,9.5,2.1]]]},
  {id:'WL2024', election:'2024-06-09', region:'WL', label:'Kamer 2024, Wallonië',
   keys:['PS','MR','ECOLO','PTB','LE','DEFI','OTH'],
   result:[21.98,28.21,6.89,11.64,20.01,null,null],
   compare:['PS','MR','ECOLO','PTB','LE'],
   polls:[
    ['2024-05-31','Cluster17',1000,[23.9,23.0,8.0,16.0,17.9,4.0,7.2]],
    ['2024-05-20','Ipsos',1000,[22.6,22.6,8.8,14.5,18.1,4.3,9.1]],
    ['2024-04-18','Kantar',1004,[25.4,20.8,12.7,16.0,13.9,4.2,7.0]],
    ['2024-03-18','Ipsos',1000,[21.3,20.5,11.9,14.9,16.8,4.8,9.8]]]},
  {id:'BXL2024', election:'2024-06-09', region:'BXL', label:'Kamer 2024, Brussel',
   keys:['ECOLO','PS','MR','PTB','DEFI','LE','NVA','ANDERS','VB','CDV','GROEN','VOORUIT','OTH'],
   // Kamerlijsten Brussel 2024: Groen, Vooruit, cd&v en Open Vld kwamen niet apart op
   result:[11.30,18.60,23.15,16.75,6.58,9.52,2.79,null,2.46,null,null,null,null],
   fold:{GROEN:'ECOLO',VOORUIT:'PS',CDV:'LE',ANDERS:'MR',PVDA:'PTB'},
   compare:['ECOLO','PS','MR','PTB','DEFI','LE'],
   polls:[
    ['2024-05-31','Cluster17',501,[11.6,15.0,22.9,19.8,7.0,7.8,null,null,null,null,null,null,null]],
    ['2024-05-20','Ipsos',600,[12.5,15.2,23.3,19.8,7.2,7.7,null,null,null,null,null,null,null]],
    ['2024-04-18','Kantar',807,[15.5,14.2,22.9,15.4,7.4,5.4,3.8,1.2,5.0,1.6,4.6,1.0,2.0]],
    ['2024-03-18','Ipsos',600,[14.7,15.4,21.8,17.5,8.8,6.9,2.2,2.2,3.0,1.3,1.0,1.3,3.9]]]},
  {id:'VL2019', election:'2019-05-26', region:'VL', label:'Kamer 2019, Vlaanderen',
   keys:['NVA','VB','CDV','ANDERS','VOORUIT','GROEN','PVDA','OTH'],
   result:[24.8,18.5,15.4,13.1,10.4,10.1,5.3,2.4],
   compare:['NVA','VB','CDV','ANDERS','VOORUIT','GROEN','PVDA'],
   polls:[
    ['2019-05-14','Ipsos',1003,[28.1,14.8,17.1,11.2,11.0,12.1,4.7,1.0]],
    ['2019-04-14','Kantar',1006,[27.9,9.3,14.7,14.2,12.7,14.6,5.9,0.8]]]},
  {id:'WL2019', election:'2019-05-26', region:'WL', label:'Kamer 2019, Wallonië',
   keys:['PS','MR','ECOLO','PTB','LE','DEFI','PP','OTH'],
   result:[26.2,21.4,14.5,13.7,11.0,4.1,3.7,null],
   compare:['PS','MR','ECOLO','PTB','LE'],
   polls:[
    ['2019-05-14','Ipsos',1000,[28.5,22.7,19.1,9.2,9.7,3.9,3.5,null]],
    ['2019-04-30','Dedicated',1611,[26.9,20.7,16.3,13.9,8.6,4.3,4.9,null]],
    ['2019-04-14','Kantar',1004,[24.7,18.3,22.0,14.8,9.3,3.9,3.5,null]]]},
  {id:'BXL2019', election:'2019-05-26', region:'BXL', label:'Kamer 2019, Brussel',
   keys:['ECOLO','PS','MR','PTB','DEFI','LE','NVA','ANDERS','VOORUIT','PP','VB','CDV','GROEN','OTH'],
   // Groen stond in 2019 op de lijst van Ecolo, sp.a op die van de PS
   result:[21.6,20.0,17.5,12.3,10.3,5.8,3.2,2.3,null,1.7,1.6,1.3,null,null],
   fold:{GROEN:'ECOLO',VOORUIT:'PS'},
   compare:['ECOLO','PS','MR','PTB','DEFI','LE'],
   polls:[
    ['2019-05-14','Ipsos',519,[22.9,17.3,15.5,7.9,13.7,6.5,5.7,0.7,null,2.0,2.7,0.8,null,4.3]],
    ['2019-04-15','Kantar',759,[21.5,19.0,15.5,11.9,8.5,6.9,4.2,1.8,1.1,0.3,1.3,2.0,3.0,3.0]]]}
];

// Kantar heette vroeger TNS (Kantar Public) en heet sinds 2024 Verian
const ALIAS = {tns:'kantar', tnskantar:'kantar', tnsmedia:'kantar', kantarpublic:'kantar', verian:'kantar', cluster:'cluster17'};
const key = name => { const k=String(name||'').toLowerCase().replace(/[^a-z0-9]/g,''); return ALIAS[k]||k; };
const DAY=864e5, dnum=s=>{ const [y,m,d]=s.split('-').map(Number); return Date.UTC(y,m-1,d)/DAY; };
const mean = a => a.length ? a.reduce((x,y)=>x+y,0)/a.length : 0;
const zip = (keys,vals) => { const o={}; keys.forEach((k,i)=>{ if(vals[i]!=null) o[k]=vals[i]; }); return o; };

// verwachte fout door de steekproef alleen: gemiddelde |fout| van een binomiale schatting = √(2/π)·σ
function samplingError(res, compare, n){
  return mean(compare.map(k=>{ const p=(res[k]||0)/100; return Math.sqrt(2/Math.PI)*Math.sqrt(p*(1-p)/(n||800))*100; }));
}

function grade(pm){
  return pm<=-0.6?'A+':pm<=-0.4?'A':pm<=-0.2?'A−':pm<=0?'B+':pm<=0.2?'B':pm<=0.4?'B−':pm<=0.6?'C+':pm<=0.9?'C':'D';
}

function compute(){
  // 1. fout per peiling
  const polls=[];
  RACES.forEach(r=>{
    const res=zip(r.keys,r.result), T=dnum(r.election);
    r.polls.forEach(([date,pollster,n,vals])=>{
      const days=T-dnum(date); if(days<0||days>WINDOW) return;
      const raw=zip(r.keys,vals), x={};
      for(const k in raw){ const t=(r.fold||{})[k]||k; x[t]=(x[t]||0)+raw[k]; }
      const cmp=r.compare.filter(k=>x[k]!=null&&res[k]!=null);
      const err={}; cmp.forEach(k=>err[k]=x[k]-res[k]);
      const E=mean(cmp.map(k=>Math.abs(err[k])));
      polls.push({race:r.id, label:r.label, region:r.region, election:r.election, date, pollster, key:key(pollster), n, days, err, E, s:samplingError(res,cmp,n)});
    });
  });
  // 2. hoeveel groter wordt de fout per dag verder van de verkiezing? (gepoold binnen elke race)
  let sxy=0, sxx=0;
  RACES.forEach(r=>{ const ps=polls.filter(p=>p.race===r.id); if(ps.length<2) return;
    const md=mean(ps.map(p=>p.days)), me=mean(ps.map(p=>p.E-p.s));
    ps.forEach(p=>{ sxy+=(p.days-md)*(p.E-p.s-me); sxx+=(p.days-md)**2; }); });
  const slope=Math.max(0,Math.min(0.03, sxx? sxy/sxx : 0));
  // 3. plus-minus: fout van de peiling min de fout van de andere peilingen in dezelfde race,
  //    gecorrigeerd voor steekproefgrootte en afstand tot de verkiezing (negatief = beter dan de concurrentie)
  polls.forEach(p=>{
    const others=polls.filter(q=>q.race===p.race&&q!==p);
    p.pm = others.length ? (p.E-p.s) - mean(others.map(q=>q.E-q.s)) - slope*(p.days-mean(others.map(q=>q.days))) : 0;
    p.hasPeer = others.length>0;
  });
  // 4. per peiler: gemiddelde plus-minus, gekrompen naar 0, en de systematische afwijking per partij
  const by={};
  polls.forEach(p=>{ const b=by[p.key]=by[p.key]||{name:p.pollster, polls:[], races:new Set()}; b.polls.push(p); b.races.add(p.race); });
  const out={};
  for(const k in by){
    const b=by[k], ps=b.polls, peer=ps.filter(p=>p.hasPeer);
    const pmAdj=peer.reduce((a,p)=>a+p.pm,0)/(peer.length+SHRINK);
    const bias={}, cnt={};
    ps.forEach(p=>{ for(const q in p.err){ bias[q]=(bias[q]||0)+p.err[q]; cnt[q]=(cnt[q]||0)+1; } });
    for(const q in bias) bias[q]/=cnt[q];
    out[k]={name:b.name, n:ps.length, races:b.races.size, err:mean(ps.map(p=>p.E)), pm:mean(peer.map(p=>p.pm)), pmAdj,
      grade:grade(pmAdj), weight:Math.max(0.5,Math.min(1.5,Math.exp(-pmAdj))), bias};
  }
  polls.sort((a,b)=>b.election.localeCompare(a.election)||a.region.localeCompare(b.region)||b.date.localeCompare(a.date));
  return {pollsters:out, polls, slope, window:WINDOW, unknownWeight:UNKNOWN_WEIGHT};
}

const RESULT = compute();
function ratingFor(name){ return RESULT.pollsters[key(name)]||null; }
function weightFor(name){ const r=ratingFor(name); return r? r.weight : UNKNOWN_WEIGHT; }

root.ElecRatings = {RACES, compute, ratings:RESULT, ratingFor, weightFor, key, grade};
})(typeof window!=='undefined'?window:globalThis);
