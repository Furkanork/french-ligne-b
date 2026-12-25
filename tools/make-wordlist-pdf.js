// Rebuilds docs/mots-frequents.pdf from the site's word data. Run: node tools/make-wordlist-pdf.js
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+require('path').resolve(__dirname,'..','index.html'));await p.waitForTimeout(500);
const D=await p.evaluate(()=>({FREQ,VOCAB,IDIOMS,IDIOMS_C,cats:Object.keys(FREQ)}));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const CAT_EN={Verbes:"Verbs",Noms:"Nouns",Adjectifs:"Adjectives",Adverbes:"Adverbs",Expressions:"Linking words & expressions"};
const COL={Verbes:"#003CA6",Noms:"#CF009E",Adjectifs:"#007852",Adverbes:"#C9910D",Expressions:"#62259D"};
const total=Object.values(D.FREQ).reduce((s,a)=>s+a.length,0);
const vocN=D.VOCAB.reduce((s,g)=>s+g.w.length,0);
const row=(w)=>{const ff=w[2]&&w[2][0]==="!";const note=w[2]?w[2].replace(/^!\s*/,""):"";
  return `<div class="w"><span class="bx"></span><span class="fr">${esc(w[0])}</span><span class="en">${esc(w[1])}${note?`<span class="note${ff?" ff":""}">${ff?'<b>False friend</b> ':''}${esc(note)}</span>`:""}</span></div>`};
const section=(cat,i)=>`<section class="cat" style="--c:${COL[cat]||'#1b2463'}">
  <h2><span class="num">${i+1}</span>${esc(cat)} <small>${esc(CAT_EN[cat]||"")} · ${D.FREQ[cat].length} words</small></h2>
  <div class="words">${D.FREQ[cat].map(row).join("")}</div></section>`;
const html=`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;0,7..72,700;1,7..72,400&display=block" rel="stylesheet">
<style>
@page{size:A4;margin:16mm 15mm 18mm}
*{box-sizing:border-box}
body{margin:0;font-family:Literata,"Bitstream Charter",Georgia,serif;color:#151a3b;font-size:9.2pt;line-height:1.3}
h1,h2,h3,.plate,.eyebrow{font-family:Archivo,Inter,Arial,sans-serif}
.cover{height:257mm;display:flex;flex-direction:column;justify-content:center;page-break-after:always}
.kicker{font-family:Archivo,Inter,sans-serif;font-stretch:85%;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#555c7a;font-size:10pt;margin:0 0 6mm}
.plate{display:inline-block;align-self:flex-start;background:#1b2463;color:#fff;font-stretch:72%;font-weight:800;text-transform:uppercase;letter-spacing:.03em;font-size:44pt;line-height:.95;padding:5mm 8mm 6mm;border-radius:3mm;box-shadow:inset 0 0 0 2mm #1b2463,inset 0 0 0 2.8mm #fff}
.plate small{display:block;font-size:11pt;font-weight:500;letter-spacing:.2em;margin-top:2mm}
.lede{font-size:12.5pt;line-height:1.55;max-width:150mm;margin:10mm 0 8mm}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;max-width:160mm}
.stats div{border:0.4mm solid #d3d8e3;border-radius:2.5mm;padding:4mm}
.stats b{display:block;font-family:Archivo,Inter,sans-serif;font-stretch:80%;font-size:24pt;line-height:1}
.how{margin-top:9mm;max-width:160mm;font-size:10.5pt}
.how li{margin:1.2mm 0}
.line{display:flex;gap:2mm;margin-top:12mm}.line i{flex:1;height:3mm;border-radius:1.5mm}
h2{font-stretch:80%;font-weight:800;font-size:17pt;margin:0 0 3mm;padding-bottom:2mm;border-bottom:1mm solid var(--c);display:flex;align-items:center;gap:3mm;break-after:avoid}
h2 small{font-size:9.5pt;font-weight:600;color:#555c7a;letter-spacing:.02em;margin-left:auto}
.num{display:inline-grid;place-items:center;width:9mm;height:9mm;border-radius:50%;border:1.6mm solid var(--c);font-size:9.5pt;font-stretch:90%}
section{margin-bottom:8mm}
section.cat{break-before:auto;margin-bottom:9mm}
.words{columns:2;column-gap:7mm;column-rule:0.25mm solid #e3e7ee}
.w{display:grid;grid-template-columns:5mm 40% 1fr;gap:0 2mm;padding:1.25mm 1mm;border-bottom:0.25mm solid #e3e7ee;break-inside:avoid;align-items:start}
.w:nth-child(even){background:#f6f7fa}
.w .fr{font-weight:700}.w .en{color:#2d3352}
.bx{display:inline-block;width:3.2mm;height:3.2mm;border:0.35mm solid #8a90aa;border-radius:.6mm;margin-top:.7mm}
.note{display:block}
.words td{padding:1.5mm 2mm;border-bottom:0.25mm solid #e3e7ee;vertical-align:top}
.words tr{break-inside:avoid}
.words tr:nth-child(even) td{background:#f6f7fa}
.words .fr{font-weight:700}
.words .en{color:#2d3352}
.box span{display:inline-block;width:3.2mm;height:3.2mm;border:0.35mm solid #8a90aa;border-radius:.6mm;margin-top:.6mm}
.note{font-size:8pt;color:#555c7a;font-style:italic;margin-top:.5mm}
.note.ff{color:#b42318;font-style:normal}.note.ff b{font-family:Archivo,Inter,sans-serif;font-stretch:85%;text-transform:uppercase;font-size:7pt;letter-spacing:.05em;border:0.3mm solid #b42318;border-radius:.8mm;padding:0 .8mm;margin-right:1mm}
.part{break-before:page}
.part h1{font-stretch:75%;font-weight:800;font-size:24pt;margin:0 0 2mm;text-transform:uppercase}
.part>p{color:#555c7a;margin:0 0 4mm}
.topics{display:grid;grid-template-columns:1fr 1fr;gap:0 8mm}
.topic{break-inside:avoid;margin-bottom:4.5mm}
.topic:nth-last-child(-n+2){margin-bottom:0}
.topic td{padding:.8mm 1.5mm}
.topic h3{font-stretch:82%;font-size:12pt;margin:0 0 1.5mm;padding-bottom:1mm;border-bottom:0.6mm solid #E19BDF}
.topic table{width:100%;border-collapse:collapse}
.topic td{padding:1mm 1.5mm;border-bottom:0.25mm solid #e3e7ee;vertical-align:top}
.topic td:first-child{font-weight:700;width:52%}
.idioms{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.idiom{border:0.35mm solid #d3d8e3;border-left:1.6mm solid var(--c);border-radius:1.5mm;padding:2.5mm 3mm;break-inside:avoid}
.idiom b{display:block;font-size:10pt}
.idiom span{display:block}
.idiom i{display:block;font-size:8pt;color:#555c7a;margin-top:.5mm}
.idhead{margin:7mm 0 3mm;font-family:Archivo,Inter,sans-serif;font-stretch:82%;font-size:13pt}
</style></head><body>
<div class="cover">
  <p class="kicker">Ligne B · Ligne C · Word list</p>
  <div class="plate">Mots fréquents<small>Français · niveaux B et C</small></div>
  <p class="lede">The ${total} words beyond A2 that keep coming back in B1–B2 articles, news, podcasts and exam texts, plus ${vocN} topic words and ${D.IDIOMS.length+D.IDIOMS_C.length} idioms. Learn these and most B-level texts become readable.</p>
  <div class="stats"><div><b>${total}</b>frequent words in ${D.cats.length} groups</div><div><b>${vocN}</b>topic words for exam themes</div><div><b>${D.IDIOMS.length+D.IDIOMS_C.length}</b>idioms, B2 and C level</div></div>
  <ol class="how">
    <li><b>Tick the box</b> once you'd recognise a word in a text.</li>
    <li>Cover the English column and test yourself; then cover the French.</li>
    <li>Words marked <b style="color:#b42318">False friend</b> look like English but mean something else: learn those first.</li>
    <li>The same words are in the app's Flashcards tab, with audio and spaced repetition.</li>
  </ol>
  <div class="line">${Object.values(COL).map(c=>`<i style="background:${c}"></i>`).join("")}<i style="background:#E19BDF"></i><i style="background:#B6BD00"></i><i style="background:#D35400"></i></div>
</div>
${D.cats.map(section).join("")}
<div class="part">
  <h1>Vocabulaire par thème</h1><p>${vocN} words: describing people, then the six topics that come up most in DELF B1–B2 exams.</p>
  <div class="topics">${D.VOCAB.map(g=>`<div class="topic"><h3>${esc(g.t)}</h3><table><tbody>${g.w.map(w=>`<tr><td>${esc(w[0])}</td><td>${esc(w[1])}</td></tr>`).join("")}</tbody></table></div>`).join("")}</div>
</div>
<div class="part">
  <h1>Expressions</h1><p>Idioms, their meaning, and what they say word for word.</p>
  <div class="idhead">B2 · everyday idioms</div>
  <div class="idioms" style="--c:#B6BD00">${D.IDIOMS.map(x=>`<div class="idiom"><b>${esc(x[0])}</b><span>${esc(x[1])}</span><i>literally "${esc(x[2])}"</i></div>`).join("")}</div>
  <div class="idhead" style="break-before:page">C1–C2 · advanced idioms</div>
  <div class="idioms" style="--c:#D35400">${D.IDIOMS_C.map(x=>`<div class="idiom"><b>${esc(x[0])}</b><span>${esc(x[1])}</span><i>literally "${esc(x[2])}"</i></div>`).join("")}</div>
</div>
</body></html>`;
const q=await b.newPage();await q.setContent(html,{waitUntil:'networkidle'});await q.evaluate(()=>document.fonts.ready);
console.log('fonts loaded:',await q.evaluate(()=>[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family).filter((v,i,a)=>a.indexOf(v)===i).join(', ')));
await q.pdf({path:require('path').resolve(__dirname,'..','docs','mots-frequents.pdf'),format:'A4',printBackground:true,displayHeaderFooter:true,
 headerTemplate:'<div></div>',
 footerTemplate:'<div style="width:100%;font-family:Arial,sans-serif;font-size:7.5pt;color:#8a90aa;padding:0 15mm;display:flex;justify-content:space-between"><span>Ligne B · Mots fréquents</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
 margin:{top:'16mm',bottom:'18mm',left:'15mm',right:'15mm'}});
await b.close()})();
