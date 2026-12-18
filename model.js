// Verkiezingssimulator België — data en rekenmodel (geen DOM).
// Bronnen: officiële uitslagen FOD Binnenlandse Zaken (brochures 2024), De Kamer fiche 09.02/09.03,
// Wikipedia (EU 2024, Brussels/Duitstalig parlement 2024, peilingen sinds 2024).
(function (root) {
'use strict';

const PARTIES = {
  NVA:{n:'N-VA',c:'#f5c400',lang:'nl'}, VB:{n:'Vlaams Belang',c:'#5a4a12',lang:'nl'},
  VOORUIT:{n:'Vooruit',c:'#ff3c1f',lang:'nl'}, CDV:{n:'cd&v',c:'#f08a24',lang:'nl'},
  ANDERS:{n:'Anders (ex-Open VLD)',c:'#2d8fd8',lang:'nl'}, PVDA:{n:'PVDA',c:'#8c0a1e',lang:'nl'},
  GROEN:{n:'Groen',c:'#6cc24a',lang:'nl'}, TFA:{n:'Team Fouad Ahidar',c:'#6d2c91',lang:'nl'},
  MR:{n:'MR',c:'#1c3f94',lang:'fr'}, PS:{n:'PS',c:'#d4001a',lang:'fr'},
  LE:{n:'Les Engagés',c:'#00b5ad',lang:'fr'}, PTB:{n:'PTB',c:'#7a0019',lang:'fr'},
  ECOLO:{n:'Ecolo',c:'#2e8b3a',lang:'fr'}, DEFI:{n:'DéFI',c:'#d62f84',lang:'fr'},
  PRODG:{n:'ProDG',c:'#f39200',lang:'de'}, CSP:{n:'CSP',c:'#e8a33d',lang:'de'},
  VIVANT:{n:'Vivant',c:'#4b3f2f',lang:'de'}, SPDG:{n:'SP',c:'#c8102e',lang:'de'},
  PFF:{n:'PFF',c:'#2a52be',lang:'de'}, ECOLODG:{n:'Ecolo (DG)',c:'#3c9a2b',lang:'de'},
  OTH:{n:'Andere',c:'#9a9a9a',lang:'-'}
};
// links → rechts, voor het halfrond
const ORDER = ['PTB','PVDA','ECOLO','ECOLODG','GROEN','PS','SPDG','VOORUIT','TFA','DEFI','LE','CSP','CDV','PRODG','ANDERS','MR','PFF','NVA','VIVANT','VB','OTH'];

// Peilingregio's: welke partijen een peiling in die regio meet. Andere partijen vallen onder OTH.
const REGIONS = {
  VL:{n:'Vlaanderen', parties:['NVA','VB','VOORUIT','CDV','ANDERS','PVDA','GROEN','OTH']},
  WL:{n:'Wallonië', parties:['MR','PS','LE','PTB','ECOLO','OTH']},
  BXL:{n:'Brussel', parties:['MR','PS','PTB','ECOLO','LE','DEFI','GROEN','TFA','NVA','ANDERS','VB','VOORUIT','PVDA','CDV','OTH']},
  DG:{n:'Duitstalige Gemeenschap', parties:['PRODG','CSP','VIVANT','SPDG','PFF','ECOLODG','OTH']}
};

// Kamer-kartels in Brussel 2024 (Vlaamse partijen kwamen niet apart op): peilingpartij → lijst
const BXL_KAMER_FOLD = {GROEN:'ECOLO', VOORUIT:'PS', CDV:'LE', ANDERS:'MR', PVDA:'PTB'};

// Stemcijfers 2024 per kieskring. OTH = som van lijsten zonder kans op zetel.
const PARLS = {
  KAMER:{n:'Kamer van volksvertegenwoordigers', short:'Kamer', seats:150, maj:76, merge:{PVDA:'PTB'}, mergeName:{PTB:'PVDA-PTB'},
    prev:{label:'2019',seats:{NVA:25,PS:20,VB:18,MR:14,ECOLO:13,CDV:12,PTB:12,ANDERS:12,VOORUIT:9,GROEN:8,LE:5,DEFI:2}},
    districts:[
      {id:'ANT',n:'Antwerpen',seats:24,thr:5,reg:'VL',v:{NVA:368877,VB:249826,VOORUIT:127973,CDV:125894,PVDA:125257,GROEN:90370,ANDERS:70890,OTH:32100}},
      {id:'OVL',n:'Oost-Vlaanderen',seats:20,thr:5,reg:'VL',v:{VB:234888,NVA:231470,VOORUIT:127758,CDV:125871,ANDERS:119200,GROEN:103722,PVDA:75942,OTH:19806}},
      {id:'WVL',n:'West-Vlaanderen',seats:16,thr:5,reg:'VL',v:{VB:202800,NVA:192037,VOORUIT:137422,CDV:121447,ANDERS:65840,GROEN:45502,PVDA:44129,OTH:17878}},
      {id:'VBR',n:'Vlaams-Brabant',seats:15,thr:5,reg:'VL',v:{NVA:182883,VB:119345,VOORUIT:98092,CDV:93465,ANDERS:83744,PVDA:57600,GROEN:57395,OTH:24161}},
      {id:'LIM',n:'Limburg',seats:12,thr:5,reg:'VL',v:{VB:141988,NVA:136606,CDV:90715,VOORUIT:75191,PVDA:52303,ANDERS:40985,GROEN:27619,OTH:11367}},
      {id:'BXL',n:'Brussel-Hoofdstad',seats:16,thr:5,reg:'BXL',fold:BXL_KAMER_FOLD,v:{MR:120155,PS:96516,PTB:86927,ECOLO:58645,LE:49425,DEFI:34143,TFA:24826,NVA:14472,VB:12754,OTH:21063}},
      {id:'WBR',n:'Waals-Brabant',seats:5,thr:5,reg:'WL',v:{MR:90486,LE:58077,PS:31741,ECOLO:23587,PTB:20221,DEFI:8750,NVA:5753,OTH:17657}},
      {id:'HAI',n:'Henegouwen',seats:17,thr:5,reg:'WL',v:{PS:213501,MR:192759,LE:114559,PTB:103339,ECOLO:36750,DEFI:15189,NVA:14184,OTH:49570}},
      {id:'LIE',n:'Luik',seats:14,thr:5,reg:'WL',v:{MR:179296,PS:137443,LE:103711,PTB:91188,ECOLO:49936,DEFI:13816,NVA:10840,OTH:45685}},
      {id:'LUX',n:'Luxemburg',seats:4,thr:5,reg:'WL',v:{LE:56289,MR:54196,PS:29488,ECOLO:13506,NVA:4413,DEFI:3975,OTH:13542}},
      {id:'NAM',n:'Namen',seats:7,thr:5,reg:'WL',v:{LE:90694,MR:80042,PS:52913,PTB:31463,ECOLO:22014,DEFI:8151,NVA:5526,OTH:21372}}
    ]},
  VLP:{n:'Vlaams Parlement', short:'Vlaams', seats:124, maj:63,
    districts:[
      {id:'ANT',n:'Antwerpen',seats:33,thr:5,reg:'VL',v:{NVA:327349,VB:269402,VOORUIT:141450,PVDA:126899,CDV:119014,GROEN:88424,ANDERS:69126,OTH:26162}},
      {id:'OVL',n:'Oost-Vlaanderen',seats:27,thr:5,reg:'VL',v:{VB:238108,NVA:227043,VOORUIT:167488,CDV:117056,ANDERS:99395,GROEN:81074,PVDA:78788,OTH:14044}},
      {id:'WVL',n:'West-Vlaanderen',seats:21,thr:5,reg:'VL',v:{VB:207902,NVA:177789,CDV:146291,VOORUIT:120690,ANDERS:61046,GROEN:46179,PVDA:43162,OTH:12119}},
      {id:'VBR',n:'Vlaams-Brabant',seats:21,thr:5,reg:'VL',v:{NVA:168814,VB:126749,VOORUIT:96154,CDV:90776,ANDERS:88439,GROEN:59004,PVDA:58670,OTH:36959}},
      {id:'LIM',n:'Limburg',seats:16,thr:5,reg:'VL',v:{VB:141912,NVA:135747,CDV:92984,VOORUIT:72166,PVDA:50183,ANDERS:38185,GROEN:26779,OTH:10957}},
      {id:'BXL',n:'Brussel (Nederlandstalig)',seats:6,thr:5,reg:'BXL',v:{GROEN:17936,TFA:14187,NVA:9208,VOORUIT:8458,VB:8431,ANDERS:8418,PVDA:6368,CDV:5016,OTH:940}}
    ]},
  WLP:{n:'Parlement de Wallonie', short:'Waals', seats:75, maj:38,
    note:'Zetels per provincie (apparentering) i.p.v. per circonscription.',
    districts:[
      {id:'HAI',n:'Hainaut',seats:27,thr:5,reg:'WL',v:{PS:212604,MR:196251,LE:120059,PTB:108527,ECOLO:37353,DEFI:17469,OTH:36236}},
      {id:'LIE',n:'Liège',seats:23,thr:5,reg:'WL',v:{MR:176772,PS:146120,LE:110565,PTB:85015,ECOLO:46813,DEFI:14287,OTH:39308}},
      {id:'NAM',n:'Namur',seats:11,thr:5,reg:'WL',v:{MR:87333,LE:86062,PS:58224,PTB:34782,ECOLO:23294,DEFI:9792,OTH:6529}},
      {id:'WBR',n:'Brabant wallon',seats:8,thr:5,reg:'WL',v:{MR:94100,LE:58593,PS:32144,ECOLO:23593,PTB:22037,DEFI:9593,OTH:8222}},
      {id:'LUX',n:'Luxembourg',seats:6,thr:5,reg:'WL',v:{MR:58034,LE:52200,PS:31326,ECOLO:13136,DEFI:4653,OTH:7740}}
    ]},
  BRP:{n:'Brussels Hoofdstedelijk Parlement', short:'Brussels', seats:89, maj:45, groups:true,
    districts:[
      {id:'FR',n:'Franse taalgroep',seats:72,maj:37,thr:5,reg:'BXL',v:{MR:101157,PS:85929,PTB:81542,LE:41640,ECOLO:38386,DEFI:31614,OTH:9493}},
      {id:'NL',n:'Nederlandse taalgroep',seats:17,maj:9,thr:5,reg:'BXL',v:{GROEN:18345,TFA:13242,NVA:9571,ANDERS:8537,VB:8475,VOORUIT:8045,PVDA:5619,CDV:5102,OTH:3443}}
    ]},
  DGP:{n:'Parlament der DG', short:'Duitstalig', seats:25, maj:13,
    districts:[
      {id:'DG',n:'Duitstalige Gemeenschap',seats:25,thr:0,reg:'DG',v:{PRODG:11654,CSP:7920,VIVANT:5700,SPDG:5473,PFF:4817,ECOLODG:3644,OTH:839}}
    ]},
  EU:{n:'Europees Parlement (Belgische zetels)', short:'Europees', seats:22, maj:null,
    note:'Franstalig kiescollege volgt de Waalse peiling (Brusselse Franstaligen niet apart).',
    districts:[
      {id:'NL',n:'Nederlandstalig kiescollege',seats:13,thr:0,reg:'VL',v:{VB:1034112,NVA:995868,CDV:594968,VOORUIT:570067,GROEN:450781,ANDERS:410743,PVDA:366285,OTH:85956}},
      {id:'FR',n:'Franstalig kiescollege',seats:8,thr:0,reg:'WL',v:{MR:900413,PS:529697,PTB:397055,LE:368668,ECOLO:259745,DEFI:75243,OTH:50758}},
      {id:'DG',n:'Duitstalig kiescollege',seats:1,thr:0,reg:'DG',v:{CSP:15169,PRODG:7134,PFF:5891,VIVANT:5281,SPDG:5131,ECOLODG:4819,OTH:0}}
    ]}
};
// officiële zetelverdeling 2024 (controle)
const SEATS2024 = {
  KAMER:{NVA:24,VB:20,MR:20,PTB:15,VOORUIT:13,PS:16,CDV:11,LE:14,ANDERS:7,GROEN:6,ECOLO:3,DEFI:1},
  VLP:{NVA:31,VB:31,VOORUIT:18,CDV:16,ANDERS:9,PVDA:9,GROEN:9,TFA:1},
  WLP:{MR:26,PS:19,LE:17,PTB:8,ECOLO:5},
  BRP:{MR:20,PS:16,PTB:15,LE:8,ECOLO:7,DEFI:6,GROEN:4,TFA:3,NVA:2,ANDERS:2,VB:2,VOORUIT:2,PVDA:1,CDV:1},
  DGP:{PRODG:8,CSP:5,VIVANT:4,SPDG:3,PFF:3,ECOLODG:2},
  SENAAT:{NVA:10,VB:8,MR:8,PS:6,VOORUIT:5,CDV:5,LE:5,PTB:4,ANDERS:3,PVDA:2,GROEN:2,ECOLO:1,PRODG:1},
  EU:{VB:3,NVA:3,CDV:2,VOORUIT:2,GROEN:1,ANDERS:1,PVDA:1,MR:3,PS:2,PTB:1,LE:1,ECOLO:1,CSP:1}
};

// Referentie per peilingregio = uitslag 2024 in dezelfde partij-indeling als de peilingen.
function shares(v){ const t=Object.values(v).reduce((a,b)=>a+b,0)||1; const o={}; for(const k in v) o[k]=v[k]/t*100; return o; }
function toRegionParties(v, reg){
  const set=REGIONS[reg].parties, o={}; set.forEach(p=>o[p]=0);
  for(const k in v){ o[set.includes(k)?k:'OTH'] += v[k]; }
  return o;
}
function sumDistricts(parl, reg){
  const o={}; PARLS[parl].districts.filter(d=>d.reg===reg).forEach(d=>{ for(const k in d.v) o[k]=(o[k]||0)+d.v[k]; }); return o;
}
const REF = {
  VL: shares(toRegionParties(sumDistricts('KAMER','VL'),'VL')),
  WL: shares(toRegionParties(sumDistricts('KAMER','WL'),'WL')),
  BXL: shares(toRegionParties(sumDistricts('BRP','BXL'),'BXL')),
  DG: shares(toRegionParties(sumDistricts('DGP','DG'),'DG'))
};
const REF_LABEL = {VL:'Kamer 2024, Vlaamse kieskringen', WL:'Kamer 2024, Waalse kieskringen', BXL:'Brussels Parlement 2024 (beide taalgroepen)', DG:'DG-parlement 2024'};

// Ingebouwde peilingen. Tot sept. 2026: Wikipedia, "Opinion polling for the next Belgian federal election".
// Vanaf nov. 2026: DPG Media (HLN/VTM), Le Soir, La Libre/LN24, met de regionale cijfers van filipvanlaenen.github.io
// (flemish_polls, walloon_polls). Datum = laatste veldwerkdag. Ontbrekende partijen (null) tellen niet mee in het gemiddelde.
const SPONSORS = {'Ipsos':'HLN, VTM, Le Soir, RTL', 'ULB/UAntwerpen':'VRT, RTBF, De Standaard', 'iVOX':'HLN, VTM', 'Dedicated':'LN24'};
const P = (region,date,pollster,n,keys,vals)=>{ const values={}; keys.forEach((k,i)=>{ if(vals[i]!==null) values[k]=vals[i]; }); return {id:'b-'+region+'-'+date+'-'+pollster.slice(0,4),builtin:true,region,date,pollster,sponsor:SPONSORS[pollster]||'',n,values}; };
const KV=['NVA','VB','VOORUIT','CDV','ANDERS','PVDA','GROEN','OTH'];
const KW=['MR','PS','LE','PTB','ECOLO','DEFI','OTH'];
const KB=['MR','PS','PTB','ECOLO','LE','DEFI','GROEN','TFA','NVA','ANDERS','VB','VOORUIT','PVDA','CDV','OTH'];
const I='Ipsos', U='ULB/UAntwerpen', IV='iVOX', D='Dedicated', _=null;
const BUILTIN_POLLS = [
  // De Grote Peiling (Ipsos voor HLN, VTM, Le Soir, RTL), veldwerk 12–16 dec. 2026, na de val van de federale regering
  P('VL','2026-12-16',I,1000,KV,[22.2,30.0,16.3,13.0,3.8,6.9,6.6,1.2]),
  // Flitspeiling iVOX voor HLN en VTM, 26 nov. 2026 (alleen Vlaanderen)
  P('VL','2026-11-26',IV,1000,KV,[21.9,28.5,13.2,12.4,5.9,10.9,5.8,1.4]),
  P('VL','2026-09-15',I,1000,KV,[23.0,27.8,12.9,13.3,6.1,10.0,6.2,0.7]),
  P('VL','2026-06-09',I,1001,KV,[22.3,26.6,12.9,12.6,6.9,10.1,7.0,1.6]),
  P('VL','2026-04-05',U,2145,KV,[27.7,20.8,12.9,12.2,6.9,10.6,7.3,1.5]),
  P('VL','2026-03-09',I,1001,KV,[25.5,25.4,12.8,12.6,5.6,9.8,7.7,0.6]),
  P('VL','2025-12-09',I,1000,KV,[25.6,23.9,11.4,13.9,7.1,10.2,7.0,0.9]),
  P('VL','2025-09-23',I,1000,KV,[23.4,26.7,13.6,13.4,5.7,9.1,7.3,0.8]),
  P('VL','2025-06-03',I,1000,KV,[26.3,22.8,13.4,14.5,6.1,8.9,7.4,0.6]),
  P('VL','2025-05-23',U,2278,KV,[26.6,20.6,14.8,13.7,5.7,8.9,7.3,2.1]),
  P('VL','2025-03-11',I,1000,KV,[25.5,25.7,14.3,11.7,6.0,10.0,6.6,0.2]),
  P('VL','2024-11-21',I,1000,KV,[24.6,23.5,15.5,13.3,7.2,7.9,6.9,1.1]),
  P('VL','2024-09-17',I,1000,KV,[26.7,23.2,14.8,11.3,6.8,8.9,6.5,1.8]),
  P('WL','2026-12-16',I,1017,KW,[21.6,28.1,14.8,24.5,7.2,_,3.8]),
  // Dedicated voor LN24, 5–16 nov. 2026: DéFI en andere niet gepubliceerd
  P('WL','2026-11-16',D,598,KW,[19.1,27.1,16.1,18.2,8.2,_,_]),
  P('WL','2026-09-15',I,1000,KW,[20.3,29.0,17.6,18.9,8.9,_,5.3]),
  P('WL','2026-06-09',I,1002,KW,[20.1,29.0,20.2,16.8,8.1,_,5.8]),
  P('WL','2026-04-05',U,2126,KW,[20.0,24.9,19.3,18.6,6.8,_,10.4]),
  P('WL','2026-03-09',I,1001,KW,[21.0,27.9,19.4,17.0,7.9,_,6.8]),
  P('WL','2025-12-09',I,1002,KW,[21.4,29.0,17.3,19.6,7.4,_,5.3]),
  P('WL','2025-09-23',I,1000,KW,[23.9,26.2,18.2,18.4,7.7,_,5.6]),
  P('WL','2025-06-03',I,1000,KW,[24.0,25.5,19.2,16.8,8.6,3.2,2.7]),
  P('WL','2025-05-23',U,2064,KW,[22.8,24.0,20.3,17.1,7.1,_,8.7]),
  P('WL','2025-03-11',I,1000,KW,[24.8,25.8,18.5,17.4,7.8,_,5.7]),
  P('WL','2024-11-21',I,1000,KW,[27.4,24.6,20.6,12.9,8.1,_,6.4]),
  P('WL','2024-09-17',I,1000,KW,[26.6,21.7,22.6,13.1,8.1,_,7.9]),
  // Ipsos dec. 2026 Brussel: alleen de Franstalige partijen gepubliceerd; Vlaamse partijen, TFA en andere volgen de vorige peilingen
  P('BXL','2026-12-16',I,600,KB,[16.6,15.9,24.0,7.7,10.7,5.4,_,_,_,_,_,_,_,_,_]),
  P('BXL','2026-09-15',I,600,KB,[15.5,20.3,21.4,9.9,9.5,5.2,3.4,1.3,4.8,0.2,3.4,1.9,1.8,0.0,1.4]),
  P('BXL','2026-06-09',I,602,KB,[13.9,18.3,24.8,8.9,9.4,6.0,2.8,1.9,5.1,1.2,3.0,1.1,1.5,0.4,1.7]),
  P('BXL','2026-04-05',U,1083,KB,[14.2,15.9,24.4,6.5,11.4,7.3,4.2,_,4.6,1.1,1.6,3.0,_,1.5,4.1]),
  P('BXL','2026-03-09',I,600,KB,[16.4,18.4,25.5,7.1,11.7,4.5,2.0,0.9,3.7,0.9,2.9,1.4,1.0,1.5,2.1]),
  P('BXL','2025-12-09',I,600,KB,[17.2,19.8,22.3,7.4,9.0,5.6,2.8,2.3,3.2,1.0,5.1,1.1,0.6,1.3,1.3]),
  P('BXL','2025-09-23',I,600,KB,[16.9,20.3,20.6,9.5,9.7,3.8,2.9,0.6,3.2,1.1,4.3,2.8,1.0,0.8,2.5]),
  P('BXL','2025-06-03',I,600,KB,[21.4,21.7,17.4,7.4,9.2,3.2,2.4,2.5,3.2,1.7,3.8,2.1,1.3,0.5,2.2]),
  P('BXL','2025-05-23',U,1542,KB,[21.4,17.8,19.0,8.3,9.1,4.3,3.7,_,4.4,1.5,2.6,1.9,_,2.1,4.0]),
  P('BXL','2025-03-11',I,600,KB,[21.8,20.1,17.1,9.0,9.7,6.9,1.6,1.3,_,1.3,_,1.4,1.1,0.5,8.2]),
  P('BXL','2024-11-21',I,591,KB,[20.0,20.2,19.7,11.2,6.5,5.7,2.3,2.5,3.2,0.7,1.6,2.9,1.2,0.8,1.5]),
  P('BXL','2024-09-17',I,600,KB,[22.6,20.4,15.4,9.8,8.4,6.2,2.0,2.0,2.0,1.5,2.7,1.4,1.8,1.5,2.3])
];

// ---------- rekenen ----------
const DAY=864e5;
const dnum = s => { const [y,m,d]=s.split('-').map(Number); return Date.UTC(y,m-1,d)/DAY; };

// zet een peiling om naar de partij-indeling van de regio (onbekende partijen → OTH)
function normPoll(p){
  const set=REGIONS[p.region].parties, o={};
  for(const k in p.values){ const t=set.includes(k)?k:'OTH'; o[t]=(o[t]||0)+(+p.values[k]||0); }
  return o;
}

// gewogen gemiddelde op datum T (dagnummer); opts: halfLife, rating{pollster:w}, house(bool)
function aggregate(polls, region, T, opts){
  const set=REGIONS[region].parties;
  const ps=polls.filter(p=>p.region===region && dnum(p.date)<=T).map(p=>({...p,t:dnum(p.date),x:normPoll(p)}));
  if(!ps.length) return null;
  const H=opts.halfLife||90;
  const w = p => Math.pow(0.5,(T-p.t)/H) * Math.min(2,Math.sqrt((p.n||800)/1000)) * ((opts.rating&&opts.rating[p.pollster])??1);
  const avg = (list, val, at) => { const o={}; let nEff=0, wmax=0;
    const ws=list.map(p=>Math.pow(0.5,(at-p.t)/H) * Math.min(2,Math.sqrt((p.n||800)/1000)) * ((opts.rating&&opts.rating[p.pollster])??1));
    wmax=Math.max(...ws,1e-9);
    set.forEach(k=>{ let s=0,sw=0; list.forEach((p,i)=>{ const v=val(p,k); if(v!=null){ s+=ws[i]*v; sw+=ws[i]; } }); o[k]= sw? s/sw : 0; });
    list.forEach((p,i)=>nEff+=ws[i]/wmax*(p.n||800));
    return {o,nEff};
  };
  let house={};
  if(opts.house){
    const raw=(p,k)=>p.x[k]??null;
    const dev={}, cnt={};
    ps.forEach(p=>{ const a=avg(ps.filter(q=>q!==p && q.t<=p.t+30 && q.t>=p.t-180),raw,p.t).o;
      const others=ps.filter(q=>q!==p && q.t<=p.t+30 && q.t>=p.t-180); if(!others.length) return;
      dev[p.pollster]=dev[p.pollster]||{}; cnt[p.pollster]=(cnt[p.pollster]||0)+1;
      set.forEach(k=>{ if(p.x[k]!=null) dev[p.pollster][k]=(dev[p.pollster][k]||0)+(p.x[k]-a[k]); }); });
    const total=Object.values(cnt).reduce((a,b)=>a+b,0)||1;
    set.forEach(k=>{ let c=0; for(const h in dev) c+=(dev[h][k]||0)/(cnt[h]+2)*cnt[h]/total;
      for(const h in dev){ house[h]=house[h]||{}; house[h][k]=(dev[h][k]||0)/(cnt[h]+2)-c; } });
  }
  const adj=(p,k)=> p.x[k]==null?null: p.x[k]-((house[p.pollster]||{})[k]||0);
  const r=avg(ps,adj,T); const s=Object.values(r.o).reduce((a,b)=>a+b,0)||1;
  for(const k in r.o) r.o[k]=Math.max(0,r.o[k])*100/s;
  return {shares:r.o, nEff:Math.min(r.nEff,6000), count:ps.length, house, w:ps.map(p=>({id:p.id,w:w(p)}))};
}

// swing van regio-scores naar een kieskring
function swingDistrict(d, S, R, mode){
  const set=REGIONS[d.reg].parties, fold=d.fold||{}, base=shares(d.v), groups={};
  set.forEach(q=>{ if(q==='OTH') return; const p=fold[q]||q; if(d.v[p]!=null){ (groups[p]=groups[p]||[]).push(q); } });
  const out={};
  for(const p in base){
    const qs = p==='OTH' || !groups[p] ? ['OTH'] : groups[p];
    const s=qs.reduce((a,q)=>a+(S[q]||0),0), r=qs.reduce((a,q)=>a+(R[q]||0),0);
    // lijsten die onder OTH vallen delen de OTH-factor
    out[p] = mode==='uniform' || r<=0 ? Math.max(0, base[p] + (qs[0]==='OTH' ? (s-r)*base[p]/Math.max(1e-9,otherBase(d,groups,base)) : (s-r)))
                                      : base[p]*s/r;
  }
  const t=Object.values(out).reduce((a,b)=>a+b,0)||1; for(const k in out) out[k]=out[k]*100/t;
  return out;
}
function otherBase(d,groups,base){ let s=0; for(const p in base) if(p==='OTH'||!groups[p]) s+=base[p]; return s; }

function dhondt(sh, seats, thr){
  const el=Object.keys(sh).filter(p=>p!=='OTH' && sh[p]>=thr && sh[p]>0), res={};
  el.forEach(p=>res[p]=0);
  for(let i=0;i<seats;i++){ let best=null,bq=-1; for(const p of el){ const q=sh[p]/(res[p]+1); if(q>bq){bq=q;best=p;} } if(best) res[best]++; }
  return res;
}

// projectie voor alle parlementen; S[reg] = regio-scores (%)
function project(S, opts={}){
  const out={};
  for(const k in PARLS){
    const P=PARLS[k], tot={}, ds=[];
    P.districts.forEach(d=>{
      const sh = S[d.reg] ? swingDistrict(d, S[d.reg], REF[d.reg], opts.mode) : shares(d.v);
      if(opts.noise){ for(const p in sh) sh[p]*=Math.exp(opts.noise()); const t=Object.values(sh).reduce((a,b)=>a+b,0); for(const p in sh) sh[p]=sh[p]*100/t; }
      const seats=dhondt(sh,d.seats,d.thr);
      ds.push({id:d.id,shares:sh,seats});
      for(const p in seats){ const q=(P.merge&&P.merge[p])||p; tot[q]=(tot[q]||0)+seats[p]; }
    });
    out[k]={districts:ds,totals:tot};
  }
  out.SENAAT=senate(out);
  return out;
}

// ---------- Senaat ----------
// 50 deelstaatsenatoren + 10 gecoöpteerden (Kieswetboek art. 210-212bis, regels 2014/2024).
// - 29 Nederlandstalig: D'Hondt op de stemmen voor het Vlaams Parlement (incl. Brussel).
// - 20 Franstalig: D'Hondt op de stemmen voor het Waals Parlement + Franse taalgroep Brussels Parlement.
// - 1 Duitstalig: verkozen door het DG-parlement (model: grootste partij daar).
// - 6 + 4 gecoöpteerden: grootste overschotten op de Kamerstemmen per taalgroep.
// Voorwaarde: minstens 1 zetel en 5% in het Vlaams Parlement (NL), of in zowel het Waals Parlement
// als de Franse taalgroep van het Brussels Parlement (FR).
const SENATE = {seats:60, maj:31, nl:29, fr:20, coNl:6, coFr:4};
function distVotes(parl, proj, filter){
  const v={}; PARLS[parl].districts.forEach((d,i)=>{ if(filter&&!filter(d)) return;
    const tot=Object.values(d.v).reduce((a,b)=>a+b,0), sh=proj[parl].districts[i].shares;
    for(const p in sh) if(p!=='OTH') v[p]=(v[p]||0)+sh[p]/100*tot; });
  return v;
}
function pctOf(v){ const t=Object.values(v).reduce((a,b)=>a+b,0)||1, o={}; for(const p in v) o[p]=v[p]/t*100; return o; }
function largestRemainder(v, seats){
  const t=Object.values(v).reduce((a,b)=>a+b,0); const res={}; if(!t) return res;
  const q=Object.keys(v).map(p=>({p,x:v[p]*seats/t})); let left=seats;
  q.forEach(o=>{ res[o.p]=Math.floor(o.x); left-=res[o.p]; });
  q.sort((a,b)=>(b.x-Math.floor(b.x))-(a.x-Math.floor(a.x))).slice(0,left).forEach(o=>res[o.p]++);
  return res;
}
function senate(proj){
  const pick=(v,ok)=>{ const o={}; for(const p in v) if(ok(p)) o[p]=v[p]; return o; };
  // Nederlandstalig
  const vlp=distVotes('VLP',proj), vlpPct=pctOf(vlp), vlpSeats=proj.VLP.totals;
  const okNl=p=>PARTIES[p]?.lang==='nl' && (vlpSeats[p]||0)>=1 && vlpPct[p]>=5;
  // Franstalig
  const wlp=distVotes('WLP',proj), bfr=distVotes('BRP',proj,d=>d.id==='FR');
  const wPct=pctOf(wlp), bPct=pctOf(bfr), bIdx=PARLS.BRP.districts.findIndex(d=>d.id==='FR');
  const bSeats=proj.BRP.districts[bIdx].seats, wSeats=proj.WLP.totals;
  const okFr=p=>PARTIES[p]?.lang==='fr' && (wSeats[p]||0)>=1 && (bSeats[p]||0)>=1 && wPct[p]>=5 && bPct[p]>=5;
  const frVotes={}; for(const p in wlp) frVotes[p]=(frVotes[p]||0)+wlp[p]; for(const p in bfr) frVotes[p]=(frVotes[p]||0)+bfr[p];
  const dsNl=dhondt(pick(vlp,okNl),SENATE.nl,0), dsFr=dhondt(pick(frVotes,okFr),SENATE.fr,0);
  // Duitstalig: grootste partij in het DG-parlement
  const dg=proj.DGP.totals, dgTop=Object.keys(dg).sort((a,b)=>dg[b]-dg[a])[0];
  const dsDg=dgTop?{[dgTop]:1}:{};
  // gecoöpteerden op Kamerstemmen
  const kNl=distVotes('KAMER',proj,d=>d.reg==='VL'||d.reg==='BXL'), kFr=distVotes('KAMER',proj,d=>d.reg==='WL'||d.reg==='BXL');
  const coNl=largestRemainder(pick(kNl,okNl),SENATE.coNl), coFr=largestRemainder(pick(kFr,okFr),SENATE.coFr);
  const tot={}, add=o=>{ for(const p in o) if(o[p]) tot[p]=(tot[p]||0)+o[p]; };
  [dsNl,dsFr,dsDg,coNl,coFr].forEach(add);
  return {totals:tot, parts:{dsNl,dsFr,dsDg,coNl,coFr}};
}

function randn(rng){ let u=0,v=0; while(!u)u=rng(); while(!v)v=rng(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
function mulberry(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

// Monte Carlo: centrale scores + onzekerheid per regio
function simulate(central, unc, opts){
  const N=opts.n||2000, rng=mulberry(opts.seed||7), sims=[];
  const loc=opts.local??0.06;
  for(let i=0;i<N;i++){
    const S={};
    for(const reg in central){ const c=central[reg], o={}; let t=0;
      for(const q in c){ const sd=unc[reg]?unc[reg][q]:0; o[q]=Math.max(0,c[q]+sd*randn(rng)); t+=o[q]; }
      for(const q in o) o[q]=o[q]*100/(t||1); S[reg]=o; }
    sims.push(project(S,{mode:opts.mode,noise:()=>loc*randn(rng)}));
  }
  return sims;
}
// standaardfout per partij (procentpunten)
function uncertainty(shares, nEff, sys){
  const o={}; for(const q in shares){ const p=shares[q]; o[q]=Math.sqrt(p*(100-p)/Math.max(nEff,100) + Math.pow(sys*Math.sqrt(p/10),2)); } return o;
}
function quant(arr,q){ const a=[...arr].sort((x,y)=>x-y); return a[Math.min(a.length-1,Math.max(0,Math.round(q*(a.length-1))))]; }

root.ElecModel = {SENATE,senate,PARTIES,ORDER,REGIONS,PARLS,SEATS2024,REF,REF_LABEL,BUILTIN_POLLS,aggregate,swingDistrict,dhondt,project,simulate,uncertainty,quant,dnum,shares,normPoll};
})(typeof window!=='undefined'?window:globalThis);
