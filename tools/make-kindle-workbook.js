// Builds docs/kindle-workbook.pdf: a 14-day write-in workbook sized for the Kindle Scribe (158 × 210 mm).
// Exercises come from the site's own drill banks. Run: node tools/make-kindle-workbook.js
"use strict";
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, "..");

/* ---- the plan: one day = recap + station questions + words + writing ---- */
const DAYS = [
 { t: "Passé composé ou imparfait ?", st: ["passe"], part: 0,
   recap: `<p><b>Imparfait</b> = the set: background, habits, states, "was …-ing". <i>Il faisait beau. Quand j'étais petit, je jouais au foot.</i></p>
     <p><b>Passé composé</b> = the action: events that happened and moved the story on. <i>Soudain, le téléphone a sonné.</i></p>
     <p><b>Together:</b> <i>Je dormais quand tu as appelé.</i> Signal words: <i>d'habitude, souvent, autrefois</i> → imparfait · <i>soudain, hier, un jour, une fois</i> → passé composé.</p>
     <p class="s">Imparfait: nous-stem + ais, ais, ait, ions, iez, aient (être → ét-). Passé composé with <b>être</b>: aller, venir, arriver, partir, entrer, sortir, monter, descendre, naître, mourir, rester, tomber, retourner, devenir + reflexive verbs. The participle then agrees.</p>`,
   write: "Écris une carte postale (6–8 phrases) : décris le lieu à l'imparfait (le temps, l'hôtel, les gens) et raconte ce que tu as fait hier au passé composé." },
 { t: "Plus-que-parfait et récit", st: ["passe"], part: 1,
   recap: `<p><b>Plus-que-parfait</b> = "had done": an action before another past action. <i>avais / étais</i> + participle, same avoir/être choice as the passé composé.</p>
     <p><i>Quand je suis arrivé, le film avait déjà commencé.</i> · <i>Elle m'a dit qu'elle avait vu ce film.</i></p>
     <p class="s">A story = imparfait for the scene + passé composé for events + plus-que-parfait for what had happened before.</p>`,
   write: "Raconte un souvenir de vacances d'enfance (8 phrases). Utilise au moins deux plus-que-parfaits." },
 { t: "Pronoms : le, la, les, lui, leur", st: ["pronoms"], part: 0,
   recap: `<p><b>le / la / l' / les</b> replace a direct object (no preposition): <i>Je vois le film → Je le vois.</i></p>
     <p><b>lui / leur</b> replace <b>à + a person</b> (like the German dative): <i>Je parle à Marie → Je lui parle. Je téléphone à mes amis → Je leur téléphone.</i></p>
     <p>Verbs with à + person: parler, donner, dire, écrire, demander, répondre, téléphoner, obéir, promettre, permettre, montrer, offrir, plaire, prêter, rendre, emprunter, ressembler, sourire, mentir, raconter…</p>
     <p class="s">The pronoun goes before the verb; in the passé composé before avoir/être; with aller/vouloir + infinitive before the infinitive. A direct object before avoir makes the participle agree: <i>Il ne l'a pas remboursée</i> (la dette).</p>`,
   write: "Écris 8 phrases sur des personnes de ta famille ou des amis : à qui tu téléphones, écris, offres quelque chose… Remplace chaque personne par lui ou leur." },
 { t: "Pronoms : y, en et l'ordre", st: ["pronoms"], part: 1,
   recap: `<p><b>y</b> = à + a thing or a place: <i>J'y pense. J'y vais.</i> · <b>en</b> = de + a thing, a quantity, du/de la/des: <i>J'en ai trois. J'en veux.</i></p>
     <p><b>Order:</b> me te se nous vous → le la les → lui leur → y → en. <i>Il me le donne. Je le lui donne. Il y en a.</i></p>
     <p class="s">Positive command: after the verb with hyphens, me → moi: <i>Donne-le-moi !</i> Negative command: normal order: <i>Ne me le donne pas.</i></p>`,
   write: "Décris ce que tu as mangé, bu et acheté aujourd'hui (8 phrases). Utilise en au moins trois fois et y deux fois." },
 { t: "Négation et comparaison", st: ["negation"], part: -1,
   recap: `<p><b>ne … jamais</b> never · <b>ne … plus</b> no longer · <b>ne … rien</b> nothing · <b>ne … personne</b> nobody · <b>ne … aucun(e)</b> not a single · <b>ne … que</b> only · <b>ne … ni … ni</b> neither … nor</p>
     <p>Passé composé: <i>Je n'ai <b>rien</b> compris</i> (before the participle) but <i>Je n'ai vu <b>personne</b></i> (after). After a negative, du/de la/des → <b>de</b>: <i>Il ne reste plus de pain.</i></p>
     <p><b>Comparing:</b> plus / moins / aussi + adjective + que; autant de + noun; bon → <b>meilleur</b> (a thing), bien → <b>mieux</b> (an action). <i>Plus je lis, plus j'apprends.</i></p>`,
   write: "Compare l'endroit où tu es en vacances et ta ville (8 phrases) : plus… que, moins… que, aussi… que, le meilleur, mieux. Ajoute deux négations (jamais, rien, personne…)." },
 { t: "Les pronoms relatifs", st: ["relatifs"], part: -1,
   recap: `<p><b>qui</b> = subject (a verb follows): <i>La femme qui parle.</i> · <b>que</b> = object (a subject follows): <i>Le livre que je lis.</i></p>
     <p><b>où</b> = place or time: <i>La ville où je suis né. Le jour où on s'est rencontrés.</i> · <b>dont</b> = replaces de + …: <i>Le film dont je t'ai parlé. L'outil dont j'ai besoin.</i></p>
     <p><b>ce qui / ce que</b> = "what": <i>Ce qui m'intéresse, c'est l'histoire. Je ne comprends pas ce que tu veux.</i> After a preposition: <i>avec qui</i> (people), <i>sur laquelle</i> (things).</p>`,
   write: "Décris ton hôtel ou ton logement de vacances en 8 phrases. Utilise qui, que, où et dont au moins une fois chacun." },
 { t: "Révision de la semaine", st: ["passe", "pronoms", "negation", "relatifs"], part: -1, review: true, reading: "model",
   recap: `<p>This week: passé composé vs imparfait, plus-que-parfait, le/la/les/lui/leur, y and en, negatives and comparisons, relative pronouns.</p>
     <p class="s">Do the mixed questions without looking back at the recaps, then check the answer key. Any mistake: reread that day's recap, and add the sentence to the app's mistakes when you're back online.</p>`,
   write: "Bilan de la semaine (10 phrases) : raconte ta semaine de vacances. Utilise au moins quatre structures de la semaine (imparfait + passé composé, un pronom, une négation, un relatif…)." },
 { t: "Futur simple et conditionnel", st: ["hypotheses"], part: 0,
   recap: `<p><b>One stem, two tenses.</b> Stem = the infinitive (drop the final -e of -re verbs).</p>
     <p><b>Futur</b> = stem + ai, as, a, ons, ez, ont: <i>je parlerai, tu prendras</i>. <b>Conditionnel</b> = stem + ais, ais, ait, ions, iez, aient: <i>je parlerais</i>.</p>
     <p>Irregular stems: être <b>ser-</b>, avoir <b>aur-</b>, aller <b>ir-</b>, faire <b>fer-</b>, pouvoir <b>pourr-</b>, vouloir <b>voudr-</b>, savoir <b>saur-</b>, venir <b>viendr-</b>, devoir <b>devr-</b>, voir <b>verr-</b>, envoyer <b>enverr-</b>, falloir <b>faudr-</b>, tenir <b>tiendr-</b>.</p>
     <p class="s">Politeness lives in the conditionnel: <i>Je voudrais… Pourriez-vous… ? Tu devrais…</i></p>`,
   write: "Tes projets pour l'année prochaine (5 phrases au futur), puis ce que tu ferais si tu avais plus de temps (4 phrases au conditionnel)." },
 { t: "Les phrases avec si", st: ["hypotheses"], part: 1,
   recap: `<p><b>Real:</b> si + présent → futur: <i>Si j'ai le temps, je viendrai.</i></p>
     <p><b>Imagined:</b> si + imparfait → conditionnel: <i>Si j'avais le temps, je viendrais.</i></p>
     <p><b>Regret:</b> si + plus-que-parfait → conditionnel passé: <i>Si j'avais su, je serais venu.</i></p>
     <p class="s">Never futur or conditionnel right after si ("if"). With quand / dès que + a future event, French uses the futur: <i>Quand j'arriverai, je t'appellerai.</i></p>`,
   write: "Écris trois phrases avec si + présent, trois avec si + imparfait et deux regrets avec si + plus-que-parfait, sur tes vacances." },
 { t: "Le subjonctif", st: ["subjonctif"], part: -1,
   recap: `<p><b>Triggers after que:</b> wanting (vouloir que, souhaiter que), feeling (être content que, avoir peur que), necessity (il faut que, il est important que), doubt (douter que, ne pas penser que), and bien que, pour que, avant que, sans que, à moins que, jusqu'à ce que.</p>
     <p><b>Not triggers (indicatif):</b> penser/croire que (positive), espérer que, il est sûr que, après que, parce que.</p>
     <p><b>Form:</b> ils-form minus -ent + e, es, e, ions, iez, ent (<i>ils prennent → que je prenne</i>). Irregular: sois, aie, aille, fasse, puisse, sache, veuille, faille.</p>
     <p class="s">Same subject? Use the infinitive: <i>Je veux partir</i>, not "je veux que je parte".</p>`,
   write: "Donne des conseils à un ami qui va visiter l'endroit où tu es (8 phrases) : il faut que…, je voudrais que…, bien que…, avant que…" },
 { t: "Verbes + à / de, pays et villes", st: ["prepositions"], part: -1,
   recap: `<p><b>+ à:</b> commencer, continuer, réussir, arriver (manage), apprendre, aider qqn, hésiter, s'habituer, chercher.</p>
     <p><b>+ de:</b> arrêter, essayer, oublier, décider, finir, refuser, accepter, éviter, regretter, se souvenir, avoir besoin/envie/peur · demander/dire/conseiller/permettre à qqn de.</p>
     <p><b>nothing:</b> aimer, préférer, vouloir, pouvoir, devoir, savoir, aller, venir, espérer, compter, il faut.</p>
     <p><b>Places:</b> à Paris · en France / en Italie / en Iran · au Japon / au Canada · aux États-Unis. From: de France, du Japon, des États-Unis.</p>`,
   write: "Raconte ta journée (8 phrases) avec : j'ai commencé à…, j'ai essayé de…, j'ai réussi à…, j'ai oublié de…, et deux pays ou villes (en, au, à)." },
 { t: "Les connecteurs : argumenter", st: ["connecteurs"], part: -1,
   recap: `<p><b>Add:</b> de plus, en outre, par ailleurs · <b>Contrast:</b> cependant, pourtant, en revanche, alors que, tandis que · <b>Concede:</b> bien que (+ subj.), certes … mais</p>
     <p><b>Cause:</b> puisque, étant donné que, grâce à (+), à cause de (−) · <b>Result:</b> par conséquent, c'est pourquoi, si bien que · <b>Goal:</b> afin de + inf., pour que / afin que + subj.</p>
     <p class="s">Opinion: à mon avis, selon moi, il me semble que (+ indicatif), je doute que (+ subjonctif).</p>`,
   write: "Pour ou contre : « Des vacances sans téléphone, c'est mieux. » Un paragraphe de 10 phrases avec au moins quatre connecteurs B2." },
 { t: "Discours rapporté et gérondif", st: ["raconter"], part: -1,
   recap: `<p><b>After il a dit que, each tense steps back:</b> présent → imparfait · passé composé → plus-que-parfait · futur → conditionnel · aller + inf. → allait + inf. · command → <i>de + infinitive</i>.</p>
     <p>Questions: yes/no → <b>si</b>; « qu'est-ce que » → <b>ce que</b>. Time: demain → le lendemain, hier → la veille.</p>
     <p><b>Gérondif</b> = en + -ant (nous-stem): two actions at once or "by doing": <i>Il chante en cuisinant.</i> · <b>Passive:</b> être + participle: <i>La tour a été construite en 1889.</i></p>`,
   write: "Rapporte une conversation que tu as eue en vacances (8 phrases) : il m'a dit que…, elle m'a demandé si…, ils m'ont conseillé de…" },
 { t: "Décrire les gens, et révision finale", st: ["hypotheses", "subjonctif", "prepositions", "connecteurs", "raconter"], part: -1, review: true, adj: true, reading: "text",
   recap: `<p><b>Masculine → feminine:</b> add -e (grand → grande) · already -e: no change (drôle, mince) · -eux → -euse, -oux → -ouse (sérieux, jaloux) · -if → -ive (sportif) · -teur → -trice (protecteur) · irregular: beau/bel → belle, doux → douce, gros → grosse.</p>
     <p class="s">Then the mixed questions from week 2, and a reading text with questions. Well done: two weeks of steady work is a real step toward B1.</p>`,
   write: "Décris deux personnes que tu as rencontrées pendant les vacances (personnalité et physique), puis raconte votre rencontre (10 phrases)." },
];

const MODEL_QS = [
  { q: "What is the writer's opinion about cars in the city centre?", a: "Limit them, but don't ban them completely." },
  { q: "Give two problems the writer mentions in their town.", a: "Traffic jams and polluted air (especially in summer)." },
  { q: "Which tense is « on pouvait jouer dans les rues », and why?", a: "Imparfait: a habit in the past." },
  { q: "Who needs their car, according to the writer?", a: "Elderly people and tradespeople (artisans)." },
  { q: "What compromise does the writer propose?", a: "Pedestrian streets at weekends and car parks at the edge of town." },
];

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const order = (arr, seed) => arr.map((x, i) => [x, hash(seed + i)]).sort((a, b) => a[1] - b[1]).map(x => x[0]);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto("file://" + path.join(ROOT, "index.html"));
  await p.waitForTimeout(600);
  const D = await p.evaluate(() => ({ BANKS, FQ: Object.entries(FREQ).flatMap(([c, ws]) => ws.map(w => ({ fr: w[0], en: w[1] }))), ADJ: ADJ_DRILLS, READ: READINGS[0], MODEL: MODELS[0] }));

  /* pick questions for each day */
  const used = new Set();
  const pick = (day, di) => {
    let pool = day.st.flatMap(k => D.BANKS[k].map((q, i) => ({ ...q, id: k + i })));
    const mc = pool.filter(q => q.type !== "typed" && !/means|which is/i.test(q.q));
    const ty = pool.filter(q => q.type === "typed");
    const split = (arr) => day.part < 0 ? arr : arr.filter((_, i) => i % 2 === day.part);
    let A = order(split(mc).filter(q => !used.has(q.id)), "a" + di).slice(0, day.review ? 10 : 8);
    // rewrite tasks: two-day topics share them by parity; review days revisit earlier ones on purpose
    let B = day.review ? order(ty, "b" + di).slice(0, 5) : order(split(ty).filter(q => !used.has(q.id)), "b" + di).slice(0, 4);
    if (day.adj) A = order(D.ADJ.filter(q => !/means/.test(q.q)), "adj").slice(0, 6).concat(A.slice(0, 6));
    [...A, ...B].forEach(q => used.add(q.id));
    return { A, B };
  };
  const perDay = Math.ceil(D.FQ.length / DAYS.length);
  const plan = DAYS.map((d, i) => ({ ...d, n: i + 1, ...pick(d, i), words: D.FQ.slice(i * perDay, (i + 1) * perDay) }));

  const gap = q => esc(q.q).replace("___", '<span class="gap"></span>');
  const opts = (q, n) => q.o ? `<span class="opts">(${order(q.o, q.q + n).map(o => esc(o === "(nothing)" ? "— nothing —" : o)).join(" / ")})</span>` : "";
  const lines = n => `<div class="lines">${'<i></i>'.repeat(n)}</div>`;

  const dayHtml = d => `<section class="day" id="day${d.n}">
    <header><span class="dn">${d.n}</span><div><small>Jour ${d.n} · about 45 min</small><h2>${esc(d.t)}</h2></div><a class="tokey" href="#key${d.n}">Answers →</a></header>
    <div class="recap"><b class="lbl">Rappel</b>${d.recap}</div>
    <h3>A. Choose and write the right form</h3>
    <ol class="ex">${d.A.map((q, i) => `<li>${gap(q)} ${opts(q, i)}</li>`).join("")}</ol>
    <div class="pg">${d.B.length ? `<h3>B. Rewrite</h3><ol class="ex ex-b">${d.B.map(q => `<li>${esc(q.q.replace(/^Type /, "Write "))}${lines(1)}</li>`).join("")}</ol>` : ""}
    <h3>C. Words of the day: write the meaning</h3>
    <div class="words">${d.words.map(w => `<div><span>${esc(w.fr)}</span><i></i></div>`).join("")}</div>
    ${d.reading ? "</div><div class=\"pg\">" : ""}
    ${d.reading === "model" ? `<h3>D. Reading: a DELF B1 forum post</h3><div class="read">${D.MODEL.text.map(t => `<p>${esc(t)}</p>`).join("")}</div>
      <ol class="ex ex-b">${MODEL_QS.map(q => `<li>${esc(q.q)}${lines(1)}</li>`).join("")}</ol>` : ""}
    ${d.reading === "text" ? `<h3>D. Reading (B2): ${esc(D.READ.title)}</h3><div class="read">${D.READ.text.map(t => `<p>${esc(t)}</p>`).join("")}</div>
      <ol class="ex ex-b">${D.READ.qs.slice(0, 4).map(q => `<li>${esc(q.q)}${lines(1)}</li>`).join("")}</ol>` : ""}
    </div><div class="pg">
    <h3>${d.reading ? "E" : "D"}. Écrire</h3>
    <p class="task">${esc(d.write)}</p>${lines(17)}
    <div class="log">☐ 15 minutes of listening (podcast or RFI <i>français facile</i>) &nbsp; · &nbsp; Time today: ______ min</div>
  </div></section>`;

  const keyHtml = d => `<div class="kday" id="key${d.n}"><h3><a href="#day${d.n}">Jour ${d.n} · ${esc(d.t)}</a></h3>
    <p><b>A.</b> ${d.A.map((q, i) => `${i + 1}. ${esc(q.o[0] === "(nothing)" ? "— (nothing)" : q.o[0])}`).join(" · ")}</p>
    ${d.B.length ? `<p><b>B.</b> ${d.B.map((q, i) => `${i + 1}. ${esc(q.a[0])}`).join(" · ")}</p>` : ""}
    ${d.reading === "model" ? `<p><b>C.</b> ${MODEL_QS.map((q, i) => `${i + 1}. ${esc(q.a)}`).join(" · ")}</p>` : ""}
    ${d.reading === "text" ? `<p><b>C.</b> ${D.READ.qs.slice(0, 4).map((q, i) => `${i + 1}. ${esc(q.o[0])}`).join(" · ")}</p>` : ""}
    <p class="kw"><b>Words.</b> ${d.words.map(w => `<i>${esc(w.fr)}</i> ${esc(w.en)}`).join(" · ")}</p></div>`;

  const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;0,7..72,700;1,7..72,400&display=block" rel="stylesheet">
<style>
@page{size:158mm 210mm;margin:9mm 9mm 10mm}
*{box-sizing:border-box}
body{margin:0;font-family:Literata,Georgia,serif;font-size:10.6pt;line-height:1.38;color:#111}
h1,h2,h3,small,.lbl,.dn,.tokey{font-family:Archivo,Arial,sans-serif}
a{color:inherit}
.cover{height:191mm;display:flex;flex-direction:column;justify-content:center;break-after:page}
.kicker{font-family:Archivo,sans-serif;font-stretch:85%;letter-spacing:.14em;text-transform:uppercase;font-size:9pt;margin:0 0 5mm}
.plate{display:inline-block;align-self:flex-start;background:#111;color:#fff;font-family:Archivo,sans-serif;font-stretch:72%;font-weight:800;text-transform:uppercase;font-size:28pt;line-height:1;padding:4mm 6mm;border-radius:2mm;box-shadow:inset 0 0 0 1.4mm #111,inset 0 0 0 2mm #fff}
.plate small{display:block;font-size:9pt;letter-spacing:.18em;font-weight:500;margin-top:1.5mm}
.cover p{font-size:11pt;margin:6mm 0 0}
.how{margin:5mm 0 0;padding-left:5mm;font-size:10pt}
.how li{margin:1mm 0}
.toc{break-after:page}
.toc h2,.keyh{font-family:Archivo,sans-serif;font-stretch:80%;font-size:18pt;margin:0 0 4mm;text-transform:uppercase}
.toc ol{list-style:none;padding:0;margin:0}
.toc li a{display:flex;gap:3mm;align-items:baseline;padding:1.6mm 0;border-bottom:.3mm solid #bbb;text-decoration:none;font-size:11pt}
.toc li b{font-family:Archivo,sans-serif;min-width:9mm}
.toc .tick{margin-left:auto;font-size:13pt}
.logt{width:100%;border-collapse:collapse;margin-top:5mm;font-size:8.5pt;break-inside:avoid}
.logt td,.logt th{border:.3mm solid #999;padding:1.5mm;text-align:center}
.day{break-before:page}
.pg{break-before:page}
.pg>h3:first-child{margin-top:0}
.day header{display:flex;align-items:center;gap:3mm;border-bottom:.8mm solid #111;padding-bottom:2mm;margin-bottom:3mm}
.dn{display:grid;place-items:center;width:11mm;height:11mm;border-radius:50%;border:1.4mm solid #111;font-weight:800;font-size:12pt;flex:none}
.day header small{font-size:8.5pt;letter-spacing:.08em;text-transform:uppercase}
.day h2{font-stretch:80%;font-size:15pt;margin:0;line-height:1.1}
.tokey{margin-left:auto;font-size:8.5pt;text-decoration:none;border:.3mm solid #111;border-radius:1mm;padding:1mm 2mm;white-space:nowrap}
.recap{border:.4mm solid #111;border-radius:2mm;padding:2.5mm 3.5mm;background:#f2f2f2;break-inside:avoid}
.recap p{margin:0 0 1.6mm}.recap p:last-child{margin:0}
.recap .s{font-size:9.4pt}
.lbl{display:block;font-size:8pt;letter-spacing:.12em;text-transform:uppercase;margin-bottom:1mm}
h3{font-stretch:85%;font-size:11pt;margin:5mm 0 2mm;break-after:avoid}
.ex{margin:0;padding-left:6mm}
.ex li{margin:0 0 3.2mm;break-inside:avoid}
.gap{display:inline-block;min-width:24mm;border-bottom:.35mm solid #111;height:1em;vertical-align:-.15em}
.opts{font-size:9pt;color:#444;white-space:nowrap}
.lines i{display:block;height:8.5mm;border-bottom:.3mm solid #999}
.ex-b li{margin-bottom:2mm}
.read{font-size:9.8pt;border-left:1mm solid #111;padding-left:3mm;margin-bottom:3mm}
.read p{margin:0 0 1.6mm}
.words{display:grid;grid-template-columns:1fr 1fr;column-gap:6mm}
.words div{display:grid;grid-template-columns:auto 1fr;gap:2mm;align-items:end;padding:1.3mm 0;font-size:9.8pt;break-inside:avoid}
.words span{font-weight:700}
.words i{border-bottom:.3mm solid #999;height:5mm}
.task{margin:0 0 1mm;font-style:italic}
.log{margin-top:4mm;font-size:9pt;border-top:.3mm dashed #777;padding-top:2mm}
.key{break-before:page}
.kday{break-inside:avoid;margin-bottom:4mm;font-size:9.2pt}
.kday h3{margin:0 0 1mm;font-size:10pt}.kday h3 a{text-decoration:none}
.kday p{margin:0 0 1mm}.kw{color:#333}
</style></head><body>
<div class="cover">
  <p class="kicker">Ligne B · offline workbook</p>
  <div class="plate">Deux semaines<small>de français · vers le B1</small></div>
  <p>Fourteen days, about 45 minutes each, on the B1 core: past tenses, pronouns, negation, relative clauses, futur and conditionnel, si-clauses, the subjonctif, verbs with à/de, connectors and reported speech.</p>
  <ol class="how">
    <li><b>Read the Rappel</b>, then do the exercises with your pen, without looking back.</li>
    <li><b>Correct yourself</b> with the answer key (tap "Answers →").</li>
    <li><b>Write</b> the daily text, and read it aloud: speaking practice for free.</li>
    <li><b>Listen</b> 15 minutes a day: download RFI <i>Journal en français facile</i> or InnerFrench episodes before you leave.</li>
    <li><b>Log your time</b> each day, and add it to the site's "Mon parcours" when you're back online.</li>
  </ol>
</div>
<div class="toc"><h2>Contents</h2><ol>${plan.map(d => `<li><a href="#day${d.n}"><b>${d.n}</b><span>${esc(d.t)}</span><span class="tick">☐</span></a></li>`).join("")}<li><a href="#key"><b>✓</b><span>Answer key</span></a></li></ol>
  <table class="logt"><tr><th>Day</th>${plan.map(d => `<th>${d.n}</th>`).join("")}</tr><tr><td>min</td>${plan.map(() => "<td></td>").join("")}</tr></table></div>
${plan.map(dayHtml).join("")}
<section class="key" id="key"><h2 class="keyh">Answer key</h2>${plan.map(keyHtml).join("")}</section>
</body></html>`;

  const q = await b.newPage();
  await q.setContent(html, { waitUntil: "networkidle" });
  await q.evaluate(() => document.fonts.ready);
  const out = path.join(ROOT, "docs", "kindle-workbook.pdf");
  await q.pdf({ path: out, width: "158mm", height: "210mm", printBackground: true, displayHeaderFooter: true, headerTemplate: "<div></div>",
    footerTemplate: '<div style="width:100%;font-family:Arial,sans-serif;font-size:7pt;color:#777;padding:0 9mm;display:flex;justify-content:space-between"><span>Deux semaines de français</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
    margin: { top: "9mm", bottom: "10mm", left: "9mm", right: "9mm" } });
  const stats = plan.map(d => `${d.n}:${d.A.length}+${d.B.length}`).join(" ");
  console.log("written", out, "| questions per day (A+B):", stats);
  await b.close();
})();
