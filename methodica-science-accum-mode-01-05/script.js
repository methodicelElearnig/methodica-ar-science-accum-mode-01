'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-science-accum-mode-01-05 - רכיב 5 מתוך 6 · שאלת הערכה (שיא א) · שקופיות 52-60

   CONFIGURATION ONLY. Every behaviour is shared in ../unit-js/.
   The split follows the deck's own "רכיב N" marker slides (2, 21, 35, 44, 51, 61).
   ═══════════════════════════════════════════════════════════════════ */
/* next/prev are folder paths; engine.js appends index.html. start/end = KICKOFF.md screen map. */
window.PART_CONFIG = { start: 40, end: 48, next: "../methodica-science-accum-mode-01-06/", prev: "../methodica-science-accum-mode-01-04/" };

var COMPONENT_SLUG = 'methodica-science-accum-mode-01-05';
var COMPONENT_ID = 5;

/* ═══════════════════ xAPI (720) - this component's configuration ═══════════════════ */

var XAPI_COMP_SLUG     = 'methodica-science-accum-mode-01-05';
var XAPI_COMP_ID       = XAPI_ID_PREFIX + XAPI_COMP_SLUG + '/';     // must equal metadata `id`
/* ?v= = the pages' ?v= (bump both together): the CDN (CloudFront) caches a copy per Accept-Encoding, and a stale copy of
   a fixed address outlived a metadata re-upload by hours (central-tendency-01, 14.12.26); the library just fetch()es this */
var XAPI_METADATA_FILE = '../metadata/methodica-science-accum-mode-01-05.json?v=2026122403';

/* ═══════════════════ the catalogue map (metadata/methodica-science-accum-mode-01-05.json) ═══════════════════
   Read by the platform layer (../unit-js/20-xapi.js, 70-platform.js) at CALL time. `var`, never const/let.
   docs-and-tools/CATALOGUE-MAP.md. */

/* screen -> [item suffix, page within the item] */
/* S44 was removed by the producer on 13.12.26 (questions.js): the number stays retired, the engine steps over it */
var SCREEN_TO_SUBCONTENT = {
  40: ['001', 1],         // peak launch
  41: ['001', 2],         // story
  42: ['001', 3],         // the five steps
  43: ['001', 4],         // q1 - three menus
  45: ['001', 5],         // q2 - changed / unchanged columns
  46: ['001', 6],         // q3 - two boxes in the sentence
  47: ['001', 7],         // q4 - the measurement
  48: ['001', 8]          // closing story (only above the gate)
};

/* engine question screen (QUESTIONS) -> [item, question key] */
var XAPI_QMAP = {
  43: ['001', 'q1'],          // dropdown -> matching
  45: ['001', 'q2'],          // dnd in two columns -> matching
  46: ['001', 'q3'],          // dnd cloze -> matching (box = source)
  47: ['001', 'q4']           // single -> choice
};

var XAPI_EVAL_ITEMS = { '001': 1 };

/* drag boards whose catalogue `source` is the TOKEN ('token': the box = target; 'group': its column = target);
   every other board's source is the box (70-platform.js quizAnswerSpec) */
var XAPI_DND = { 45: 'group' };

/* Gate. S40 "יש בה 4 סעיפים. עליכם להצליח ב-3 לפחות". Below 3 the component ends on S47 and S48 is not shown. */
var PART_PASS = { sets: [['001/q1'], ['001/q2'], ['001/q3'], ['001/q4']], need: 3 };
var XAPI_STOP = { at: 47, sets: PART_PASS.sets, need: PART_PASS.need };
