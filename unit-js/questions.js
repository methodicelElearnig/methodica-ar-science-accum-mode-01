'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-science-accum-mode-01 - question configs (יעד 27 מעברים בין מצבי צבירה)
   ONE array for the whole unit; each component builds only its own range (window.PART_CONFIG).
   Copy, keys and feedback come from docs/forensics (deck XML dump + the rendered page, never inferred).
   Popup line breaks = docs/forensics/popup-lines-all.md (PowerPoint render). Deck contradictions are
   built to the self-consistent reading and listed in docs/OPEN-QUESTIONS-comp0N.md.
   ═══════════════════════════════════════════════════════════════════ */

/* the house final title on every non-choice question (producer 04.11, גורף) */
const FB_FINAL_NONCHOICE = 'الإجابة غير صحيحة. الإجابة الصحيحة معروضة.';

/* ═══ component 01 · ללמוד משהו חדש · deck slides 3-20 ═══════════════ */

/* deck 19-20: "2 שאלות קלילות לחימום" (deck 18) - a two-station strip (the deck's 6-station strip is the pasted placeholder) */
const C01W = k => ({ group: 'c01w', index: k, total: 2 });
const AM_STATES = ['صلب', 'سائل', 'غاز'];
const S19_NOTE = `<p class="am-fb-gap">انتبهوا: في التسامي والترسّب تنتقل المادة`;
const S20_FB = `<p>لكل انتقال بين حالات المادة انتقال معاكس له:</p>
  <p><strong>الانصهار والتجمّد:</strong> الصلب يتحوّل إلى سائل في الانصهار، والسائل يعود<br>إلى صلب في التجمّد.</p>
  <p><strong>التبخّر والتكاثف:</strong> السائل يتحوّل إلى غاز في التبخّر، والغاز يعود<br>إلى سائل في التكاثف.</p>
  <p><strong>التسامي والترسّب:</strong> الصلب يتحوّل مباشرة إلى غاز في التسامي، والغاز يعود<br>مباشرة إلى صلب في الترسّب.</p>`;

/* ═══ component 02 helpers · the game ═══ */
/* the model of deck 25-31 (native shapes -> live): the six pills + the diagram. Used by the rounds (pills = the engine's
   options) and by the reminder on the launch screen (n = null). */
const AM_QV = '2026122203';
const AM_TRANS = [   /* id, label, kind, left, top (the model box, 740 x 236) */
  ['deposition', 'ترسّب', 'cold', 315, 6], ['freezing', 'تجمّد', 'cold', 473, 70], ['melting', 'انصهار', 'hot', 473, 126],
  ['condensation', 'تكاثف', 'cold', 157, 70], ['evaporation', 'تبخّر', 'hot', 157, 126], ['sublimation', 'تسامٍ', 'hot', 315, 192],
];
function amModelHTML(n) {   /* n = the round's screen (pills are the engine's options) or null (the reminder on the launch screen) */
  const pill = ([id, label, kind, l, t]) => n == null
    ? `<span class="am-tr am-tr--${kind}" style="left:${l}px;top:${t}px">${label}</span>`
    : `<button type="button" class="scq-opt am-tr am-tr--${kind}" data-id="${id}" role="radio" aria-checked="false" style="left:${l}px;top:${t}px" onclick="quizSelect(${n}, this)">${label}</button>`;
  return `<div class="am-gmodel" ${n == null ? '' : 'role="radiogroup" aria-label="نموذج الانتقالات بين حالات المادة: اختاروا انتقالًا"'} data-no-zoom>
    <svg class="am-model-lines" viewBox="0 0 740 236" aria-hidden="true"><g fill="none" stroke-width="3">
      <path d="M54 70V48a20 20 0 0 1 20-20H666a20 20 0 0 1 20 20V58" stroke="#1F5FBF" stroke-dasharray="7 6" stroke-width="2"/><path d="M677 56h18l-9 14z" fill="#1F5FBF"/>
      <path d="M686 172V194a20 20 0 0 1-20 20H74a20 20 0 0 1-20-20V186" stroke="#E8121B" stroke-dasharray="7 6" stroke-width="2"/><path d="M45 188h18l-9-14z" fill="#E8121B"/>
      <path d="M112 92H300" stroke="#1F5FBF"/><path d="M298 83l18 9-18 9z" fill="#1F5FBF"/>
      <path d="M428 92H616" stroke="#1F5FBF"/><path d="M614 83l18 9-18 9z" fill="#1F5FBF"/>
      <path d="M628 148H440" stroke="#E8121B"/><path d="M442 139l-18 9 18 9z" fill="#E8121B"/>
      <path d="M312 148H124" stroke="#E8121B"/><path d="M126 139l-18 9 18 9z" fill="#E8121B"/></g></svg>
    <div class="am-state" style="left:640px"><span>صلب</span><img loading="lazy" src="../unit-assets/img/state-solid.png?v=${AM_QV}" alt="" style="width:44px;right:-16px;top:-22px"></div>
    <div class="am-state" style="left:324px"><span>سائل</span><img loading="lazy" src="../unit-assets/img/state-liquid.png?v=${AM_QV}" alt="" style="width:26px;right:-4px;top:-18px"></div>
    <div class="am-state" style="left:8px"><span>غاز</span><img loading="lazy" src="../unit-assets/img/state-gas.png?v=${AM_QV}" alt="" style="width:42px;right:-18px;top:-24px"></div>
    ${AM_TRANS.map(pill).join('')}</div>`;
}
const AM_INFO_ICON = '<svg class="term-info-i" aria-hidden="true" width="15" height="15" viewBox="0 0 15 15" fill="none"><rect width="15" height="15" rx="7.5" fill="#019DE5"/><path d="M7.12194 12.3271C6.88994 12.3271 6.69394 12.2931 6.53394 12.2251C6.37794 12.1571 6.26394 12.0631 6.19194 11.9431C6.11994 11.8191 6.09394 11.6731 6.11394 11.5051C6.13394 11.3251 6.16194 11.1051 6.19794 10.8451C6.23794 10.5851 6.27994 10.2931 6.32394 9.9691C6.37194 9.6451 6.42394 9.2951 6.47994 8.9191C6.53594 8.5431 6.58994 8.1511 6.64194 7.7431C6.69794 7.3351 6.75394 6.9191 6.80994 6.4951L6.11394 6.1651L6.19794 5.6911L8.27994 5.3971L8.57394 5.5351L7.78194 10.9951C7.76194 11.1391 7.76994 11.2491 7.80594 11.3251C7.84194 11.3971 7.89994 11.4331 7.97994 11.4331C8.05194 11.4331 8.12994 11.4111 8.21394 11.3671C8.30194 11.3191 8.41394 11.2391 8.54994 11.1271L8.70594 11.4931C8.66194 11.5531 8.57194 11.6491 8.43594 11.7811C8.30394 11.9131 8.12794 12.0371 7.90794 12.1531C7.68794 12.2691 7.42594 12.3271 7.12194 12.3271ZM7.84194 4.5931C7.60594 4.5931 7.40394 4.5051 7.23594 4.3291C7.07194 4.1531 6.99594 3.9471 7.00794 3.7111C7.01994 3.4191 7.11594 3.1731 7.29594 2.9731C7.47994 2.7731 7.72594 2.6731 8.03394 2.6731C8.29794 2.6731 8.50794 2.7591 8.66394 2.9311C8.81994 3.0991 8.89594 3.2931 8.89194 3.5131C8.88794 3.8171 8.79794 4.0731 8.62194 4.2811C8.44594 4.4891 8.18594 4.5931 7.84194 4.5931Z" fill="white"/></svg>';   /* QA 06.12: the ONE approved icon (Figma 1580:17042, 720-templates) */
const amTip = (term, tip) => `<span class="tooltip-word">${term}<span class="term-info" tabindex="0" role="button" aria-label="${tip.replace(/<br>/g, ' ')}">${AM_INFO_ICON}<span class="term-tooltip" role="tooltip">${tip.replace(/<br>/g, ' ')}</span></span></span>`;   /* QA 06.12 (Elad ds 4, גורף): the skill tooltip - hover / focus, never a click */
const AM_ASK = `<p class="am-ph-ask">أيّ انتقال بين حالات المادة يحدث هنا؟ عودوا إلى السؤال وحدّدوه في النموذج.</p>`;
/* deck 23-31: popup copy (bold per run), clip, key, the two feedback bodies with the deck's own breaks (popup-lines-all.md) */
const AM_ROUNDS = [
  { key: 'condensation', file: 'clouds', aria: 'فيديو: غيوم بيضاء تتحرك في سماء زرقاء',
    copy: `<p><strong>تتكوّن الغيوم عندما يتحوّل بخار الماء الذي في الهواء إلى قطرات ماء صغيرة جدًا.</strong></p>${AM_ASK}`,
    ok: `<p>بخار الماء الذي في الهواء يكون في الحالة الغازية.<br>عندما يبرد، يتحوّل إلى قطرات ماء<br>صغيرة جدًا في الحالة السائلة، تتكوّن منها<br>الغيوم. الانتقال من الغاز إلى السائل يُسمّى <strong>التكاثف.</strong></p>`,
    bad: `<p>بخار الماء الذي في الهواء يكون في الحالة الغازية.<br>عندما يبرد، يتحوّل إلى قطرات ماء<br>صغيرة جدًا في الحالة السائلة، تتكوّن منها الغيوم.<br>الانتقال من الغاز إلى السائل يُسمّى <strong>التكاثف.</strong></p>` },
  { key: 'freezing', file: 'lava', aria: 'فيديو: حمم تتدفّق من بركان، منظر من الأعلى',
    copy: `<p><strong>الحمم هي صخر مصهور في الحالة السائلة.<br>عندما تبرد، تتحوّل إلى صخر صلب.</strong></p>${AM_ASK}`,
    ok: `<p>الانتقال من حمم سائلة إلى صخر صلب يصف عملية<br><strong>تجمّد (أو تصلّب)</strong></p>` },
  { key: 'condensation', file: 'beetle', aria: 'فيديو: خنفساء على ورقة، وعلى ظهرها قطرات ماء',
    copy: `<p><strong>يتحوّل بخار الماء إلى قطرات ماء صغيرة جدًا على ظهر الخنفساء.</strong></p><p class="am-ph-ask">أيّ انتقال بين حالات المادة يحدث هنا؟<br>عودوا إلى السؤال وحدّدوه في النموذج.</p>`,
    ok: `<p>بخار الماء الذي في الهواء يكون في الحالة<br>الغازية. عندما يبرد ويتحوّل إلى قطرات ماء<br>سائلة على ظهر الخنفساء، يحدث<br>انتقال من الغاز إلى السائل يُسمّى <strong>التكاثف.</strong></p>` },
  { key: 'sublimation', file: 'coffee', aria: 'فيديو: تحضير قهوة سريعة الذوبان في كوب، منظر من الأعلى',
    copy: `<p><strong>القهوة الحبيبية تُصنع بعملية تجفيف:<br>الماء الذي في حبيبات القهوة يكون في الحالة الصلبة (جليد)،<br>وفي عملية الإنتاج يتحوّل الجليد مباشرة إلى بخار ماء. هكذا تُحفظ رائحة القهوة وطعمها.</strong></p><p class="am-ph-ask">أيّ انتقال بين حالات المادة يحدث في العملية؟ عودوا إلى السؤال وحدّدوه في النموذج.</p>`,
    ok: `<p>خلال عملية التجفيف بالتجميد، يكون الماء الذي في القهوة<br>في البداية في الحالة الصلبة (جليد). الجليد يتحوّل<br>مباشرة إلى بخار ماء في الحالة الغازية، دون أن يمرّ<br>بالحالة السائلة.<br>الانتقال المباشر من الصلب إلى الغاز يُسمّى <strong>التسامي،</strong> وهو انتقال<br>أقل شيوعًا.</p>`,
    bad: `<p>خلال عملية التجفيف بالتجميد، يكون الماء الذي في القهوة<br>في البداية في الحالة الصلبة (جليد). الجليد يتحوّل مباشرة<br>إلى بخار ماء في الحالة الغازية، دون أن يمرّ بالحالة السائلة.<br>الانتقال المباشر من الصلب إلى الغاز يُسمّى <strong>التسامي،</strong> وهو انتقال<br>أقل شيوعًا.</p>` },
  { key: 'deposition', file: 'wing', aria: 'فيديو: رشّ جناح طائرة مغطّى بالصقيع في صباح شتوي',
    copy: `<p><strong>قد يتكوّن الصقيع على أجنحة الطائرات في الليالي الباردة جدًا،<br>عندما يتحوّل بخار الماء الموجود في الهواء مباشرةً إلى بلورات جليد.<br>قد تعيق طبقة الصقيع تدفّق الهواء حول الأجنحة</strong>،<br><strong>ولذلك تُغسل أجنحة الطائرة في الصباح.</strong></p>${AM_ASK}`,
    ok: `<p>بخار الماء الذي في الهواء يكون في الحالة الغازية.<br>يمكن أن يتحوّل في الليالي الباردة مباشرة إلى بلّورات<br>جليد في الحالة الصلبة، دون أن يمرّ بالحالة<br>السائلة. الانتقال المباشر من الغاز إلى الصلب يُسمّى <strong>الترسّب.</strong></p>`,
    bad: `<p>بخار الماء الذي في الهواء يكون في الحالة الغازية. في الليالي<br>الباردة يمكن أن يتحوّل مباشرة إلى بلّورات جليد في الحالة<br>الصلبة، دون أن يمرّ بالحالة السائلة. الانتقال المباشر<br>من الغاز إلى الصلب يُسمّى <strong>الترسّب.</strong></p>` },
  { key: 'evaporation', file: 'laundry', aria: 'فيديو: امرأة تنشر الغسيل على حبل في ساحة مشمسة',
    copy: `<p><strong>عندما تجفّ الملابس المبللة المعلّقة على الحبل بعد فترة من الزمن،<br>ماذا يحدث للماء الذي كان في الملابس؟</strong></p><p class="am-ph-ask">أيّ انتقال بين حالات المادة يحدث هنا؟<br>عودوا إلى السؤال وحدّدوه في النموذج.</p>`,
    ok: `<p>الماء الذي في الملابس المبلّلة يكون في الحالة السائلة.<br>بتأثير الحرارة، يتحوّل تدريجيًا إلى بخار ماء<br>في الحالة الغازية وينتشر في الهواء.<br>الانتقال من السائل إلى الغاز يُسمّى <strong>التبخّر.</strong></p>`,
    bad: `<p>الماء الذي في الملابس المبلّلة يكون في الحالة السائلة.<br>بتأثير الحرارة، يتحوّل تدريجيًا إلى بخار ماء في الحالة<br>الغازية وينتشر في الهواء.<br>الانتقال من السائل إلى الغاز يُسمّى <strong>التبخّر.</strong></p>` },
  { key: 'melting', file: 'glass', aria: 'فيديو: نافخو زجاج يشكّلون زجاجًا مصهورًا ملتهبًا',
    copy: `<p><strong>لصنع الزجاج، يُسخَّن الرمل إلى درجة حرارة عالية جدًا حتى ينصهر.<br>بعد ذلك، يُشكَّل الزجاج المصهور بالشكل المطلوب (كما يمكن أن نرى في الفيديو).</strong></p><p class="am-ph-ask">أيّ انتقال بين حالات المادة يحدث هنا؟<br>عودوا إلى السؤال وحدّدوه في النموذج.</p>`,
    ok: `<p>الرمل يكون في البداية في الحالة الصلبة.<br>عندما يُسخَّن إلى درجة حرارة عالية جدًا،<br>ينصهر ويتحوّل إلى زجاج في صورته السائلة،<br>التي يمكن تشكيلها بأشكال مختلفة.<br>الانتقال من الصلب إلى السائل يُسمّى <strong>الانصهار.</strong></p>`,
    bad: `<p>الرمل يكون في البداية في الحالة الصلبة. عندما يُسخَّن<br>إلى درجة حرارة عالية جدًا،<br>ينصهر ويتحوّل إلى زجاج في صورته السائلة،<br>التي يمكن تشكيلها بأشكال مختلفة.<br>الانتقال من الصلب إلى السائل يُسمّى <strong>الانصهار.</strong></p>` },
];
const S32_FB = `<p>كانت الكتلة في المجموعات الثلاث قبل الانصهار وبعده<br>قريبة من 100 غرام. لذلك، يمكننا أن نستنتج <strong>أن الكتلة <br>حُفظت تقريبًا.</strong></p><p>في المقابل، انخفض الحجم من نحو 80 مل إلى نحو 72 مل،<br>ولذلك يمكننا أن نستنتج <strong>أن الحجم قلّ.</strong></p>`;

/* ═══ component 03 helpers · זמן תרגול 2 (deck 36-43) ═══ */
const C03A = k => ({ group: 'c03a', index: k, total: 3 });   /* deck 36: "3 שאלות" = slides 37, 38, 39 (the notes' own counts contradict one another) */
const C03B = k => ({ group: 'c03b', index: k, total: 2 });   /* deck 40: "עוד 2 תרגילים" = slide 41 and the אביב exercise (42 + 43) */
const amPhoto = (file, w, alt) => `<img loading="lazy" class="pm-photo" style="width:${w}px" src="assets/img/${file}?v=${AM_QV}" alt="${alt}" data-no-zoom>`;
/* deck 37: the six hotspots on the landscape (880 x 392 box). dot = px in the box (the deck's percentages); pop = where the
   popup hangs off its dot; text = the popup copy with the rendered breaks; the drop slot is zone i */
const AM_HS = [
  { x: 353, y: 35,  pop: 'right:545px;top:2px',    text: 'تكوّن غيمة<br>من بخار الماء' },
  { x: 552, y: 102, pop: 'left:385px;bottom:312px', text: 'ثلج يختفي تدريجيًا<br>في يوم بارد وجاف، دون<br>أن ينصهر' },
  { x: 730, y: 107, pop: 'right:8px;top:128px',     text: 'حمم تتحوّل<br>إلى صخر' },
  { x: 85,  y: 220, pop: 'left:108px;top:192px',    text: 'الصقيع المتكوّن من بخار<br>الماء على العشب' },
  { x: 519, y: 208, pop: 'left:542px;top:214px',    text: 'ثلج ينصهر ويتدفّق<br>كجدول نحو البحيرة' },
  { x: 466, y: 302, pop: 'right:436px;top:292px',   text: 'بركة<br>تجفّ' },
];
const AM_HS_HTML = `<div class="am-hs" data-no-zoom>
    <img loading="lazy" class="am-hs-img" src="assets/img/landscape.jpg?v=${AM_QV}" alt="منظر طبيعي: جبال مكسوة بالثلوج، وغيمة، وبركان تتدفق منه الحمم، وبحيرة، وبركة ماء، وعشب مغطى بالصقيع" data-no-zoom>
    ${AM_HS.map((h, i) => `<button type="button" class="am-hs-dot" id="q27-dot-${i}" style="left:${h.x}px;top:${h.y}px" aria-expanded="false" aria-controls="q27-pop-${i}" aria-label="النقطة ${i + 1} في الرسم: اضغطوا لتكتشفوا الظاهرة" onclick="amHsOpen(27, ${i})"><span class="am-hs-core"></span></button>
    <div class="am-hs-pop" id="q27-pop-${i}" style="${h.pop}"><span class="am-hs-text">${h.text}</span>{{${i}}}</div>`).join('')}
  </div>`;
const S37_FB = `<ul class="am-fb-list"><li>نهر جليدي ينصهر في عملية <strong>انصهار.</strong></li><li>بركة تجفّ نتيجة <strong>التبخّر.</strong></li><li>غيمة تتكوّن نتيجة <strong>تكاثف</strong> بخار الماء.</li><li>بحيرة تتجمّد وحمم تتصلّب إلى صخر تمثّلان <strong>التجمّد.</strong></li><li>الصقيع الذي يتكوّن من بخار الماء على العشب يمثّل <strong>الترسّب.</strong></li><li>الثلج الذي يختفي (يتحوّل إلى بخار) دون أن يمرّ بالحالة السائلة يمثّل <strong>التسامي.</strong></li></ul><p>الانتقالات نفسها بين حالات المادة يمكن أن تحدث في مواد<br>مختلفة وفي ظواهر طبيعية متنوّعة!</p>`;
const S38_FB = `<p>عند تغيّر حالة المادة لا تنشأ مادة جديدة، وتُحفظ الكتلة<br>بينما قد يتغيّر الحجم.</p>`;
const S39_FB = `<p>في البداية يوجد بخار ماء في الهواء. عندما يلتقي بزجاج بارد بما يكفي،<br>يتحوّل مباشرة إلى جليد في عملية ترسّب. هكذا يتكوّن الصقيع على<br>زجاج السيارة.</p>`;
const S41_FB = `<p>عند التسخين يحدث الانصهار والتبخّر والتسامي؛ وعند التبريد<br>يحدث التجمّد والتكاثف والترسّب. هكذا تنقسم الانتقالات الستة<br>حسب إضافة الحرارة أو إزالتها.</p>`;
const S42_FB = `<p>الميزان يتيح قياس الكتلة، والمخبار المدرّج<br>يتيح قياس حجم السائل.</p>`;
const S43_FB = `<p>بقيت الكتلة ثابتة في الانتقالين بين حالات المادة، بينما<br>تغيّر الحجم.</p>`;
/* deck 43: the two bar charts, rebuilt live (the raster bakes its numbers at about 11px). LTR svg (standing). Left pair =
   התכה (blue), right pair = אידוי (green); mass 90-100, volume 0-180; values from the picture. */
/* Elad 07.12 ds 33: the axis titles read horizontally, two lines (word / unit), centred on the axis */
/* Nimrod 22.12 (Monday 13842505950): the titles name what was measured (closed system; solid or liquid only), so they take
   3-5 short lines, one per array entry, and the axis starts at 130 */
const AM_CHART = (lines, lo, hi, step, labelEvery, vals, h) => {
  const W = 600, L = 130, R = 590, top = 26, bot = top + h, y = v => bot - (v - lo) / (hi - lo) * h, xs = [188, 303, 418, 533], bw = 62, title = lines.join(' ');
  let g = '';
  for (let v = lo; v <= hi + 1e-9; v += step) g += `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" stroke="#D9D9D9" stroke-width="1"/>` + ((v - lo) % labelEvery === 0 ? `<text x="${L - 8}" y="${y(v) + 6}" text-anchor="end" font-size="18" fill="#303030">${v}</text>` : '');
  const bars = vals.map((v, i) => `<rect x="${xs[i] - bw / 2}" y="${y(v)}" width="${bw}" height="${bot - y(v)}" fill="${i < 2 ? '#019DE5' : '#3DAA5C'}"/><text x="${xs[i]}" y="${y(v) - 7}" text-anchor="middle" font-size="18" font-weight="700" fill="#303030">${v.toFixed(1)}</text>`).join('');
  return `<svg class="am-chart" viewBox="0 0 ${W} ${bot + 10}" width="${W}" height="${bot + 10}" role="img" aria-label="${title}: قبل الانصهار ${vals[0].toFixed(1)}، بعد الانصهار ${vals[1].toFixed(1)}، قبل التبخّر ${vals[2].toFixed(1)}، بعد التبخّر ${vals[3].toFixed(1)}">
    ${g}<line x1="${L}" x2="${L}" y1="${top}" y2="${bot}" stroke="#303030" stroke-width="1.5"/><line x1="${L}" x2="${R}" y1="${bot}" y2="${bot}" stroke="#303030" stroke-width="1.5"/>
    <line x1="360" x2="360" y1="${top - 20}" y2="${bot}" stroke="#6F6F6F" stroke-width="1.5" stroke-dasharray="6 5"/>${bars}
    <text x="44" y="${(top + bot) / 2}" text-anchor="middle" font-size="18" font-weight="700" fill="#303030" direction="rtl">${lines.map((w, i, a) => `<tspan x="44" dy="${i ? 22 : -(a.length - 1) * 11 + 6}">${w}</tspan>`).join('')}</text></svg>`;
};
const AM_GRAPHS = `<div class="am-graphs" data-no-zoom>
    <div class="am-graph-heads"><span class="am-graph-head am-graph-head--melt"><strong>الانصهار</strong> (مكعّب جليد ← ماء سائل)</span><span class="am-graph-head am-graph-head--evap"><strong>التبخّر</strong> (ماء سائل ← بخار ماء)</span></div>
    ${AM_CHART(['كتلة', 'النظام', 'المغلق', '(غرام)'], 90, 100, 2, 2, [98.3, 98.3, 98.3, 98.3], 110)}
    ${AM_CHART(['حجم المادة', 'الصلبة أو', 'السائلة فقط', '(مل)'], 0, 180, 20, 40, [108.5, 99.5, 99.5, 95.0], 150)}
    <div class="am-graph-cats"><strong>قبل الانصهار</strong><strong>بعد الانصهار</strong><strong>قبل التبخّر</strong><strong>بعد التبخّر</strong></div>
  </div>`;
const AM_POOL38 = ['تغيّر فيزيائي', 'تغيّر كيميائي', 'الحجم', 'مادة جديدة', 'الكتلة'];
const AM_POOL42 = ['ميزان رقمي', 'مخبار مدرّج', 'مقياس ضغط', 'ميزان حرارة'];

/* ═══ component 04 helpers · בואו נאתגר את עצמנו (deck 45-50) ═══ */
const C04 = k => ({ group: 'c04', index: k, total: 2 });   /* deck 45: "2 שאלות מתקדמות" = slide 47, and the two-groups exercise (48 + 49 + 50) */
const AM_T = t => `<span class="am-ltr" dir="ltr">${t}</span>`;   /* a temperature: digits first, degree sign on the right, minus on the left */
/* deck 47: a substance card = the text + its "?" (opens the card's transition temperature) */
const amSub = (text, kind, val) => `<span class="am-sub"><span class="am-sub-text">${text}</span><span class="am-info" role="button" tabindex="0" aria-label="درجة حرارة انتقال المادة" aria-expanded="false">?</span><span class="am-info-pop" role="status"><span>درجة حرارة ${kind}:</span><span>نحو ${AM_T(val)}</span></span></span>`;
const AM_SUBS = [
  amSub(`الحديد عند ${AM_T('1,600°C')}`, 'انصهار', '1,540°C'), amSub(`الذهب عند ${AM_T('900°C')}`, 'انصهار', '1,064°C'), amSub(`النيتروجين عند ${AM_T('-200°C')}`, 'غليان', '-196°C'),
  amSub(`الأكسجين عند ${AM_T('-180°C')}`, 'غليان', '-183°C'), amSub(`الماء عند ${AM_T('25°C')}`, 'غليان', '100°C'), amSub(`ثاني أكسيد الكربون (جليد جاف) عند ${AM_T('-80°C')}`, 'تسامٍ', '-78.5°C'),
];
const S47_FB = `<p>تعتمد حالة المادة على درجة حرارتها. عندما تسخن مادة<br>فوق درجة حرارة انصهارها، تتحوّل<br>من صلب إلى سائل. عندما يسخن سائل فوق درجة حرارة<br>غليانه، يتحوّل إلى غاز.</p><p>هناك مواد، مثل الجليد الجاف، يمكن أن تنتقل مباشرة من الصلب<br>إلى الغاز في عملية تُسمّى التسامي، دون أن تمرّ بالحالة السائلة.</p>`;
/* deck 48 / 49: the two groups' tables - ONE rect on both screens (same place across slides). `avg` = the four cells of
   the ממוצע row: input markers on 48 (the engine drops a box into each {{i}}), the bold values on 49. The deck prints
   101.0 for קבוצה ב on slide 49 (digit swap; slide 48's own answer is 100.1) - built as 100.1, OPEN-QUESTIONS-comp04. */
const amGroupTable = (name, rows, avg) => `<table class="car-table am-g-table"><thead><tr><th scope="colgroup" colspan="3" class="am-g-title">${name}</th></tr>
    <tr><th scope="col">المحاولة</th><th scope="col">الكتلة قبل (غرام)</th><th scope="col">الكتلة بعد (غرام)</th></tr></thead>
    <tbody>${rows.map((r, i) => `<tr><th scope="row">${i + 1}</th><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}
    <tr class="am-g-avg"><th scope="row">معدّل</th><td>${avg[0]}</td><td>${avg[1]}</td></tr></tbody></table>`;
const AM_GA = [['100.0', '99.9'], ['100.2', '100.1'], ['99.8', '99.9'], ['100.1', '95.4']];
const AM_GB = [['100.1', '94.9'], ['99.9', '94.8'], ['100.0', '95.1'], ['100.2', '95.0']];
const AM_TABLES_FILLED = `<div class="am-g-tables" data-no-zoom>${amGroupTable('المجموعة أ', AM_GA, ['<strong>100.0</strong>', '<strong>98.8</strong>'])}${amGroupTable('المجموعة ب', AM_GB, ['<strong>100.1</strong>', '<strong>95.0</strong>'])}</div>`;
const AM_TABLES_INPUT = (`<div class="am-g-tables" data-no-zoom>${amGroupTable('المجموعة أ', AM_GA, ['@@', '@@'])}${amGroupTable('المجموعة ب', AM_GB, ['@@', '@@'])}</div>`).split('@@');
const S48_FB = `<p>لحساب المعدّل، نجمع كل القياسات<br>ونقسم على عدد القياسات.</p>`;
const S49_FB = `<p>المجموعة أ أجرت التجربة في نظام مغلق، ولذلك بقيت كتلة<br>المادة تقريبًا دون تغيير.</p><p>في المجموعة ب، قلّت كتلة المادة، على الأرجح لأن جزءًا<br>من المادة خرج من النظام.</p><p>القياس الرابع للمجموعة أ مختلف عن بقية القياسات. لذلك<br>يُستحسن إعادته وفحص ما إذا كان قد حدث خطأ في القياس.</p>`;
const S50_FB = `<p>قبل أن نخرج باستنتاجات من تجربة، من المهم فحص جودة<br>القياسات وإعادة القياسات الشاذّة.</p><p>هكذا يمكن التأكّد من أن النتائج موثوقة ولا تنتج عن خطأ<br>في القياس. فقط بعد ذلك يمكن الخروج باستنتاجات مبنية<br>على نتائج التجربة.</p>`;
const AM_POOL49 = ["المجموعة أ", "المجموعة ب", 'حُفظت', 'قلّت', 'موثوقًا', 'شاذًّا'];

/* ═══ component 05 helpers · שאלת השיא א (deck 52-60) - NO stepper on a peak question (standing) ═══ */
const AM_TRANS6 = ['انصهار', 'تجمّد', 'تبخّر', 'تكاثف', 'تسامٍ', 'ترسّب'];
const AM_ST3 = ['صلب', 'سائل', 'غاز'], AM_TR4 = ['تبخّر', 'تكاثف', 'تسامٍ', 'ترسّب'];
const S55_FB_OK = `<p>لاءمتم بشكل صحيح اسم الانتقال بين حالات المادة لكل مرحلة<br>في عملية التجفيف بالتجميد.</p>`;
const S55_FB_BAD = `<p><strong>التجمّد:</strong> الماء ينتقل من الحالة السائلة إلى الحالة الصلبة.</p><p><strong>التسامي:</strong> الجليد (صلب) يتحوّل مباشرة إلى بخار ماء (غاز).</p><p><strong>الترسّب:</strong> العملية المعاكسة للتسامي. بخار الماء (غاز) يتحوّل<br>مباشرة إلى صلب.</p>`;
const S56_FB = `<p><strong>التجفيف العادي:</strong> الماء في الفراولة يكون في الحالة السائلة. التسخين<br>يجعله يتبخّر، فيتحوّل إلى غاز.</p><p><strong>التجفيف بالتجميد:</strong> بعد التجميد يكون الماء في الحالة<br>الصلبة (جليد). الجليد يتحوّل مباشرة إلى غاز في التسامي، دون أن يمرّ<br>بالحالة السائلة.</p>`;
const S57_FB = `<p><strong>تغيّرت:</strong> حالة الماء (من صلب إلى غاز) وحجمه،<br>لأن الغاز يشغل حجمًا أكبر.</p><p><strong>بقيت دون تغيير:</strong> نوع المادة، لأنها طوال العملية<br>ماء، وكتلة كل الماء في الجهاز المُحكَم الإغلاق، لأنه لم تُضَف أي مادة<br>ولم تخرج.</p><p class="am-fb-gap">الانتقال بين حالات المادة هو تغيّر <strong>فيزيائي</strong>، لأن نوع المادة<br><strong>لا يتغيّر</strong>.</p>`;
const S58_FB = `<p>الفراولة فقدت 170 غرامًا من الماء، أكثر من القهوة (150 غرامًا).</p><p>لكن النظام <strong>مغلق</strong>: الماء الذي خرج من المنتج لم يختفِ،<br>بل جُمِع كجليد.</p><p>لذلك، في الطريقتين الكتلة الكلية <strong>حُفظت</strong>: 200 غرام.</p>`;
const S59_FB = `<p>كي نفحص ما إذا كانت الكتلة تُحفظ،<br>يجب قياس كتلة النظام المغلق كله قبل التجفيف<br>وبعده.</p>`;
/* deck 56: one flow = three blanks joined by two arrows, right -> left, a grey caption under each */
const amFlow = (title, a, b, c) => `<div class="am-flow"><p class="am-flow-title"><strong>${title}</strong></p><div class="am-flow-row">
    <div class="am-flow-cell">{{${a}}}<span class="am-flow-cap">الحالة الابتدائية<br>للماء في المنتج (في الفراولة / في القهوة)</span></div><span class="am-flow-arrow" aria-hidden="true"></span>
    <div class="am-flow-cell">{{${b}}}<span class="am-flow-cap">اسم الانتقال بين حالات المادة</span></div><span class="am-flow-arrow" aria-hidden="true"></span>
    <div class="am-flow-cell">{{${c}}}<span class="am-flow-cap">الحالة النهائية<br>للماء في المنتج (في الفراولة / في القهوة)</span></div></div></div>`;
/* deck 58: the mass table (a:tbl, right -> left: row label / coffee / strawberries), the two cut-outs sit in the header cells */
const AM_DRY_TABLE = `<table class="car-table am-dry-table"><thead><tr><th scope="col"><span class="am-visually-hidden">القياس</span></th>
    <th scope="col"><img loading="lazy" src="assets/img/coffee.png?v=${AM_QV}" alt="" data-no-zoom>خلاصة قهوة مجمّدة</th><th scope="col"><img loading="lazy" src="assets/img/strawberry.png?v=${AM_QV}" alt="" data-no-zoom>فراولة مجمّدة</th></tr></thead>
    <tbody><tr><th scope="row">كتلة المنتج قبل التجفيف</th><td>200 غرام</td><td>200 غرام</td></tr>
    <tr><th scope="row">كتلة المنتج بعد التجفيف</th><td>50 غرامًا</td><td>30 غرامًا</td></tr>
    <tr><th scope="row">كتلة الجليد المجمّع في حجرة التجميع</th><td>150 غرامًا</td><td>170 غرامًا</td></tr>
    <tr><th scope="row">انخفاض كتلة المنتج</th><td>150 غرامًا</td><td>170 غرامًا</td></tr>
    <tr><th scope="row">كتلة المنتج المجفَّف والجليد المجمَّع معًا</th><td>200 غرام</td><td>200 غرام</td></tr></tbody></table>
  <p class="am-dry-note">*المعطيات بُنيت لغرض السؤال وليست معطيات إنتاج لمصنع حقيقي.</p>`;

/* ═══ component 06 helpers · שאלת השיא ב - the frozen bottle (deck 62-69) - no stepper ═══ */
const amMini = (head, rows) => `<table class="car-table am-mini-table"><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const AM_MASS_T = amMini(['القياس', 'الكتلة (غرام)'], [['ماء سائل', '420'], ['جليد', '420']]);
const AM_VOL_T = amMini(['القياس', 'الحجم (مل)'], [['ماء سائل', '200'], ['جليد', '218']]);
const AM_OIL_T = amMini(['<span class="am-visually-hidden">القياس</span>', 'قبل التجمّد', 'بعد التجمّد'], [['الكتلة (غرام)', '100', '100'], ['الحجم (مل)', '110', '102']]);
const S64_FB = `<p>الماء انتقل من الحالة السائلة إلى الصلبة في عملية تجمّد.</p>`;
const S66_FB = t => `<p>القياسات تدعم قانون حفظ الكتلة: كتلة القنينة<br>ومحتواها بقيت 420 غرامًا ${t}.<br>بما أن القنينة مغلقة، حُفظت الكتلة الكلية رغم<br>أن الماء انتقل من الحالة السائلة إلى الحالة الصلبة.</p>`;
const S67_FB = `<p>حُفظت الكتلة وازداد الحجم في الماء الذي فُحص.<br>لا يجوز تعميم تغيّر الحجم على كل المواد.</p>`;
const S68_FB = `<p>بعكس الماء، حجم الزيت يقلّ عندما يتجمّد.<br>معظم المواد تنكمش في الانتقال من السائل إلى الصلب،<br>أمّا الماء فيتمدّد عندما يتجمّد.<br>هذا السلوك الشاذّ يُسمّى <strong>شذوذ الماء.</strong></p>`;

const QUESTIONS = [
  /* ═══ screen 14 · deck slide 19 · Dropdown Question · warm-up 1 of 2 ═══
     Notes: no hint (QA 13.12 adds one, see hintPolicy), two attempts. Four sentences, two blanks each, every blank the same pool (the deck's open drawer:
     מוצק / נוזל / גז). KEY = the green fills on the rendered page, cross-checked with the wrong popup:
     התכה מוצק -> נוזל, ריבוץ גז -> מוצק, התאדות נוזל -> גז, המראה מוצק -> גז. */
  {
    screen: 14, type: 'dropdown', secClass: 'pm-q-fill am-q-trans', step: C01W(1),
    stem: `<p class="mu-ask pm-ask-first"><strong>أكملوا الجمل:</strong></p>`,
    layout: `<div class="dd-sentence pm-fill am-trans">
      <p><strong>الانصهار:</strong> انتقال من {{0}} إلى {{1}}</p>
      <p><strong>الترسّب:</strong> انتقال من {{2}} إلى {{3}}</p>
      <p><strong>التبخّر:</strong> انتقال من {{4}} إلى {{5}}</p>
      <p><strong>التسامي:</strong> انتقال من {{6}} إلى {{7}}</p></div>`,
    blanks: ['صلب', 'سائل', 'غاز', 'صلب', 'سائل', 'غاز', 'صلب', 'غاز'].map(c => ({ pool: AM_STATES, correct: c })),
    maxAttempts: 2, hintPolicy: 'after-wrong',   /* QA 13.12: a hint after a first wrong attempt = the model from the teaching screen */
    hint: { body: `<p><strong>تذكّروا النموذج:</strong></p><div class="am-hint-model">${amModelHTML(null)}</div>` },
    fb: {
      retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!',
      correct: { title: 'صحيح!', body: `<p>تعرّفتم بشكل صحيح على الحالة التي تنتقل منها المادة وإليها<br>في كل واحد من الانتقالات.</p>${S19_NOTE}<br>مباشرةً بين الصلب والغاز.</p>` },
      wrong:   { title: FB_FINAL_NONCHOICE, body: `<p><strong>الانصهار:</strong> من الصلب إلى السائل.<br><strong>الترسّب:</strong> من الغاز إلى الصلب.<br><strong>التبخّر:</strong> من السائل إلى الغاز.<br><strong>التسامي:</strong> من الصلب إلى الغاز.</p>${S19_NOTE} مباشرة بين<br>الصلب والغاز.</p>` },
    },
  },

  /* ═══ screen 15 · deck slide 20 · TextOnlyDragAndDropQuestion · warm-up 2 of 2 ═══
     Notes: "לערבב מסיחים משמאל", the hint appears after a first wrong attempt, solution התכה <-> קיפאון, התאדות <-> התעבות,
     המראה <-> ריבוץ. The three transitions on the right are fixed (קיפאון / התעבות / ריבוץ, the deck's order); the three
     cards wait on the left, mixed, and each is dragged into the box beside its opposite. Card = box = ghost (standing). */
  {
    screen: 15, type: 'dnd', secClass: 'pm-q-wb am-q-pair', wrapClass: 'pm-wb am-pair',
    reusable: false, bankFirst: false, hintAvoidKey: true, step: C01W(2),
    stem: `<p>أمامكم 6 انتقالات بين حالات المادة.</p>
      <p class="mu-ask"><strong>جرّوا إلى كل انتقال بين حالات المادة على اليمين، الانتقال المعاكس له.</strong></p>`,
    layout: `<div class="am-pair-rows">
        <div class="am-pair-row"><span class="am-pair-label">تجمّد</span><span class="am-pair-arrow" aria-hidden="true"></span>{{0}}</div>
        <div class="am-pair-row"><span class="am-pair-label">تكاثف</span><span class="am-pair-arrow" aria-hidden="true"></span>{{1}}</div>
        <div class="am-pair-row"><span class="am-pair-label">ترسّب</span><span class="am-pair-arrow" aria-hidden="true"></span>{{2}}</div>
      </div>`,
    tokens: ['تبخّر', 'تسامٍ', 'انصهار'],
    zones: [{ correct: 2 }, { correct: 0 }, { correct: 1 }],
    maxAttempts: 2, hintPolicy: 'after-wrong',
    hint: { body: `<p>الانتقال المعاكس يعيد المادة<br>إلى حالتها التي بدأت منها.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!',
      correct: { title: 'صحيح!', body: S20_FB },
      wrong:   { title: FB_FINAL_NONCHOICE, body: S20_FB },
    },
  },

  /* ═══ component 02 · זמן תרגול - the game (deck 22-34) ═══════════════
     Screens 17-23 = the seven model rounds (deck 23-25 is ONE round drawn as three states; 26-31 one slide each). An
     engine `single` whose options are the six pills of the model (in the stem, .scq-opt); ONE attempt per round (notes
     of deck 22: "ניסיון מענה 1 בכל סיבוב (באישור מאיה ודקלה)"), no hint. `game.ph` = the phenomenon popup the tablet opens.
     Keys = the green pill + check on each rendered page, cross-checked with both feedback cards (deck 31: the notes say
     המראה, the slide and its feedback say התכה - built as התכה). Round titles run 1-7 (the deck types "סיבוב 2" on 26-31). */
  ...AM_ROUNDS.map((r, i) => ({
    screen: 17 + i, type: 'single', secClass: 'am-game am-round', game: { ph: { file: r.file, aria: r.aria, copy: r.copy } },
    stem: `<div class="am-inst"><p><strong>جولة ${i + 1}:</strong></p>
        <p class="am-inst-watch"><strong>اضغطوا</strong> على الجهاز اللوحي لمشاهدة الظاهرة.</p>
        <p class="am-inst-answer">عن أيّ انتقال بين حالات المادة نتحدّث؟ <strong>اضغطوا على الانتقال الملائم في النموذج:</strong></p></div>
      <div class="am-modelbox">${amModelHTML(17 + i)}</div>`,
    options: [], correct: r.key, maxAttempts: 1, hintPolicy: 'none',
    fb: { correct: { title: 'صحيح!', body: r.ok }, wrong: { title: 'غير صحيح.<br>الإجابة الصحيحة معروضة.', body: r.bad || r.ok } },
  })),

  /* ═══ screen 24 · deck slide 32 · Dropdown Question - the last question of the game ═══
     Notes: two attempts; the "?" opens the closed-system tooltip; the blue words open the results table. KEY = נשמרה /
     קטן, the deck's: only the LIQUID wax is measured after heating, part of it evaporated (Nimrod 22.12, Monday 13842513333). A hint button is drawn and the notes state no policy - built
     as "after the first wrong attempt" (OPEN-QUESTIONS-comp02). Scores like a round (right on either attempt = right). */
  {
    screen: 24, type: 'dropdown', secClass: 'am-game am-last', game: {},
    stem: `<p><strong>هذه هي الجولة الأخيرة وفرصة أخرى لتدفئة نزار!</strong></p>
      <p class="am-last-gap">أجيبوا عن السؤال: 3 مجموعات من الطلاب والطالبات صهرت شمعة في ${amTip('نظام مغلق.', 'النظام المغلق هو نظام لا تستطيع المادة<br>أن تدخل إليه أو تخرج منه.')}<br>كل مجموعة قاست على حدة كتلة الشمع وحجمه قبل الانصهار وبعده. خلال التسخين<br>انصهر الشمع وتبخّر جزء منه. بعد انتهاء التسخين قيس حجم الشمع السائل فقط.</p>
      <p class="am-last-gap mu-ask"><strong>اقرؤوا <button type="button" class="am-link" onclick="amTable(true)">نتائج التجربة في الجدول</button>، وأكملوا الاستنتاجات التي تدعمها المعطيات.</strong></p>`,
    layout: `<div class="dd-sentence pm-fill am-last-fill">
      <p>حسب القياسات الثلاثة، كتلة الجسم {{0}} تقريبًا،</p>
      <p>بينما حجمه {{1}} خلال الانصهار.</p></div>`,
    blanks: [{ pool: ['حُفظت', 'ازدادت', 'قلّت'], correct: 'حُفظت' }, { pool: ['حُفظ', 'ازداد', 'قلّ'], correct: 'قلّ' }],
    maxAttempts: 2, hintPolicy: 'after-wrong',
    hint: { body: `<p>انظروا إلى مجمل القياسات، وليس إلى قياس واحد فقط.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!',
      correct: { title: 'صحيح!', body: S32_FB + `<p>النتائج المتشابهة للمجموعات تعزّز<br>الاستنتاج.</p>` },
      wrong:   { title: FB_FINAL_NONCHOICE, body: S32_FB + `<p>النتائج المتشابهة للمجموعات تعزّز الاستنتاج.</p>` },
    },
  },

  /* ═══ component 03 · זמן תרגול 2 (deck 36-43) ═══════════════

     ═══ screen 27 · deck slide 37 · ImageLabelingDragAndDrop-1-Default · question 1 of 3 ═══
     Six hotspots on the landscape; a click opens the hotspot's popup (the phenomenon + ONE drop slot) and it stays open.
     Bank of six, REUSABLE (notes: "כל אלמנט נגרר מופיע שוב לאחר הגרירה"), the deck's order right -> left. Notes: hint from
     the first attempt (= the model), two attempts, on a final wrong answer the right names are shown. KEY = the names drawn
     in the six slots. The feedback is the deck's own - it names a קרחון and a freezing lake that are not on the picture and
     skips המראה (OPEN-QUESTIONS-comp03). */
  {
    screen: 27, type: 'dnd', secClass: 'pm-q-wb am-q-hs', wrapClass: 'pm-wb am-hs-wrap', reusable: true, bankFirst: false, step: C03A(1),
    stem: `<p class="mu-ask am-hs-ask"><strong>اضغطوا على النقاط في الرسم لتكتشفوا ظواهر طبيعية مختلفة. بعد ذلك،<br>جرّوا إلى كل ظاهرة اسم الانتقال الملائم بين حالات المادة.</strong></p>`,
    layout: AM_HS_HTML,
    tokens: ['تسامٍ', 'تكاثف', 'تجمّد', 'تبخّر', 'ترسّب', 'انصهار'],
    zones: [{ correct: 1 }, { correct: 0 }, { correct: 2 }, { correct: 4 }, { correct: 5 }, { correct: 3 }],
    maxAttempts: 2, hintPolicy: 'always',
    hint: { body: `<p><strong>تذكّروا النموذج الذي درسناه:</strong></p><div class="am-hint-model">${amModelHTML(null)}</div>` },
    fb: {
      retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!',
      correct: { title: 'الإجابة صحيحة.', body: S37_FB },
      wrong:   { title: FB_FINAL_NONCHOICE, body: S37_FB },
    },
  },

  /* ═══ screen 28 · deck slide 38 · DropdownQuestion · question 2 of 3 ═══ Hint from the start. ONE pool of five for all four
     blanks (the deck's open list, top -> bottom). KEY = the notes' פתרון + the green fills: שינוי פיזיקלי, חומר חדש, מסה, נפח. */
  {
    screen: 28, type: 'dropdown', secClass: 'pm-q-fill am-q-fill4', step: C03A(2),
    stem: `<p class="mu-ask pm-ask-first"><strong>أكملوا الكلمات الناقصة:</strong></p>`,
    layout: `<div class="dd-sentence pm-fill">
      <p>تغيّر حالة المادة هو {{0}}.</p>
      <p>خلال تغيّر حالة المادة لا تنشأ {{1}}.</p>
      <p>في النظام المغلق {{2}} تُحفظ، بينما {{3}} قد يتغيّر.</p></div>`,
    blanks: ['تغيّر فيزيائي', 'مادة جديدة', 'الكتلة', 'الحجم'].map(c => ({ pool: AM_POOL38, correct: c })),
    maxAttempts: 2, hintPolicy: 'always',
    hint: { body: `<p>فكّروا: ما الذي يُحفظ وما الذي قد يتغيّر<br>في الانتقال بين حالات المادة؟</p>` },
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'صحيح!', body: S38_FB }, wrong: { title: FB_FINAL_NONCHOICE, body: S38_FB } },
  },

  /* ═══ screen 29 · deck slide 39 · TextOnlyDragAndDropQuestion (order) · question 3 of 3 ═══ Hint from the start. Five cards
     (the deck's row, right -> left), three numbered slots 1 -> 3 right to left. KEY = notes + slots + feedback: אדי מים
     באוויר, ריבוץ, כפור על שמשות המכונית (the slide's slot 3 types a stray "כנף" - not built). */
  {
    screen: 29, type: 'dnd', secClass: 'pm-q-wb am-q-order', wrapClass: 'pm-wb am-order-wrap', reusable: false, bankFirst: true, hintAvoidKey: true, step: C03A(3),
    stem: `<p>قد يتكوّن صقيع على زجاج السيارة في الليالي الباردة غير الماطرة.<br>يتكوّن الصقيع عندما يتحوّل بخار الماء الذي في الهواء مباشرة إلى جليد.</p>
      <p class="mu-ask"><strong>رتّبوا مراحل تكوّن الصقيع حسب ترتيب حدوثها.</strong></p>`,
    layout: `<div class="am-order">
        <div class="am-order-slot"><span class="am-order-num">1</span>{{0}}</div><span class="am-order-arrow" aria-hidden="true"></span>
        <div class="am-order-slot"><span class="am-order-num">2</span>{{1}}</div><span class="am-order-arrow" aria-hidden="true"></span>
        <div class="am-order-slot"><span class="am-order-num">3</span>{{2}}</div></div>`,
    tokens: ['صقيع على زجاج<br>السيارة', 'تجمّد', 'ماء سائل على زجاج<br>السيارة', 'بخار الماء في الهواء', 'ترسّب'],
    zones: [{ correct: 3 }, { correct: 4 }, { correct: 0 }],
    maxAttempts: 2, hintPolicy: 'always',
    hint: { body: `<p>فكّروا: ما كانت حالة الماء قبل تكوّن الصقيع، وما كانت حالته بعد ذلك؟</p>` },
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'صحيح!', body: S39_FB }, wrong: { title: FB_FINAL_NONCHOICE, body: S39_FB } },
  },

  /* ═══ screen 31 · deck slide 41 · TextOnlyDragAndDropQuestion (sort) · exercise 1 of 2 ═══ No hint. Six cards (the deck's
     row, mixed) into two columns, חימום on the right. A column is a GROUP of three slots that takes its three names in
     any order. KEY = notes + feedback. */
  {
    screen: 31, type: 'dnd', secClass: 'pm-q-wb am-q-sub am-q-sub2', wrapClass: 'pm-wb am-sub-wrap', reusable: false, bankFirst: false, step: C03B(1), bucket: 6, minDrops: 6,
    stem: `<p>أمامكم ستة انتقالات بين حالات المادة.</p>
      <p class="mu-ask"><strong>جرّوا كل انتقال بين حالات المادة إلى العمود الملائم، حسب مسبّبه: التسخين أو التبريد.</strong></p>`,
    /* Elad 07.12 (ds 45 note, גורף for the sort tables): the SAME table as ds 36 - blue header bar, ONE drop area per column
       (bucket: six hidden slots), the column scrolls */
    layout: `<div class="am-sub-cols">
        <div class="am-sub-col"><div class="am-sub-head"><strong>تسخين</strong></div><div class="am-sub-zones am-bucket dnd-bucket">{{0}}{{1}}{{2}}{{3}}{{4}}{{5}}</div></div>
        <div class="am-sub-col"><div class="am-sub-head"><strong>تبريد</strong></div><div class="am-sub-zones am-bucket dnd-bucket">{{6}}{{7}}{{8}}{{9}}{{10}}{{11}}</div></div></div>`,
    tokens: ['تجمّد', 'انصهار', 'تكاثف', 'تبخّر', 'تسامٍ', 'ترسّب'],
    zones: [{ correct: 1 }, { correct: 3 }, { correct: 4 }, { empty: true }, { empty: true }, { empty: true }, { correct: 0 }, { correct: 2 }, { correct: 5 }, { empty: true }, { empty: true }, { empty: true }],
    groups: [{ zones: [0, 1, 2, 3, 4, 5], want: [1, 3, 4], loose: true, byIndex: true }, { zones: [6, 7, 8, 9, 10, 11], want: [0, 2, 5], loose: true, byIndex: true }],
    maxAttempts: 2, hintPolicy: 'none',
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'صحيح!', body: S41_FB }, wrong: { title: FB_FINAL_NONCHOICE, body: S41_FB } },
  },

  /* ═══ screen 32 · deck slide 42 · DropdownQuestion - Multiple Blanks + photo · exercise 2, part א ═══ Hint after the first
     wrong attempt. Two rows, one pool of four (the deck's open list). KEY = the green fills + the feedback. */
  {
    screen: 32, type: 'dropdown', secClass: 'pm-q-photo pm-q-photo--wide pm-q-fill2 am-q-rows', step: C03B(2),
    stem: `<p>أريج سخّنت جليدًا في وعاء مغلق. هي تريد أن تفحص ماذا حدث لحجم الجليد وكتلته خلال عملية الانصهار والتبخّر.</p>
      <p class="mu-ask"><strong>أ. لاءموا للكتلة وللحجم أداتي القياس الملائمتين.</strong></p>`,
    content: amPhoto('lab-melting.jpg', 620, 'طالبة ترتدي معطف مختبر ونظارات واقية تتأمّل وعاءً زجاجيًا مغلقًا فيه جليد، موضوعًا فوق موقد'),
    layout: `<div class="dd-sentence pm-fill am-rows">
      <p><span class="am-row-label">كتلة النظام قبل العملية وبعدها</span>{{0}}</p>
      <p><span class="am-row-label">حجم الماء السائل</span>{{1}}</p></div>`,
    blanks: [{ pool: AM_POOL42, correct: 'ميزان رقمي' }, { pool: AM_POOL42, correct: 'مخبار مدرّج' }],
    maxAttempts: 2, hintPolicy: 'after-wrong',
    hint: { body: `<p>بأيّ أداة نقيس الكتلة بالغرامات، وبأيّ<br>أداة نقيس حجم السائل بالملليلترات؟</p>` },
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'صحيح!', body: S42_FB }, wrong: { title: FB_FINAL_NONCHOICE, body: S42_FB } },
  },

  /* ═══ screen 33 · deck slide 43 · SingleChoiceQuestionImage · exercise 2, part ב ═══ Hint after the first wrong attempt.
     Options top -> bottom off the rendered page; KEY = option 3 (green radio + the feedback + the graph data). */
  {
    screen: 33, type: 'single', secClass: 'am-q-graph', step: C03B(2),
    stem: `<p>أريج قاست الكتلة والحجم قبل التبخّر والانصهار وبعدهما.<br>جرت القياسات في نظام مغلق.</p>
      <p class="mu-ask"><strong>ب. أيّ الاستنتاجات التالية يعتمد بالشكل الأفضل على<br>معطيات الرسوم البيانية؟</strong></p>`,
    content: AM_GRAPHS,
    options: [
      { id: 'a', html: 'الكتلة والحجم يُحفظان' },
      { id: 'b', html: 'الكتلة قد تتغيّر والحجم يُحفظ' },
      { id: 'c', html: 'الكتلة تُحفظ والحجم يتغيّر' },
      { id: 'd', html: 'الكتلة تُحفظ في الانصهار فقط' },
    ],
    correct: 'c', maxAttempts: 2, hintPolicy: 'after-wrong',
    hint: { body: `<p>قارنوا بين الرسم البياني للكتلة والرسم البياني للحجم،<br>وافحصوا ماذا حدث في الانصهار وفي التبخّر.</p>` },
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'صحيح!', body: S43_FB }, wrong: { title: 'هذا خطأ، ممتاز أنكم تتدربون ولا تستسلمون.', body: S43_FB } },
  },

  /* ═══ component 04 · בואו נאתגר את עצמנו (deck 45-50) ═══════════════

     ═══ screen 36 · deck slide 47 · TextOnlyDragAndDropQuestion + "?" popups · advanced question 1 of 2 ═══
     Six substances (the deck's 3 x 2 grid) into גז / נוזל / מוצק (right -> left). Every column shows three slots so the
     layout does not give the 1 / 3 / 2 split away (`loose` groups). KEY = the notes, checked against the popup values:
     מוצק = זהב, קרח יבש; נוזל = ברזל, מים, חנקן; גז = חמצן. Hint after the first wrong attempt. Standing forms: 1,540 with its
     comma, the degree sign right of the number, a plain hyphen (the deck types a maqaf). */
  {
    screen: 36, type: 'dnd', secClass: 'pm-q-wb am-q-sub', wrapClass: 'pm-wb am-sub-wrap', reusable: false, bankFirst: false, minDrops: 6, step: C04(1),
    stem: `<p>أمامكم قائمة بمواد عند درجات حرارة مختلفة.</p>
      <p>1. لكل مادة <strong>اضغطوا</strong> على الأيقونة <span class="am-info am-info--demo" aria-hidden="true">?</span> لتقرؤوا درجة حرارة الانصهار / الغليان / التسامي الخاصة بها.</p>
      <p>2. <strong>جرّوا</strong> كل مادة إلى حالة المادة التي توجد فيها في درجة الحرارة الحالية.</p>`,
    layout: `<div class="am-sub-cols">
        <div class="am-sub-col"><div class="am-sub-head"><strong>غاز</strong></div><div class="am-sub-zones am-bucket dnd-bucket">{{0}}{{1}}{{2}}{{3}}{{4}}{{5}}</div></div>
        <div class="am-sub-col"><div class="am-sub-head"><strong>سائل</strong></div><div class="am-sub-zones am-bucket dnd-bucket">{{6}}{{7}}{{8}}{{9}}{{10}}{{11}}</div></div>
        <div class="am-sub-col"><div class="am-sub-head"><strong>صلب</strong></div><div class="am-sub-zones am-bucket dnd-bucket">{{12}}{{13}}{{14}}{{15}}{{16}}{{17}}</div></div></div>`,
    bucket: 6,   /* Elad 07.12: ONE drop area per state (3, not 9): six hidden slots per column, cards stack from the top, the column scrolls */
    tokens: AM_SUBS,
    zones: [{ correct: 3 }, { empty: true }, { empty: true }, { empty: true }, { empty: true }, { empty: true }, { correct: 0 }, { correct: 4 }, { correct: 2 }, { empty: true }, { empty: true }, { empty: true }, { correct: 1 }, { correct: 5 }, { empty: true }, { empty: true }, { empty: true }, { empty: true }],
    groups: [{ zones: [0, 1, 2, 3, 4, 5], want: [3], loose: true, byIndex: true }, { zones: [6, 7, 8, 9, 10, 11], want: [0, 4, 2], loose: true, byIndex: true }, { zones: [12, 13, 14, 15, 16, 17], want: [1, 5], loose: true, byIndex: true }],
    maxAttempts: 2, hintPolicy: 'after-wrong',
    hint: { body: `<p>انتبهوا إلى درجات حرارة الانتقال لكل مادة<br>وقارنوها بدرجة الحرارة المعطاة.<br>فكّروا: هل انتقلت المادة إلى حالة أخرى،<br>أم أنها ما زالت في حالتها السابقة؟</p>` },
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'صحيح!', body: S47_FB }, wrong: { title: FB_FINAL_NONCHOICE, body: S47_FB } },
  },

  /* ═══ screen 37 · deck slide 48 · ValueInputQuestion · advanced question 2, part א ═══ No hint. Four boxes in the ממוצע
     row of the two tables; notes: accept ±0.1. KEY = the green values, re-computed: 100.0, 98.8, 100.1, 95.0. */
  {
    screen: 37, type: 'value-input', secClass: 'am-q-tables', step: C04(2), inputMode: 'decimal', tolerance: 0.1,
    stem: `<p>فحصت مجموعتان ما إذا كانت الكتلة الكلية لوعاء فيه ماء تُحفظ خلال تبخّر الماء.<br>كل مجموعة وزنت الوعاء مع الماء قبل التسخين وبعده، وكرّرت التجربة أربع مرات.</p>
      <p class="mu-ask"><strong>أ. احسبوا معدّل الكتلة قبل التجربة وبعدها لكل مجموعة واكتبوه في الأماكن الملائمة في الجدول.</strong></p>`,
    sentence: AM_TABLES_INPUT,
    inputLabels: ['المجموعة أ: معدّل الكتلة قبل، بالغرامات', 'المجموعة أ: معدّل الكتلة بعد، بالغرامات', 'المجموعة ب: معدّل الكتلة قبل، بالغرامات', 'المجموعة ب: معدّل الكتلة بعد، بالغرامات'],
    correctInputs: ['100.0', '98.8', '100.1', '95.0'],
    maxAttempts: 2, hintPolicy: 'none',
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'صحيح!', body: S48_FB }, wrong: { title: FB_FINAL_NONCHOICE, body: S48_FB } },
  },

  /* ═══ screen 38 · deck slide 49 · DropdownQuestion · part ב ═══ Hint after the first wrong attempt. Three blanks, ONE pool of
     six for all of them (the deck's single open list). KEY = the notes' פתרון: קבוצה א' / נשמרה / חריגה. The filled tables
     sit under the sentences on the SAME rect as on screen 37. */
  {
    screen: 38, type: 'dropdown', secClass: 'pm-q-fill am-q-tables', step: C04(2),
    stem: `<p class="mu-ask pm-ask-first"><strong>ب. أيّ مجموعة أجرت، على ما يبدو، التجربة في نظام مغلق؟<br>أكملوا الناقص:</strong></p>`,
    layout: `<div class="dd-sentence pm-fill am-fill49">
      <p>على ما يبدو {{0}} أجرت التجربة في نظام مغلق، لأن الكتلة في معظم القياسات {{1}}.</p>
      <p>القياس الرابع كان على ما يبدو قياسًا {{2}}.</p></div>${AM_TABLES_FILLED}`,
    blanks: ["المجموعة أ", 'حُفظت', 'شاذًّا'].map(c => ({ pool: AM_POOL49, correct: c })),
    maxAttempts: 2, hintPolicy: 'after-wrong',
    hint: { body: `<p>في النظام المغلق الكتلة تُحفظ. قارنوا بين قياسات المجموعتين.</p>` },
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'صحيح!', body: S49_FB }, wrong: { title: FB_FINAL_NONCHOICE, body: S49_FB } },
  },

  /* ═══ screen 39 · deck slide 50 · SingleChoiceQuestion + photo · part ג ═══ Notes: no hint (a button is drawn - the notes win).
     Options top -> bottom off the rendered page; KEY = option 4 (green radio + the feedback). */
  {
    screen: 39, type: 'single', secClass: 'pm-q-photo pm-q-photo--wide', step: C04(2),
    stem: `<p>بعد أن عرضت المجموعة أ والمجموعة ب نتائجهما، طرح طلاب في الصف ادّعاءات مختلفة.</p>
      <p class="mu-ask"><strong>ج. اختاروا الادّعاء العلمي الأفضل.</strong></p>`,
    content: amPhoto('class-claims.jpg', 441, 'طالبان بمعطفي مختبر يعرضان أوراق نتائج بجانب لوح أبيض، ومقابلهما يجلس طلاب الصف. على الطاولة ميزان رقمي'),
    options: [
      { id: 'a', html: 'من الصعب الاعتماد على نتائج تجربة أُجريت في مختبر مدرسي' },
      { id: 'b', html: "بما أن المجموعة أ أجرت قياسات أكثر، فاستنتاجاتها بالضرورة أصحّ" },
      { id: 'c', html: 'تكفي معدّلات القياسات لتحديد ما إذا كانت النتائج صحيحة' },
      { id: 'd', html: 'قبل الاستنتاج يُستحسن فحص جودة القياسات وإعادة القياسات الشاذّة' },
    ],
    correct: 'd', maxAttempts: 2, hintPolicy: 'none',
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'صحيح!', body: S50_FB }, wrong: { title: 'هذا خطأ، من الجميل أنكم حاولتم مواجهة التحدّي.', body: S50_FB } },
  },

  /* ═══ component 05 · שאלת השיא א - the freeze-drying plant (deck 52-60) · no stepper ═══════════════

     ═══ screen 43 · deck slide 55 · סעיף א ═══ The notes name TextOnlyDragAndDropQuestion; the slide draws THREE DROPDOWNS in a
     table (the shapes are named "dropdown N (correct)") - built as drawn (OPEN-QUESTIONS-comp05). Pool of six, the deck's
     open list. KEY = the green values + the wrong feedback: קיפאון / המראה / ריבוץ. No hint. */
  {
    screen: 43, type: 'dropdown', secClass: 'pm-q-fill am-q-ddtable',
    stem: `<p>أيّ انتقالات بين حالات المادة يمرّ بها الماء في المراحل المختلفة لعملية التجفيف بالتجميد؟</p>
      <p class="mu-ask"><strong>أ. اختاروا الانتقال بين حالات المادة الملائم لكل مرحلة:</strong></p>`,
    layout: `<table class="car-table am-dd-table"><thead><tr><th scope="col">مرحلة في العملية</th><th scope="col">الانتقال بين حالات المادة</th></tr></thead>
      <tbody><tr><th scope="row">انتقال الماء الذي في المنتج الطازج (قهوة / فراولة) من الحالة السائلة إلى الحالة الصلبة</th><td>{{0}}</td></tr>
      <tr><th scope="row">بعد أن تجمّد المنتج، يتحوّل الجليد مباشرة إلى بخار ماء</th><td>{{1}}</td></tr>
      <tr><th scope="row">العملية المعاكسة لتلك الموصوفة في السطر السابق</th><td>{{2}}</td></tr></tbody></table>`,
    blanks: ['تجمّد', 'تسامٍ', 'ترسّب'].map(c => ({ pool: AM_TRANS6, correct: c })),
    maxAttempts: 2, hintPolicy: 'after-wrong',   /* QA 13.12 (producer): a hint = the transitions model from the teaching part, like ds 14 / ds 27 */
    hint: { body: `<p><strong>تذكّروا نموذج الانتقالات بين حالات المادة:</strong></p><div class="am-hint-model">${amModelHTML(null)}</div>` },
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'صحيح!', body: S55_FB_OK }, wrong: { title: FB_FINAL_NONCHOICE, body: S55_FB_BAD } },
  },

  /* screen 44 (deck slide 56, the two flow diagrams, old סעיף ב) was REMOVED on 13.12.26 at the producer's request (Dikla).
     The number stays retired - the engine steps over it (43 <-> 45) - and the sections after it were re-lettered ב / ג / ד. */

  /* ═══ screen 45 · deck slide 57 · TextOnlyDragAndDropQuestion · סעיף ג ═══ Four cards (the deck's row) into two groups, השתנה on
     the right; two slots each, any order inside a group. KEY = the solved slide + the feedback. No hint. */
  {
    screen: 45, type: 'dnd', secClass: 'pm-q-wb am-q-sub am-q-sub2', wrapClass: 'pm-wb am-sub-wrap', reusable: false, bankFirst: false, bucket: 4, minDrops: 4,
    stem: `<p>خلال التجفيف بالتجميد ينتقل الماء من الحالة الصلبة إلى الحالة الغازية، وفي حجرة التجميع يتحوّل مرة أخرى إلى صلب.</p>
      <p class="mu-ask"><strong>ب. صنّفوا الجمل: ما الذي تغيّر وما الذي بقي دون تغيير خلال انتقال الماء من الصلب إلى الغاز؟</strong></p>`,
    layout: `<div class="am-sub-cols">
        <div class="am-sub-col"><div class="am-sub-head"><strong>تغيّر</strong></div><div class="am-sub-zones am-bucket dnd-bucket">{{0}}{{1}}{{2}}{{3}}</div></div>
        <div class="am-sub-col"><div class="am-sub-head"><strong>بقي دون تغيير</strong></div><div class="am-sub-zones am-bucket dnd-bucket">{{4}}{{5}}{{6}}{{7}}</div></div></div>`,
    tokens: ['حالة الماء', 'نوع المادة', 'حجم الماء الذي انتقل من الصلب إلى الغاز', 'كتلة كل الماء في الجهاز المُحكَم الإغلاق'],
    zones: [{ correct: 0 }, { correct: 2 }, { empty: true }, { empty: true }, { correct: 1 }, { correct: 3 }, { empty: true }, { empty: true }],
    groups: [{ zones: [0, 1, 2, 3], want: [0, 2], loose: true, byIndex: true }, { zones: [4, 5, 6, 7], want: [1, 3], loose: true, byIndex: true }],
    maxAttempts: 1 /* QA 13.12 (Maya): one attempt only */, hintPolicy: 'none',
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'الإجابة صحيحة:', body: S57_FB }, wrong: { title: FB_FINAL_NONCHOICE, body: S57_FB } },
  },

  /* ═══ screen 46 · deck slide 58 · TextOnlyDragAndDropQuestion (cloze) · סעיף ד ═══ The mass table, then one sentence with two
     gaps and a bank of four words. KEY = the green words + the feedback: יותר / נשמרה. Hint after the first wrong attempt. */
  {
    screen: 46, type: 'dnd', secClass: 'pm-q-wb am-q-cloze', wrapClass: 'pm-wb am-cloze-wrap', reusable: false, bankFirst: false, hintAvoidKey: true,
    stem: `<p class="mu-ask pm-ask-first"><strong>علا قاست كتلة المنتجات قبل أن تمرّ بعملية التجفيف وبعدها:</strong></p>${AM_DRY_TABLE}
      <p class="mu-ask am-cloze-ask"><strong>ج. أكملوا الاستنتاج بناءً على المعطيات في الجدول:</strong></p>`,
    layout: `<div class="dnd-sentence am-cloze"><p>الفراولة فقدت ماءً {{0}} من القهوة، وكتلة النظام كله (المنتج المجفَّف والجليد المجمَّع معًا) <span class="pm-wb-glue">{{1}}.</span></p></div>`,
    tokens: ['أكثر', 'أقل', 'حُفظت', 'تغيّرت'],
    zones: [{ correct: 0 }, { correct: 2 }],
    maxAttempts: 2, hintPolicy: 'after-wrong',
    hint: { body: `<p><strong>نظام مغلق:</strong> لا تدخل إليه أي مادة ولا تخرج منه.</p><p>كي تفحصوا ما إذا كانت الكتلة قد حُفظت، اجمعوا في كل عمود كتلة المنتج بعد التجفيف وكتلة الجليد المجمَّع، وقارنوا بالكتلة قبل التجفيف.</p>` },
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'صحيح!', body: S58_FB }, wrong: { title: FB_FINAL_NONCHOICE, body: S58_FB } },
  },

  /* ═══ screen 47 · deck slide 59 · SingleChoiceQuestionImage (no image on the slide) · סעיף ה ═══ Options top -> bottom off the
     rendered page; KEY = option 2 (green radio + the feedback). Hint after the first wrong attempt. The pasted stepper strip
     on this slide is the placeholder - a peak question has none. */
  {
    screen: 47, type: 'single', secClass: 'am-q-plain',
    stem: `<p>بعد أن فحصت المعطيات، قرّرت علا أن تفحص بواسطة القياس<br>ما إذا كانت الكتلة الكلية للجهاز (النظام المغلق) تُحفظ خلال التجفيف.</p>
      <p class="mu-ask"><strong>د. أيّ خطة فحص يُستحسن أن تختار علا؟</strong></p>`,
    options: [
      { id: 'a', html: 'قياس كتلة الفراولة قبل التجفيف وبعده' },
      { id: 'b', html: 'قياس كتلة الجهاز كله، بما فيه محتواه، قبل التجفيف وبعده' },
      { id: 'c', html: 'قياس كتلة الفراولة وحجمها قبل التجفيف وبعده' },
      { id: 'd', html: 'قياس كتلة الفراولة قبل التجفيف وكتلة الجليد المجمَّع بعده' },
    ],
    correct: 'b', maxAttempts: 2, hintPolicy: 'after-wrong',
    hint: { body: `<p class="am-hint-line">فكّروا: إلى أين يذهب الماء الذي يخرج من الفراولة أو من القهوة؟</p><p>يجب أن يشمل فحص حفظ الكتلة كل ما هو موجود في النظام المغلق، سواء قبل التجفيف أو بعده.</p>` },
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'صحيح!', body: S59_FB }, wrong: { title: 'الإجابة غير صحيحة.', body: S59_FB } },
  },

  /* ═══ component 06 · שאלת השיא ב - גברת פריז וגור (deck 62-69) · no stepper ═══════════════

     ═══ screen 51 · deck slide 64 · SingleChoiceQuestionImage · סעיף א ═══ No hint. Options top -> bottom off the rendered page;
     KEY = option 2 (green radio + the feedback). */
  {
    screen: 51, type: 'single', secClass: 'pm-q-photo pm-q-photo--wide am-q-bottle',
    stem: `<p class="mu-ask pm-ask-first"><strong>أ. أيّ انتقال بين حالات المادة حدث للماء الذي في القنينة نتيجة التجميد؟</strong></p>`,
    content: amPhoto('frozen-bottle.jpg', 318, 'قنينة ماء متجمّدة ومغطّاة بالصقيع، بسدادة زرقاء'),
    options: [
      { id: 'a', html: 'انصهار: انتقال من الصلب إلى السائل' }, { id: 'b', html: 'تجمّد: انتقال من السائل إلى الصلب' },
      { id: 'c', html: 'تكاثف: انتقال من الغاز إلى السائل' }, { id: 'd', html: 'ترسّب: انتقال من الغاز إلى الصلب' },
    ],
    correct: 'b', maxAttempts: 2, hintPolicy: 'none',
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'صحيح!', body: S64_FB }, wrong: { title: 'هذا خطأ، لا بأس، فكل محاولة تقرّبكم من الفهم.', body: S64_FB } },
  },

  /* ═══ screen 53 · deck slide 66 · SingleChoiceQuestionImage · סעיף ב ═══ The filled mass table on the left. Hint after the first
     wrong attempt. KEY = option 4 (green radio + the feedback). The two feedback bodies differ in one phrase, as written. */
  {
    screen: 53, type: 'single', secClass: 'am-q-side',
    stem: `<p>قانون حفظ الكتلة ينصّ على أن الكتلة الكلية للمواد تُحفظ حتى عندما تمرّ<br>بتغيّرات. النظام المغلق، الذي لا تدخل إليه مادة ولا تخرج منه،<br>تبقى كتلته ثابتة.</p>
      <p class="mu-ask"><strong>ب. ما الذي يمكن استنتاجه من القياسات فيما يتعلق بقانون حفظ الكتلة؟</strong></p>`,
    content: `<div class="am-side-tables">${AM_MASS_T}</div>`,
    options: [
      { id: 'a', html: 'هي غير مرتبطة بالقانون، لأنّ الكتلة فقط هي التي قيست وليس الحجم' }, { id: 'b', html: 'هي تدحض القانون، لأن الماء تحوّل من سائل إلى صلب' },
      { id: 'c', html: 'هي تدعم القانون، لأن الحجم والكتلة يجب أن يُحفظا معًا' }, { id: 'd', html: 'هي تدعم القانون، لأن الكتلة حُفظت رغم تغيّر حالة المادة' },
    ],
    correct: 'd', maxAttempts: 2, hintPolicy: 'after-wrong',
    hint: { body: `<p>قارنوا بين الكتلة التي قيست قبل التجميد وبعده.</p><p>هل تتوافق النتائج مع ما ينص عليه قانون حفظ الكتلة؟</p>` },
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'صحيح!', body: S66_FB('حتى بعد التجميد') }, wrong: { title: 'الإجابة غير صحيحة.', body: S66_FB('قبل التجميد وبعده') } },
  },

  /* ═══ screen 54 · deck slide 67 · SingleChoiceQuestionImage · סעיף ג ═══ Volume table above the mass table, on the left. Hint
     after the first wrong attempt. KEY = option 2. */
  {
    screen: 54, type: 'single', secClass: 'am-q-side',
    stem: `<p>السيدة فريز وغور قاسا أيضًا حجم الماء قبل التجميد وبعده.<br>استعينوا بمعطيات الكتلة من البند السابق وبمعطيات الحجم التي أمامكم.</p>
      <p class="mu-ask"><strong>ج. أيّ استنتاج يعتمد بالشكل الأفضل على المعطيات؟</strong></p>`,
    content: `<div class="am-side-tables">${AM_VOL_T}${AM_MASS_T}</div>`,
    options: [
      { id: 'a', html: 'في كل انتقال بين حالات المادة الكتلة تُحفظ والحجم يزداد' }, { id: 'b', html: 'في تجميد الماء الكتلة تُحفظ والحجم يزداد' },
      { id: 'c', html: 'في تجميد الماء الكتلة والحجم يُحفظان' }, { id: 'd', html: 'في كل انتقال بين حالات المادة الكتلة والحجم يزدادان' },
    ],
    correct: 'b', maxAttempts: 2, hintPolicy: 'after-wrong',
    hint: { body: `<p>قارنوا القياسات وفكّروا: هل يمكن تعميم الاستنتاج<br>من تجربة على الماء على كل المواد؟</p>` },
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'صحيح!', body: S67_FB }, wrong: { title: 'الإجابة غير صحيحة.', body: S67_FB } },
  },

  /* ═══ screen 55 · deck slide 68 · SingleChoiceQuestionImage · סעיף ד ═══ The olive-oil table + its footnote on the left. Hint
     after the first wrong attempt. KEY = option 1 (green radio + the feedback + the table: volume 110 -> 102). */
  {
    screen: 55, type: 'single', secClass: 'am-q-side',
    stem: `<p>السيدة فريز وغور أرادا أن يفحصا ما إذا كانت سوائل أخرى أيضًا تغيّر حجمها عندما تتجمّد.<br>لهذا أجريا تجربة إضافية، هذه المرة مع زيت الزيتون، وقاسا كتلته وحجمه<br>قبل التجمّد وبعده، ووثّقا النتائج في جدول.</p>
      <p class="mu-ask"><strong>د. ماذا يمكن أن نستنتج من نتائج التجربة؟</strong></p>`,
    content: `<div class="am-side-tables">${AM_OIL_T}<p class="am-side-note">*المعطيات مبنية على قياسات من بحث علمي.</p></div>`,
    options: [
      { id: 'a', html: 'حجم الزيت يقلّ عندما يتجمّد، بعكس الماء' }, { id: 'b', html: 'حجم الزيت يزداد عندما يتجمّد، مثل الماء' },
      { id: 'c', html: 'كتلة الزيت تقلّ عندما يتجمّد' }, { id: 'd', html: 'حجم الزيت وكتلته لا يتغيّران في التجمّد' },
    ],
    correct: 'a', maxAttempts: 2, hintPolicy: 'after-wrong',
    hint: { body: `<p>تذكّروا، حتى في الطبيعة هناك استثناءات!</p>` },
    fb: { retry: 'الإجابة غير صحيحة. حاولوا مرة أخرى!', correct: { title: 'صحيح!', body: S68_FB }, wrong: { title: 'هذا خطأ، لا بأس، فكل محاولة تقرّبكم من الفهم.', body: S68_FB } },
  },
];
