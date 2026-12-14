// Stable criteria IDs keep exported snapshots comparable across locales.
export const axes = [
  ['msu','Sprachen','Languages'],
  ['gwv','Touch','Touch'],
  ['prl','Assistenz','Assistance'],
  ['atc','Anpassung','Customisation'],
  ['onb','Freiheit','Openness'],
  ['hxk','Hardware','Hardware']
];
export const features = {
  m:['Mehrere Eingabesprachen','Multiple input languages'],
  s:['Sprachmix ohne Umschalten','Mixed languages without switching'],
  u:['Nichtlateinische Schrift','Non-Latin script'],
  g:['Wischaktionen oder Richtungsgesten','Swipe actions or directional gestures'],
  w:['Ganze Wörter wischen','Glide typing for whole words'],
  v:['Spracheingabe oder Übergabe','Voice typing or handoff'],
  p:['Wort- oder Phrasenvorschläge','Word or phrase suggestions'],
  r:['Autokorrektur','Autocorrection'],
  l:['Lernen aus der Eingabe','Learns from typing'],
  a:['Layouts oder Tasten anpassen','Layout or key options'],
  t:['Farben oder Designs','Colours or themes'],
  c:['Zwischenablage oder Textbausteine','Clipboard or snippets'],
  o:['Freier Quellcode','Free and open source'],
  n:['Ohne Android-Internetberechtigung','No Android INTERNET permission'],
  b:['Eigener Datenexport oder Backup','Data export or backup'],
  h:['Explizite Hardwareunterstützung','Explicit physical keyboard support'],
  x:['Eingabehilfen an physischen Tasten','Typing aids for physical keyboards'],
  k:['Physische Tasten frei umbelegen','Remappable physical keys'],
  e:['Emoji-Eingabe','Emoji input'],
  f:['Einhand- oder geteiltes Layout','One-handed or split layout'],
  d:['Lokales Diktieren','On-device dictation'],
  i:['Transliteration','Transliteration'],
  j:['Terminal- oder Steuerungstasten','Terminal or control keys'],
  q:['Persönliches Wörterbuch','Personal dictionary']
};
export const extras = 'efdijq';
export const profiles = [[5,5,5,5,5,5],[10,2,7,2,2,1],[2,1,3,5,3,10],[3,10,6,4,1,0],[1,1,1,2,10,1]];
export function status(app,key) {
  if(app.y.includes(key)||app.extra.includes(key)) return 'yes';
  return app.n.includes(key)?'no':'unknown';
}
export function counts(app) {
  return axes.map(([ids])=>[...ids].filter(k=>status(app,k)==='yes').length);
}
export function rank(apps,weights=profiles[0]) {
  const valid=Array.isArray(weights)&&weights.length===axes.length&&weights.every(v=>Number.isFinite(v)&&v>=0&&v<=10)&&weights.some(Boolean);
  const w=valid?weights:profiles[0];
  const total=w.reduce((x,y)=>x+y);
  const list=apps.map(app=>{
    const values=counts(app);
    const score=Math.round(100*values.reduce((sum,n,i)=>sum+n*w[i],0)/(3*total));
    return {...app,values,score,unknown:18-app.y.length-app.n.length};
  }).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name,'en'));
  let place=0;
  return list.map((app,i)=>{
    if(!i||app.score!==list[i-1].score) place=i+1;
    return {...app,rank:place};
  });
}
