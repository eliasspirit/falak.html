/* ===== 2027 sky core: same astronomy engine as the main page ===== */
var S={lang:"ar",sign:"aries"};
var YMIN=2026,YMAX=2027;
var MONTHS={
 ar:["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"],
 en:["January","February","March","April","May","June","July","August","September","October","November","December"],
 de:["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"]};
function esc(s){return String(s).replace(/[&<>]/g,function(m){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[m]})}
function h(a,b,c){var s=a+"|"+b+"|"+c,v=2166136261;for(var i=0;i<s.length;i++){v^=s.charCodeAt(i);v=Math.imul(v,16777619);}v^=v>>>13;v=Math.imul(v,2246822507);v^=v>>>16;return Math.abs(v)}
function pick(arr,i){return arr[Math.abs(i)%arr.length]}
function signIndex(id){return SIGNS.findIndex(function(s){return s.id===id})}
function U(){return {months:MONTHS[S.lang]||MONTHS.ar}}
const SIGNS=[
{id:"aries",sym:"♈\uFE0E",s:[3,21],e:[4,19]},
{id:"taurus",sym:"♉\uFE0E",s:[4,20],e:[5,20]},
{id:"gemini",sym:"♊\uFE0E",s:[5,21],e:[6,20]},
{id:"cancer",sym:"♋\uFE0E",s:[6,21],e:[7,22]},
{id:"leo",sym:"♌\uFE0E",s:[7,23],e:[8,22]},
{id:"virgo",sym:"♍\uFE0E",s:[8,23],e:[9,22]},
{id:"libra",sym:"♎\uFE0E",s:[9,23],e:[10,22]},
{id:"scorpio",sym:"♏\uFE0E",s:[10,23],e:[11,21]},
{id:"sagittarius",sym:"♐\uFE0E",s:[11,22],e:[12,21]},
{id:"capricorn",sym:"♑\uFE0E",s:[12,22],e:[1,19]},
{id:"aquarius",sym:"♒\uFE0E",s:[1,20],e:[2,18]},
{id:"pisces",sym:"♓\uFE0E",s:[2,19],e:[3,20]}
];
/* ===== محرك الفلك الحقيقي: مواقع الأجرام والزوايا وأطوار القمر ===== */
const SKY_EL=["fire","earth","air","water"];
const SKY_LIST=[["mercury","Mercury"],["venus","Venus"],["mars","Mars"],["jupiter","Jupiter"],["saturn","Saturn"],["uranus","Uranus"],["neptune","Neptune"],["pluto","Pluto"]];
const SKY_CACHE=new Map();
function AEOBJ(){return (typeof window!=="undefined")?window.Astronomy:null}
function skyLon(body,dt){const A=AEOBJ();return A.Ecliptic(A.GeoVector(body,dt,true)).elon}
function skyMoonLon(dt){const A=AEOBJ();return A.EclipticGeoMoon(dt).lon}
function skyChart(dt){
  const A=AEOBJ(); if(!A||!dt||isNaN(dt.getTime())) return null;
  const key=dt.getFullYear()+"-"+(dt.getMonth()+1)+"-"+dt.getDate()+"-"+dt.getHours()+"-"+dt.getMinutes();
  const hit=SKY_CACHE.get(key); if(hit!==undefined) return hit;
  const B=A.Body, lon={}, retro={}, next=new Date(dt.getTime()+86400000);
  try{
    lon.sun=skyLon(B.Sun,dt); lon.moon=skyMoonLon(dt);
    let retroN=0;
    for(const [k,name] of SKY_LIST){
      lon[k]=skyLon(B[name],dt);
      const l2=skyLon(B[name],next);
      const dl=((l2-lon[k]+540)%360)-180;
      retro[k]=dl<0; if(dl<0) retroN++;
    }
    const sep=(a,b)=>{const d=Math.abs(a-b)%360;return d>180?360-d:d};
    let harmony=0, aspects=0;
    const all=["sun","moon","mercury","venus","mars","jupiter","saturn","uranus","neptune","pluto"];
    for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
      const d=sep(lon[all[i]],lon[all[j]]);
      if(d<=6){harmony+=1;aspects++;}                        /* اقتران */
      else if(Math.abs(d-60)<=3){harmony+=1;aspects++;}       /* تثليث خفيف */
      else if(Math.abs(d-120)<=4){harmony+=2;aspects++;}      /* تثليث */
      else if(Math.abs(d-90)<=4){harmony-=2;aspects++;}       /* تربيع */
      else if(Math.abs(d-180)<=5){harmony-=1;aspects++;}      /* تقابل */
    }
    const elCount={fire:0,earth:0,air:0,water:0};
    for(const b of all){const e=SKY_EL[Math.floor(((lon[b]%360)+360)%360/30)%4]; elCount[e]++;}
    let domEl=0,best=-1;
    for(let i=0;i<4;i++){const v=elCount[SKY_EL[i]]; if(v>best){best=v;domEl=i;}}
    const moonEl=SKY_EL[Math.floor(((lon.moon%360)+360)%360/30)%4]===undefined?0:["fire","earth","air","water"].indexOf(SKY_EL[Math.floor(((lon.moon%360)+360)%360/30)%4]);
    const sunEl=["fire","earth","air","water"].indexOf(SKY_EL[Math.floor(((lon.sun%360)+360)%360/30)%4]);
    const elong=((lon.moon-lon.sun)%360+360)%360;
    const phaseIdx=Math.floor(elong/45)%8;            /* 8 أطوار حقيقية */
    const waxing=elong<180;
    const hb=Math.max(0,Math.min(12,harmony+6));      /* -6..+6 -> 0..12 */
    const rb=Math.min(4,retroN);
    const key2=((((((phaseIdx*4+moonEl)*4+domEl)*4+sunEl)*13+hb)*5+rb)*2+(waxing?1:0));
    const out={lon,retro,retroN,harmony,aspects,elCount,domEl,moonEl,sunEl,phaseIdx,waxing,key:key2};
    SKY_CACHE.set(key,out); return out;
  }catch(e){ SKY_CACHE.set(key,null); return null; }
}
function skyKeyAt(dt){const c=skyChart(dt);return c?c.key:0}
function skyDayKey(y,m,d){return skyKeyAt(new Date(y,m-1,d,12))}
function sunLonReal(y,m,d){
  const A=AEOBJ(); if(!A) return null;
  try{ return skyLon(A.Body.Sun,new Date(Date.UTC(y,m-1,d,12))); }catch(e){ return null; }
}

/* ===== قراءة السماء لكل فترة: نصوص مبنية على القيم الفلكية المحسوبة ===== */
const SKYY={
ar:{best:"أقوى أشهرك هالسنة: {a}، {b}، و{c} — بهيدول الأشهر بتوصل خطواتك أسرع والعوائق بتقلّ.",
    hard:"وأصعب وقت بتحسّو بـ{a} و{b}، فخفّف الالتزامات وخد وقتك فيهن.",
    months:"شهر بشهر"},
en:{best:"Your strongest months this year: {a}, {b} and {c} — steps land faster there and resistance is lower.",
    hard:"The hardest stretch comes in {a} and {b}, so lighten your commitments and take your time.",
    months:"Month by month"},
de:{best:"Deine stärksten Monate dieses Jahres: {a}, {b} und {c} — dort kommen Schritte schneller an und der Widerstand ist geringer.",
    hard:"Die schwierigste Zeit liegt in {a} und {b}, also reduziere Verpflichtungen und nimm dir Zeit.",
    months:"Monat für Monat"}
};
const SKYGEN={
ar:{
 dopen:["اليوم الأرضية تحتك مش ثابتة: كتير أمور عم تتحرك بغير الاتجاه يلي بدك ياه، فثبّت الأساسيات قبل ما توسّع.",
  "اليوم في شدّ أكتر من يلي بتوقّعو: الخطوات الصغيرة المحسوبة بتوصل، والقفزات بتتعبك.",
  "اليوم الطريق ماشي بنصّو: لا دفع كتير ولا وقفة، بس خطوة واضحة وحدة بتكفي.",
  "اليوم في دعم حقيقي للحركة: يلي بتبلّشو بيمشي، ويلي بتقرّرو بيطلع بأسرع من العادة.",
  "اليوم التوقيت معك: ممتاز لخطوة جسورة أو قرار كان مستنّي."],
 dmoon:["اليوم بدايات بطيئة: الأفكار بتحتاج وقت لتصير واضحة، فخطّط أكتر ما تنفّذ.",
  "اليوم كل شي عم يوضح شوي شوي: ابدأ وكمّل بهدوء، والوضوح بيزيد يوم بعد يوم.",
  "اليوم أول دفع جدّي بيطلع نتايجو: الحركة بلّشت تبيّن.",
  "اليوم الضغط والوضوح بيرتفعوا سوا، فاستعمل طاقتك على ملف واحد.",
  "اليوم كل شي مبين على حقيقته والمشاعر عالية، فخود قرارك بعد ما تهدى.",
  "اليوم وقت الحصاد والمراجعة أكتر من وقت الابتدا.",
  "اليوم التركيز بيروح للتفاصيل، فخفّف الوعود ورتّب يلي عندك.",
  "اليوم وقت تخلّي أمور وتفضى مكان للي جاي."],
 del:["اليوم الحماس والسرعة غالبيْن، بس راقب الأعصاب.",
  "اليوم التركيز على الشغل والمصاري والتفاصيل، بطيء بس مضمون.",
  "اليوم الكلام والتواصل والأفكار غالبين، مفيد للنقاش والاتفاقات.",
  "اليوم الإحساس والحدس عاليين، اسمع يلي بتحسّو قبل ما تحكي."],
 dtip:["وأمورك ماشية للأمام، فالوقت مناسب لتقدّم.",
  "وفي شوية أمور بترجع، فراجع التفاصيل قبل ما تسلّم شي.",
  "وفي أمور كتيرة بترجع أو بتتأجّل، فاشتغل على يلي بين إيديك بدل ما تبلّش جديد."],
 wsum:["هالأسبوع ماشي بتعقيد: كتير أمور بتتعطّل، فقلّل الوعود وركّز على الأهم.",
  "هالأسبوع متوازن: فيه دفع وفيه توقّف، والتخطيط بيربح التسرّع.",
  "هالأسبوع سلس: الأمور بتمشي معك، فاستغل الفرص بسرعة."],
 wday:"أقوى يوم فيه {a}، وأصعب يوم {b} — رتّب مواعيدك على هالأساس.",
 msum:["هالشهر ماشي بتعقيد: كتير أمور بتتعطّل، فقلّل الوعود وركّز على الأهم.",
  "هالشهر متوازن: فيه دفع وفيه توقّف، والتخطيط بيربح التسرّع.",
  "هالشهر سلس: الأمور بتمشي معك، فاستغل الفرص بسرعة."],
 mbest:"أقوى أيام الشهر: {a}، {b}، و{c} — هدول الأيام بتوصل فيهن خطواتك أبعد.",
 mhard:"وأصعب أيامو {a} و{b}، فخودهم بهدوء وقلّل الالتزامات.",
 hours:["أقوى ساعة","ساعة دعم","ساعة متوازنة","ساعة شدّ","أصعب ساعة"],
 hTitle:"ساعات اليوم",
 dTitle:"يوم بيوم",
 wd:["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"],
 dshort:["اليوم مدعوم: الحركة بتمشي معك.","اليوم متوازن: خطوة وحدة واضحة بتكفي.","اليوم فيه شدّ: خطوات صغيرة بتوصل."],
 ph:["والبشريات بطيئة: الأفكار بتحتاج وقت لتصير واضحة.","وكل شي عم يوضح شوي شوي.","وأول دفع جدّي بيطلع نتايجو هلق.","والضغط والوضوح بيرتفعوا سوا.","وكل شي مبين على حقيقته والمشاعر عالية.","ووقت الحصاد والمراجعة أقرب من وقت الابتدا.","والتركيز بيروح للتفاصيل، فخفّف الوعود.","ووقت تخلّي أمور وتفضى مكان."],
 elS:["والحماس والسرعة غالبين اليوم.","والتركيز عالشغل والمصاري غالب اليوم.","والكلام والتواصل غالبين اليوم.","والإحساس والحدس عاليين اليوم."],
 thL:["الفترة بتفتح ملفات جديدة، وأي بداية بتعملها هلق بتلاقي مجال تكبر فيه.",
  "الأمور بتمشي بسلاسة أكتر من العادة، فاستغل هالهدوء لتخلّص يلي متراكم عندك.",
  "الفرص موجودة بس صغيرة، وبتطلب منك مبادرة واضحة مش انتظار.",
  "في عوائق وشدّ، وأي شي بدو يصير بدو صبر ومحاولة تانية مش مرة وحدة.",
  "التوتر بيطلع بالعلاقات أو بالتوازن، فخفّف التوقعات واحكي واضح من أول مرة.",
  "الهدوء غالب وما في أحداث كبيرة، وهاد وقت مناسب للترتيب أكتر من الإطلاق."],
 relS:["وهو من أقوى الأيام بهالفترة، فحط فيه يلي بدك ياه يصير.",
  "وهو يوم وسط بهالفترة، لا تتوقع كتير منّو ولا تقلّل من قيمتو.",
  "وهو من أصعب أيام هالفترة، فخد وقتك وقلّل الالتزامات فيه."],
 adv:["خد خطوة وحدة واضحة وكمّلها لآخرها بدل ما توزّع طاقتك على كذا شي.",
  "رتّب أولوياتك وبلّش بالأهم، والباقي بيلاقي وقتو لحالو.",
  "اسمع حدسك، بس راجع التفاصيل قبل ما تقرّر قرار كبير.",
  "خلي عندك هامش بالوقت، لأن الأمور بتمشي أسرع أو أبطأ من يلي متوقّع.",
  "قسّم شغلك على خطوات صغيرة، وكل خطوة خلّصها قبل ما تبلّش يلي بعدها.",
  "ما تتسرّع بالرد عالرسائل المهمة، خد نفس وارجع اقرا قبل ما تبعت.",
  "حط حدّ واضح للوقت يلي بتعطيه للناس اليوم، وخلّي وقت كمان إلك.",
  "اسأل سؤال مباشر بدل ما تخمّن، الجواب بيوفّر عليك يوم كامل."],
 thL2:["قالب جديد عم يتفتح قدامك، وأي خطوة أولى بتعملها هلق بتكبر بسرعة.",
  "الطريق أسهل من يلي متوقّع، فاستغل النعومة لتنجز يلي بدك ياه بلا مقاومة.",
  "الفرص هالفترة بتنام بالتفاصيل الصغيرة، وبتصحى وقت تعمل خطوة واضحة.",
  "في شدّ عم يبطّئ الأمور، والحل إنك تقسّم الشغل وتشتغل على وحدة وحدة.",
  "الشدّ بيظهر جوا العلاقات أو جوا توازنك الشخصي، فوضّح كلامك من أول جملة.",
  "الهدوء هو السايد الغالب، وما في شي مستعجل، فاستغله للترتيب والمراجعة."],
 elS2:["والاندفاع عالي، فالسرعة بتساعد بس بدها تركيز.",
  "والاهتمام رايح عالشغل والمصاري، فالأرقام بتاخد مساحة اليوم.",
  "والحكي بياخد مكان، فالكلمة الصحيحة اليوم بتعمل فرق.",
  "والحدس أوضح من العادة، فالإحساس الداخلي بيعطي إشارة صح."],
 relS2:["وهو من الأيام القوية بهالفترة، فاستعمله للأشياء يلي بدها دفعة.",
  "وموقعه وسط هالفترة، فيوم عادي بيقدر يتحوّل لشي مفيد إذا استعملته صح.",
  "وهو من الأصعب بهالفترة، فقلّل الالتزامات وخد الأمور بهدوء."],

 retro:"وفي أمور بترجع أو بتتأجّل، فراجع قبل ما تكمّل.",
 lvl:["يوم صعب: خدها خطوة خطوة","يوم فيه شدّ: خد وقتك","يوم متوازن: خطوة وحدة واضحة بتكفي","يوم قوي: الحركة بتمشي معك","يوم قوي كتير: التوقيت ممتاز"],
 els:["حماس وسرعة غالبين","تركيز عالشغل والمصاري","كلام وتواصل غالبين","إحساس وحدس عاليين"],
 th:["مواضيع وبدايات جديدة","تيسير وتقدّم سهل","فرص صغيرة بتحتاج مبادرة منك","عوائق وشدّ بيطلب صبر","توتر بالعلاقات أو بالتوازن","هدوء بلا أحداث كبيرة"]
},
en:{
 dopen:["The ground under you is not steady today: too much is moving against your direction, so hold the basics before you expand.",
  "There is more friction today than you expect: small measured steps land, leaps wear you out.",
  "Today sits half-way: neither a hard push nor a full stop, one clear step is enough.",
  "There is real support for movement today: what you start moves, and what you decide lands sooner than usual.",
  "The timing is with you today: an excellent moment for a bold step or a decision you have been holding."],
 dmoon:["Beginnings are slow today: ideas need time to sharpen, so plan more than you act.",
  "Things are clearing little by little today: begin and build calmly, clarity grows day by day.",
  "The first real push today shows results: movement has started to show.",
  "Pressure and clarity rise together today, so spend your energy on one matter only.",
  "Everything shows as it is today and feelings run high, so decide once you have settled.",
  "Today is harvest and review time rather than starting time.",
  "Focus goes to detail today, so promise less and tidy what you own.",
  "Today is a good time to drop what is finished and make room for what comes."],
 del:["Drive and speed lead today, but watch your temper.",
  "Work, money and detail lead today, slow but solid.",
  "Words, contact and ideas lead today, useful for talks and agreements.",
  "Feeling and instinct run high today, so listen inward before you speak."],
 dtip:["Your matters are moving forward, so the timing favours progress.",
  "A few things come back, so check the details before you hand anything over.",
  "Several matters come back or get delayed, so work on what is already in your hands."],
 wsum:["This week runs complicated: several things stall, so promise less and focus on what matters.",
  "This week is balanced: some push and some pause, and planning beats rushing.",
  "This week flows: things move with you, so take opportunities quickly."],
 wday:"The strongest day is {a} and the hardest is {b}, so arrange your appointments around that.",
 msum:["This month runs complicated: several things stall, so promise less and focus on what matters.",
  "This month is balanced: some push and some pause, and planning beats rushing.",
  "This month flows: things move with you, so take opportunities quickly."],
 mbest:"The strongest days of the month: {a}, {b} and {c} — steps carry further there.",
 mhard:"The hardest days are {a} and {b}, so take them calmly and commit less.",
 hours:["Strongest hour","Supporting hour","Balanced hour","Friction hour","Hardest hour"],
 hTitle:"Hours of the day",
 dTitle:"Day by day",
 wd:["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],
 dshort:["Supported today: movement goes with you.","Balanced today: one clear step is enough.","Friction today: small steps land."],
 ph:["Beginnings are slow: ideas need time to sharpen.","Things are clearing little by little.","The first real push now shows results.","Pressure and clarity rise together.","Everything shows as it is and feelings run high.","Harvest and review matter more than starting.","Focus goes to detail, so promise less.","A good time to drop what is finished."],
 elS:["Drive and speed lead today.","Work and money lead today.","Words and contact lead today.","Feeling and instinct run high today."],
 thL:["This period opens new files, and any start you make now has room to grow.",
  "Things flow more easily than usual, so use the calm to clear what has piled up.",
  "Chances are there but small, and they ask for a clear move from you rather than waiting.",
  "There are obstacles and friction, and anything that happens needs patience and a second try, not one.",
  "Tension shows up in relations or in balance, so lower expectations and speak plainly the first time.",
  "Calm leads and there are no big events, so this is a time for arranging rather than launching."],
 relS:["It is one of the strongest days in this period, so put in it what you want to happen.",
  "It is a middle day in this period, so do not expect too much and do not undervalue it.",
  "It is one of the hardest days in this period, so take your time and promise less."],
 adv:["Take one clear step and carry it to the end instead of spreading your energy over several things.",
  "Order your priorities and start with the most important, the rest will find its time.",
  "Listen to your instinct, but check the details before you make a big decision.",
  "Keep some room in your time, because things move faster or slower than expected.",
  "Break your work into small steps and finish each one before starting the next.",
  "Do not answer important messages in a hurry, breathe and read again before you send.",
  "Set a clear limit on the time you give people today, and keep some time for yourself.",
  "Ask a direct question instead of guessing, the answer saves you a whole day."],
 thL2:["A new frame is opening in front of you, and any first step you take now grows faster than usual.",
  "The road is softer than expected, so use the smooth stretch to finish what you want without resistance.",
  "The chances this period hide in small details, and they wake up when you take one clear step.",
  "Friction is slowing things down, and the way through is to split the work and take it one piece at a time.",
  "The tension shows up inside relationships or inside your own balance, so say your point in the first sentence.",
  "Calm is the dominant note and nothing is urgent, so use it for sorting and review."],
 elS2:["Drive is high, so speed helps but it needs focus.",
  "Attention is on work and money, so numbers take the space today.",
  "Words take the lead, and the right sentence today makes a difference.",
  "Instinct is clearer than usual, so the inner signal is worth trusting."],
 relS2:["It is one of the strong days in this period, so use it for what needs a push.",
  "It sits in the middle of this period, an ordinary day that turns useful if you use it well.",
  "It is one of the hardest days here, so cut the commitments and take things slowly."],

 retro:"Some matters come back or get delayed, so check before you continue.",
 lvl:["A hard day: take it step by step","A day with friction: give yourself time","A balanced day: one clear step is enough","A strong day: movement goes with you","A very strong day: excellent timing"],
 els:["drive and speed lead","work and money lead","words and contact lead","feeling and instinct run high"],
 th:["new matters and beginnings","ease and smooth progress","small chances that need your move","obstacles that ask for patience","tension in relations or balance","calm without big events"]
},
de:{
 dopen:["Der Boden unter dir ist heute nicht fest: zu viel bewegt sich gegen deine Richtung, also sichere die Basis, bevor du erweiterst.",
  "Heute ist mehr Reibung im Spiel als erwartet: kleine gemessene Schritte kommen an, Sprünge ermüden.",
  "Heute ist Halbzeit: weder harter Druck noch Stillstand, ein klarer Schritt genügt.",
  "Heute gibt es echten Rückenwind: was du beginnst, kommt voran, und was du entscheidest, landet schneller als sonst.",
  "Das Timing ist heute mit dir: ein sehr guter Moment für einen mutigen Schritt."],
 dmoon:["Anfänge sind heute langsam: Ideen brauchen Zeit, mehr planen als handeln.",
  "Es klärt sich heute Stück für Stück: beginne ruhig und baue auf, Klarheit wächst täglich.",
  "Der erste echte Anschub zeigt heute Ergebnisse: die Bewegung wird sichtbar.",
  "Druck und Klarheit steigen heute gemeinsam, nutze deine Kraft für eine Sache.",
  "Alles zeigt sich heute, wie es ist, und Gefühle gehen hoch, entscheide erst in Ruhe.",
  "Heute ist eher Ernte und Rückblick als Aufbruch.",
  "Der Fokus geht heute ins Detail, versprich weniger und ordne, was du hast.",
  "Heute ist ein guter Moment, Abgeschlossenes loszulassen und Platz zu machen."],
 del:["Antrieb und Tempo führen heute, aber achte auf die Nerven.",
  "Arbeit, Geld und Details führen heute, langsam aber verlässlich.",
  "Worte, Kontakt und Ideen führen heute, gut für Gespräche und Abmachungen.",
  "Gefühl und Instinkt sind heute stark, höre nach innen, bevor du sprichst."],
 dtip:["Deine Dinge laufen vorwärts, das Timing begünstigt Fortschritt.",
  "Einiges kommt zurück, prüfe die Details, bevor du etwas übergibst.",
  "Mehreres kommt zurück oder verzögert sich, arbeite an dem, was schon in deinen Händen liegt."],
 wsum:["Diese Woche läuft kompliziert: einiges stockt, verspreche weniger und fokussiere das Wichtige.",
  "Diese Woche ist ausgewogen: etwas Anschub und etwas Pause, Planung schlägt Eile.",
  "Diese Woche fließt: die Dinge bewegen sich mit dir, nutze Chancen schnell."],
 wday:"Der stärkste Tag ist {a}, der schwierigste {b}, richte deine Termine danach.",
 msum:["Dieser Monat läuft kompliziert: einiges stockt, verspreche weniger und fokussiere das Wichtige.",
  "Dieser Monat ist ausgewogen: etwas Anschub und etwas Pause, Planung schlägt Eile.",
  "Dieser Monat fließt: die Dinge bewegen sich mit dir, nutze Chancen schnell."],
 mbest:"Die stärksten Tage des Monats: {a}, {b} und {c} — dort tragen Schritte weiter.",
 mhard:"Die schwierigsten Tage sind {a} und {b}, nimm sie ruhig und versprich weniger.",
 hours:["Stärkste Stunde","Tragende Stunde","Ausgeglichene Stunde","Reibungsstunde","Schwierigste Stunde"],
 hTitle:"Stunden des Tages",
 dTitle:"Tag für Tag",
 wd:["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"],
 dshort:["Heute getragen: die Bewegung geht mit dir.","Heute ausgewogen: ein klarer Schritt genügt.","Heute Reibung: kleine Schritte kommen an."],
 ph:["Anfänge sind langsam: Ideen brauchen Zeit.","Es klärt sich Stück für Stück.","Der erste echte Anschub zeigt Ergebnisse.","Druck und Klarheit steigen gemeinsam.","Alles zeigt sich, wie es ist, und Gefühle gehen hoch.","Ernte und Rückblick zählen mehr als Aufbruch.","Der Fokus geht ins Detail, versprich weniger.","Ein guter Moment, Abgeschlossenes loszulassen."],
 elS:["Antrieb und Tempo führen heute.","Arbeit und Geld führen heute.","Worte und Kontakt führen heute.","Gefühl und Instinkt sind heute stark."],
 thL:["Dieser Zeitraum öffnet neue Themen, und jeder Anfang, den du jetzt machst, hat Raum zu wachsen.",
  "Die Dinge laufen leichter als sonst, also nutze die Ruhe, um Aufgestautes zu erledigen.",
  "Chancen sind da, aber klein, und sie verlangen einen klaren Schritt von dir statt Warten.",
  "Es gibt Hindernisse und Reibung, und was geschieht, braucht Geduld und einen zweiten Versuch, nicht einen.",
  "Spannung zeigt sich in Beziehungen oder im Gleichgewicht, also senke die Erwartungen und sprich gleich deutlich.",
  "Ruhe führt und es gibt keine großen Ereignisse, also ist das eine Zeit zum Ordnen statt zum Starten."],
 relS:["Es ist einer der stärksten Tage in diesem Zeitraum, also lege hinein, was geschehen soll.",
  "Es ist ein mittlerer Tag in diesem Zeitraum, also erwarte nicht zu viel und unterschätze ihn nicht.",
  "Es ist einer der härtesten Tage in diesem Zeitraum, also nimm dir Zeit und versprich weniger."],
 adv:["Mach einen klaren Schritt und bring ihn zu Ende, statt deine Kraft auf mehrere Dinge zu verteilen.",
  "Ordne deine Prioritäten und beginne mit dem Wichtigsten, der Rest findet seine Zeit.",
  "Höre auf dein Gefühl, aber prüfe die Details, bevor du eine große Entscheidung triffst.",
  "Lass etwas Luft in deiner Zeit, denn die Dinge laufen schneller oder langsamer als erwartet.",
  "Teile deine Arbeit in kleine Schritte und beende jeden, bevor du den nächsten beginnst.",
  "Beantworte wichtige Nachrichten nicht in Eile, atme und lies noch einmal, bevor du sendest.",
  "Setze eine klare Grenze für die Zeit, die du heute Menschen gibst, und behalte Zeit für dich.",
  "Stell eine direkte Frage statt zu raten, die Antwort spart dir einen ganzen Tag."],
 thL2:["Ein neuer Rahmen öffnet sich vor dir, und jeder erste Schritt, den du jetzt machst, wächst schneller als sonst.",
  "Der Weg ist weicher als erwartet, also nutze die ruhige Strecke, um ohne Widerstand zu erledigen, was du willst.",
  "Die Chancen dieses Zeitraums verstecken sich im Kleinen, und sie wachen auf, wenn du einen klaren Schritt machst.",
  "Reibung bremst die Dinge, und der Weg hindurch ist, die Arbeit zu teilen und Stück für Stück zu gehen.",
  "Die Spannung zeigt sich in Beziehungen oder in deinem eigenen Gleichgewicht, also sag deinen Punkt im ersten Satz.",
  "Ruhe ist der Grundton und nichts drängt, also nutze sie zum Sortieren und Prüfen."],
 elS2:["Der Antrieb ist hoch, Tempo hilft, braucht aber Fokus.",
  "Die Aufmerksamkeit liegt bei Arbeit und Geld, also bekommen Zahlen heute Raum.",
  "Das Wort führt, und der richtige Satz heute macht einen Unterschied.",
  "Der Instinkt ist klarer als sonst, also lohnt es sich, dem inneren Signal zu trauen."],
 relS2:["Es ist einer der starken Tage in diesem Zeitraum, also nutze ihn für das, was einen Schub braucht.",
  "Er liegt in der Mitte dieses Zeitraums, ein gewöhnlicher Tag, der nützlich wird, wenn du ihn gut nutzt.",
  "Es ist einer der schwersten Tage hier, also kürze die Verpflichtungen und geh es ruhig an."],

 retro:"Einiges kommt zurück oder verzögert sich, prüfe, bevor du weitermachst.",
 lvl:["Ein harter Tag: Schritt für Schritt","Ein Tag mit Reibung: nimm dir Zeit","Ein ausgewogener Tag: ein klarer Schritt genügt","Ein starker Tag: die Bewegung geht mit dir","Ein sehr starker Tag: ausgezeichnetes Timing"],
 els:["Antrieb und Tempo führen","Arbeit und Geld führen","Worte und Kontakt führen","Gefühl und Instinkt sind stark"],
 th:["neue Themen und Anfänge","Leichtigkeit und glatter Fortschritt","kleine Chancen, die deinen Schritt brauchen","Hindernisse, die Geduld verlangen","Spannung in Beziehungen oder im Gleichgewicht","Ruhe ohne große Ereignisse"]
}
};
const SKYT={
ar:{label:"لمحة عن هالفترة",signLabel:"لمحة عن برجك",months:"شهر بشهر",
 
 el:["الطاقة عالية والناس عم تتحرك بسرعة، فاستغل الحماس أول ما بيجي.",
     "الحماس عالي والحركة سريعة، فركّز طاقتك على شي واحد بدل ما توزّعها.",
     "الأرضية ثابتة، والأمور العملية بتنجح أكتر من الكلام، فرتّب أولوياتك.",
     "الأمور بتمشي عالواقع، والي بيعطي نتيجة هو العمل الهادئ المنتظم.",
     "الجو عقلي وحوارات كتير، والأفكار بتتفتح بس بتحتاج تنزلها عالأرض.",
     "الكلام كتير والأفكار عم تتطاير، فاختار منها يلي بيستاهل تنفيذ.",
     "الإحساس غالب والحدس عالي، فاسمع يلي بتحسّو قبل ما تسمع الكلام.",
     "الجو حساس والعاطفة قريبة، فانتبه من قرار بتاخدو بموجة إحساس."],
 harm:["الأمور بتمشي بسلاسة أكتر من العادة، ويلي بيوقف بوجهك بيلين إذا ما استعجلت.",
       "الطريق مفتوح أكتر من غير وقت، والخطوات بتوصل أسرع من المتوقع.",
       "في خليط: شي بيمشي بسهولة وشي بيطلب صبر، فخد كل خطوة على حداها.",
       "في شدّ وخفة بنفس الوقت، فما تعمّم على كل شي من تجربة وحدة.",
       "الضغط عالي شوي هالفترة، والقرار المتسرّع بيكلّف، فخد وقتك قبل ما ترد.",
       "في شدّ بالجو، وأي كلمة بوقت غلط بتكبر، فهدّي وتكلّم بعد شوي."],
 grow:["الطاقة عم تكبر، وهاد وقت بدايات ونمو.",
       "الطاقة عم تنقص، وهاد وقت تنقية وتخليص أكتر من بدايات."],
 retro:["وفي أمور راجعة أو معلّقة، فما تجبر شي يقفل بسرعة، راجع قبل ما تكمل."]},
en:{label:"A look at this period",signLabel:"A look at your sign",months:"Month by month",
 
 el:["Energy is high and people are moving fast, so use the momentum the moment it comes.",
     "Drive is high and movement is fast, so aim your energy at one thing instead of spreading it.",
     "The ground is steady, and practical steps work better than talk, so put your priorities in order.",
     "Things move on solid ground, and steady quiet work is what pays off.",
     "The mood is mental and full of talk; ideas open up but need to be brought down to earth.",
     "There is a lot of talk and ideas flying, so pick the ones worth carrying out.",
     "Feeling leads and intuition is strong, so listen to what you sense before what you hear.",
     "The mood is sensitive and feeling is close, so watch a decision made on a wave of emotion."],
 harm:["Things move more smoothly than usual, and what blocks you softens if you do not rush.",
       "The way is more open than usual, and steps land faster than expected.",
       "It is mixed: some things flow and some ask for patience, so take each step on its own.",
       "There is tension and ease at the same time, so do not generalise from one experience.",
       "Pressure is a little high here, and a rushed decision costs, so take your time before you answer.",
       "There is friction in the air, and a word at the wrong time grows, so calm down and speak later."],
 grow:["Energy is building, and this is a time for beginnings and growth.",
       "Energy is winding down, and this is a time for clearing rather than starting."],
 retro:["Some matters are circling back or on hold, so do not force a quick close; review before you continue."]},
de:{label:"Blick auf diesen Zeitraum",signLabel:"Blick auf dein Zeichen",months:"Monat für Monat",
 el:["Die Energie ist hoch und die Menschen bewegen sich schnell, also nutze den Schwung, sobald er kommt.",
     "Der Antrieb ist hoch und die Bewegung schnell, also richte deine Energie auf eine Sache statt sie zu verteilen.",
     "Der Boden ist stabil, und praktische Schritte wirken besser als Worte, also ordne deine Prioritäten.",
     "Die Dinge laufen auf festem Boden, und ruhige, stetige Arbeit zahlt sich aus.",
     "Die Stimmung ist gedanklich und gesprächig; Ideen öffnen sich, müssen aber auf den Boden kommen.",
     "Es wird viel gesprochen und Ideen fliegen, also wähle die, die es wert sind, umgesetzt zu werden.",
     "Das Gefühl führt und die Intuition ist stark, also höre auf das, was du spürst, bevor auf das, was du hörst.",
     "Die Stimmung ist feinfühlig und nah, also achte auf eine Entscheidung aus einer Gefühlswelle."],
 harm:["Die Dinge laufen ruhiger als sonst, und was dich blockiert, wird weich, wenn du nicht drängst.",
       "Der Weg ist offener als sonst, und Schritte kommen schneller an als erwartet.",
       "Es ist gemischt: Manches fließt und Manches braucht Geduld, also gehe jeden Schritt für sich.",
       "Es ist gleichzeitig Spannung und Leichtigkeit, also verallgemeinere nicht aus einer Erfahrung.",
       "Der Druck ist etwas höher, und eine übereilte Entscheidung kostet, also nimm dir Zeit vor der Antwort.",
       "Es liegt Reibung in der Luft, und ein Wort zur falschen Zeit wächst, also beruhige dich und sprich später."],
 grow:["Die Energie wächst, und das ist eine Zeit für Anfänge und Wachstum.",
       "Die Energie nimmt ab, und das ist eher eine Zeit des Aufräumens als des Beginnens."],
 retro:["Manches kommt zurück oder liegt auf Eis, also erzwinge keinen schnellen Abschluss; prüfe, bevor du weitermachst."]}
};
function angleDiff(a,b){let d=Math.abs(((a-b)%360+360)%360);return d>180?360-d:d}
function signHarm(signId,dt){
  const c=skyChart(dt); if(!c) return null;
  const center=signIndex(signId)*30+15; let score=0,band=0;
  const W=[0,0,0,0,0];
  const ANG=[[0,8,2],[60,6,1],[120,8,2],[90,6,-2],[180,8,-1]];
  const add=function(lon){
    if(lon==null||isNaN(lon)) return;
    const d=angleDiff(lon,center);
    for(let k=0;k<ANG.length;k++){
      const orb=ANG[k][1], w=ANG[k][2];
      const off=Math.abs(d-ANG[k][0]);
      if(off<orb){
        const f=(1-off/orb);
        score+=w*f; W[k]+=Math.abs(w)*f;
        if(k===0&&f>0.7) band++;
      }
    }
  };
  add(c.lon.sun); add(c.lon.moon);
  for(let i=0;i<SKY_LIST.length;i++) add(c.lon[SKY_LIST[i][0]]);
  let top=5,best=0;
  for(let i=0;i<5;i++){ if(W[i]>best){best=W[i];top=i;} }
  return {score:score,band:band,top:top,key:c.key,retroN:c.retroN,waxing:c.waxing};
}
function signScoreAt(signId,Y,m){const o=signHarm(signId,new Date(Y,m,15,12));return o?o.score:0}
function rankBuckets(arr){
  const order=arr.map(function(v,i){return i}).sort(function(a,b){return arr[b]-arr[a]||a-b});
  const out=new Array(arr.length); const hi=Math.min(4,arr.length), lo=Math.max(arr.length-4,hi);
  order.forEach(function(k,pos){ out[k]=pos<hi?0:(pos>=lo?2:1); });
  return out;
}
function signYearBuckets(Y){
  const sc=SIGNS.map(function(sg){let t=0;for(let m=0;m<12;m++) t+=signScoreAt(sg.id,Y,m);return t});
  return rankBuckets(sc);
}
function signMonthBuckets(signId,Y){
  const sc=[];for(let m=0;m<12;m++) sc.push(signScoreAt(signId,Y,m));
  return rankBuckets(sc);
}
function skySignText(signId,dt,bucket){
  const c=skyChart(dt), sh=signHarm(signId,dt); if(!c||!sh) return null;
  const t=SKYT[S.lang]||SKYT.ar, b=(bucket==null?(sh.score>=3?0:(sh.score<=-2?2:1)):bucket);
  const v=h("sg"+signId,sh.key,7)%2, v2=h("sg"+signId,sh.key,11)%2;
  return {main:(t.harm[b*2+v]||t.harm[2]),el:(t.el[((c.domEl||0)*2+v2)]||t.el[0]),grow:t.grow[c.waxing?0:1],retro:(c.retroN>=3?t.retro[0]:"")};
}
function skySignReading(signId,dt,bucket){
  const o=skySignText(signId,dt,bucket); if(!o) return "";
  const t=SKYT[S.lang]||SKYT.ar;
  const parts=[o.main]; if(o.retro) parts.push(o.retro);
  return `<div class="meta" style="margin-top:14px">${esc(t.signLabel)}</div><p>${parts.map(esc).join(" ")}</p>`;
}
function skySignBrief(signId,dt,bucket){
  const o=skySignText(signId,dt,bucket); if(!o) return "";
  return o.el+" "+o.main+" "+o.grow;
}
function skyYearData(signId,Y){
  const sc=[];
  for(let m=0;m<12;m++){ const o=signHarm(signId,new Date(Y,m,15,12)); sc.push(o?o.score:0); }
  const order=sc.map(function(v,i){return i}).sort(function(a,b){return sc[b]-sc[a]||a-b});
  return {scores:sc,best:[order[0],order[1],order[2]].sort(function(a,b){return a-b}),worst:[order[10],order[11]].sort(function(a,b){return a-b})};
}
function skyYearHTML(signId,Y){
  const u=U(), d=skyYearData(signId,Y), t=SKYY[S.lang]||SKYY.ar;
  const bm=d.best.map(function(i){return u.months[i]}), wm=d.worst.map(function(i){return u.months[i]});
  const line=t.best.replace("{a}",bm[0]).replace("{b}",bm[1]).replace("{c}",bm[2])+" "+t.hard.replace("{a}",wm[0]).replace("{b}",wm[1]);
  const mb=rankBuckets(d.scores);
  const rows=u.months.map(function(nm,i){
    return `<div class="drow"><div class="dh">${esc(nm)}</div><p>${esc(skyDayFull(signId,new Date(Y,i,15,12),mb[i]))}</p></div>`;
  }).join("");
  return `<p style="margin-top:14px">${esc(line)}</p><h4 style="color:var(--gold);margin:16px 0 2px;font-size:14px">${esc(t.months)}</h4>${rows}`;
}
function skyG(){return SKYGEN[S.lang]||SKYGEN.ar}
function skyBucketScore(sc){return sc>=3?0:(sc<=-2?2:1)}
function skyNum(dt,si,n){
  const c=skyChart(dt); if(!c) return [];
  const bodies=["sun","moon"].concat(SKY_LIST.map(function(b){return b[0]}));
  const off=signIndex(si||S.sign)*13, out=[], used=new Set();
  for(let i=0;i<bodies.length&&out.length<n;i++){
    const lon=c.lon[bodies[i]]; if(lon==null||isNaN(lon)) continue;
    const deg=Math.floor(lon), mn=Math.floor((lon-deg)*60);
    const v=((deg*7+mn+off)%49)+1;
    if(!used.has(v)){used.add(v);out.push(v);}
  }
  return out.sort(function(a,b){return a-b});
}
function skyDayText(signId,dt){
  const c=skyChart(dt), sh=signHarm(signId,dt), t=skyG(); if(!c||!sh) return "";
  const open=t.dopen[sh.score>=6?4:(sh.score>=3?3:(sh.score>=-1?2:(sh.score>=-4?1:0)))];
  const mo=t.dmoon[(c.phaseIdx==null?0:c.phaseIdx)%8]||t.dmoon[0];
  const el=t.del[((c.domEl||0)%4)]||t.del[0];
  const rp=c.retroN>=3?t.dtip[2]:(c.retroN>=1?t.dtip[1]:t.dtip[0]);
  return [open,mo,el,rp].join(" ");
}
function skyDayHours(signId,dt){
  const t=skyG(), y=dt.getFullYear(), m=dt.getMonth(), d=dt.getDate();
  const slots=[[9,30,"08:00","11:00"],[12,30,"11:00","14:00"],[15,30,"14:00","17:00"],[18,30,"17:00","20:00"],[21,30,"20:00","23:00"]];
  const arr=slots.map(function(sl,i){const sh=signHarm(signId,new Date(y,m,d,sl[0],sl[1]));return {i:i,sc:sh?sh.score:0,fn:sl[2],tn:sl[3]}});
  const order=arr.slice().sort(function(a,b){return b.sc-a.sc||a.i-b.i});
  const rank={}; order.forEach(function(o,pos){rank[o.i]=pos});
  const cols=["#E6C892","#D7B77C","#9C9483","#C8794E","#A8613C"];
  const rows=arr.map(function(o){
    const pos=rank[o.i];
    return `<div class="hr"><span class="dot" style="background:${cols[pos]}"></span><span class="lbl">${esc(t.hours[pos])}</span><span class="tm">${o.fn} – ${o.tn}</span></div>`;
  }).join("");
  return `<div class="calbox" style="margin-top:16px"><h4 style="margin:0;font-size:13.5px;color:var(--gold)">${esc(t.hTitle)}</h4><div class="hrlist">${rows}</div></div>`;
}
function skyRelBuckets(arr){
  const n=arr.length, order=arr.map(function(v,i){return i}).sort(function(a,b){return arr[b]-arr[a]||a-b});
  const out=new Array(n), hi=Math.ceil(n/3), lo=n-Math.ceil(n/3);
  order.forEach(function(k,pos){out[k]=pos<hi?0:(pos>=lo?2:1)});
  return out;
}
function skyLevel(sc){return sc>=6?4:(sc>=3?3:(sc>=-1?2:(sc>=-4?1:0)))}
function skyDayFull(signId,dt,bucket){
  const c=skyChart(dt), sh=signHarm(signId,dt), t=skyG(); if(!c||!sh) return "";
  const li=bucket==null?2:(bucket===0?3:(bucket===2?1:2));
  const lv=t.lvl[li]||t.lvl[2];
  const ti=(sh.top==null?5:sh.top);
  const dk=dt.getFullYear()+"-"+(dt.getMonth()+1)+"-"+dt.getDate();
  const dn=dt.getDate();
  const th=((dn%2===1)&&t.thL2&&t.thL2[ti])?t.thL2[ti]:((t.thL&&t.thL[ti])||t.th[ti]||"");
  const ei=((c.domEl||0)%4);
  const el=((dn%3===0)&&t.elS2&&t.elS2[ei])?t.elS2[ei]:((t.elS&&t.elS[ei])||"");
  const rk=bucket==null?1:bucket;
  const rel=((dn%4<2)&&t.relS2&&t.relS2[rk])?t.relS2[rk]:((t.relS&&t.relS[rk])||"");
  const ap=t.adv||[];
  const av=ap.length?(ap[h("ad"+signId,dk+bucket,13)%ap.length]||""):"";
  return [lv,th,el,rel,av].filter(Boolean).map(function(x){return /[.!؟]$/.test(x)?x:x+"."}).join(" ");
}
function skyBriefDay(signId,dt,bucket){
  const c=skyChart(dt), sh=signHarm(signId,dt), t=skyG(); if(!c||!sh) return "";
  const li=bucket==null?2:(bucket===0?3:(bucket===2?1:2));
  const lv=t.lvl[li]||t.lvl[2];
  const th=t.th[(sh.top==null?5:sh.top)]||t.th[5];
  return lv+" · "+th;
}
function skyWeekData(signId,d0){
  const days=[],sc=[];
  for(let i=0;i<7;i++){
    const dt=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+i,12);
    const sh=signHarm(signId,dt); const v=sh?sh.score:0;
    days.push({dt:dt,sc:v,wd:dt.getDay()}); sc.push(v);
  }
  const order=days.map(function(d,i){return i}).sort(function(a,b){return days[b].sc-days[a].sc||a-b});
  return {days:days,avg:sc.reduce(function(a,b){return a+b},0)/7,best:days[order[0]].wd,worst:days[order[6]].wd};
}
function skyWeekHTML(signId,d0){
  const u=U(), t=skyG(), d=skyWeekData(signId,d0), WD=(u.days&&u.days.length?u.days:t.wd);
  const b=d.avg>=4?2:(d.avg>=-1?1:0);
  const line=t.wsum[b]+" "+t.wday.replace("{a}",WD[d.best]).replace("{b}",WD[d.worst]);
  const rb=rankBuckets(d.days.map(function(o){return o.sc}));
  const rows=d.days.map(function(o,i){
    return `<div class="drow"><div class="dh">${esc(WD[o.wd])} ${yrNum(o.dt.getDate())}</div><p>${esc(skyDayFull(signId,new Date(o.dt.getFullYear(),o.dt.getMonth(),o.dt.getDate(),12),rb[i]))}</p></div>`;
  }).join("");
  return `<p style="margin-top:14px">${esc(line)}</p><h4 style="color:var(--gold);margin:16px 0 2px;font-size:14px">${esc(t.dTitle)}</h4>${rows}`;
}
function skyMonthData(signId,Y,M){
  const dm=new Date(Y,M+1,0).getDate(), sc=[];
  for(let i=1;i<=dm;i++){const sh=signHarm(signId,new Date(Y,M,i,12)); sc.push(sh?sh.score:0);}
  const order=sc.map(function(v,i){return i}).sort(function(a,b){return sc[b]-sc[a]||a-b});
  const weeks=[], nw=Math.ceil(dm/7);
  for(let w=0;w<nw;w++){ const a=w*7+1, b=Math.min(dm,(w+1)*7); let tt=0,n=0; for(let i=a;i<=b;i++){tt+=sc[i-1];n++;} weeks.push({a:a,b:b,sc:tt/n}); }
  return {days:sc,best:[order[0]+1,order[1]+1,order[2]+1].sort(function(a,b){return a-b}),
          worst:[order[dm-2]+1,order[dm-1]+1].sort(function(a,b){return a-b}),
          weeks:weeks,avg:sc.reduce(function(a,b){return a+b},0)/dm};
}
function skyMonthHTML(signId,Y,M){
  const u=U(), t=skyG(), d=skyMonthData(signId,Y,M);
  const b=d.avg>=4?2:(d.avg>=-1?1:0);
  const line=t.msum[b]+" "+t.mbest.replace("{a}",yrNum(d.best[0])).replace("{b}",yrNum(d.best[1])).replace("{c}",yrNum(d.best[2]))+" "+t.mhard.replace("{a}",yrNum(d.worst[0])).replace("{b}",yrNum(d.worst[1]));
  const wb=rankBuckets(d.weeks.map(function(w){return w.sc}));
  const rows=d.weeks.map(function(w,i){
    const mid=Math.round((w.a+w.b)/2);
    return `<div class="drow"><div class="dh">${yrNum(w.a)} – ${yrNum(w.b)}</div><p>${esc(skyDayFull(signId,new Date(Y,M,mid,12),wb[i]))}</p></div>`;
  }).join("");
  return `<p style="margin-top:14px">${esc(line)}</p><h4 style="color:var(--gold);margin:16px 0 2px;font-size:14px">${esc(SKYT[S.lang].months)}</h4>${rows}`;
}
function skyYearQuartersHTML(signId,Y){
  const u=U(), t=skyG(), rows=[];
  for(let q=0;q<4;q++){
    const m0=q*3; let tt=0;
    for(let i=0;i<3;i++){const o=signHarm(signId,new Date(Y,m0+i,15,12)); tt+=o?o.score:0;}
    const avg=tt/3;
    rows.push({q:q,avg:avg,lab:u.months[m0]+" – "+u.months[m0+2]});
  }
  const qb=rankBuckets(rows.map(function(r){return r.avg}));
  const html=rows.map(function(r,i){
    return `<div class="drow"><div class="dh">${esc(r.lab)}</div><p>${esc(skyDayFull(signId,new Date(Y,r.q*3+1,15,12),qb[i]))}</p></div>`;
  }).join("");
  return `<h4 style="color:var(--gold);margin:16px 0 2px;font-size:14px">${esc(t.dTitle)}</h4>${html}`;
}
function skyYearLine(signId,Y){
  const t=skyG(), d=skyYearData(signId,Y), u=U();
  const bm=d.best.map(function(i){return u.months[i]}), wm=d.worst.map(function(i){return u.months[i]});
  return t.mbest.replace("{a}",bm[0]).replace("{b}",bm[1]).replace("{c}",bm[2])+" "+t.mhard.replace("{a}",wm[0]).replace("{b}",wm[1]);
}

/* ===== per-area readings: same aspect maths, one body pair per area ===== */
var AREA_B={
 love:["venus","moon"], work:["mars","saturn"], money:["venus","jupiter"],
 health:["sun","mars"], family:["moon","saturn"], friends:["mercury","venus"],
 growth:["jupiter","sun"], study:["mercury","saturn"], travel:["jupiter","moon"],
 peace:["neptune","moon"]};
function areaScore(signId,dt,area){
  var c=skyChart(dt); if(!c) return null;
  var center=signIndex(signId)*30+15;
  var ANG=[[0,8,2],[60,6,1],[120,8,2],[90,6,-2],[180,8,-1]], score=0, seen=0;
  (AREA_B[area]||[]).forEach(function(b){
    var lon=c.lon[b]; if(lon==null||isNaN(lon)) return;
    seen++;
    var d=angleDiff(lon,center);
    for(var k=0;k<ANG.length;k++){
      var orb=ANG[k][1], w=ANG[k][2], off=Math.abs(d-ANG[k][0]);
      if(off<orb) score+=w*(1-off/orb);
    }
  });
  if(!seen) return null;
  const sh=signHarm(signId,dt);
  const base=sh?sh.score:0;
  return base*0.6+score*1.8;
}
