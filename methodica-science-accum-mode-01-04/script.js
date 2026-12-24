'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-science-accum-mode-01-04 - רכיב 4 מתוך 6 · בואו נאתגר את עצמנו · שקופיות 45-50

   CONFIGURATION ONLY. Every behaviour is shared in ../unit-js/.
   The split follows the deck's own "רכיב N" marker slides (2, 21, 35, 44, 51, 61).
   ═══════════════════════════════════════════════════════════════════ */
/* next/prev are folder paths; engine.js appends index.html. start/end = KICKOFF.md screen map. */
window.PART_CONFIG = { start: 34, end: 39, next: "../methodica-science-accum-mode-01-05/", prev: "../methodica-science-accum-mode-01-03/" };

var COMPONENT_SLUG = 'methodica-science-accum-mode-01-04';
var COMPONENT_ID = 4;

/* ═══════════════════ xAPI (720) - this component's configuration ═══════════════════ */

var XAPI_COMP_SLUG     = 'methodica-science-accum-mode-01-04';
var XAPI_COMP_ID       = XAPI_ID_PREFIX + XAPI_COMP_SLUG + '/';     // must equal metadata `id`
/* ?v= = the pages' ?v= (bump both together): the CDN (CloudFront) caches a copy per Accept-Encoding, and a stale copy of
   a fixed address outlived a metadata re-upload by hours (central-tendency-01, 14.12.26); the library just fetch()es this */
var XAPI_METADATA_FILE = '../metadata/methodica-science-accum-mode-01-04.json?v=2026122403';

/* ═══════════════════ the catalogue map (metadata/methodica-science-accum-mode-01-04.json) ═══════════════════
   Read by the platform layer (../unit-js/20-xapi.js, 70-platform.js) at CALL time. `var`, never const/let.
   docs-and-tools/CATALOGUE-MAP.md. */

/* screen -> [item suffix, page within the item] */
var SCREEN_TO_SUBCONTENT = {
  34: ['001', 1],         // launch "2 שאלות מתקדמות"
  35: ['001', 2],         // substances at different temperatures
  36: ['001', 3],         // q1 - gas / liquid / solid columns
  37: ['002', 1],         // q1 - four averages
  38: ['002', 2],         // q2 - three menus
  39: ['002', 3]          // q3 - the conclusion
};

/* engine question screen (QUESTIONS) -> [item, question key] */
var XAPI_QMAP = {
  36: ['001', 'q1'],          // dnd in three columns -> matching
  37: ['002', 'q1'],          // four number boxes -> performance
  38: ['002', 'q2'],          // dropdown -> matching
  39: ['002', 'q3']           // single -> choice
};

var XAPI_EVAL_ITEMS = { '001': 1, '002': 1 };

/* drag boards whose catalogue `source` is the TOKEN ('token': the box = target; 'group': its column = target);
   every other board's source is the box (70-platform.js quizAnswerSpec) */
var XAPI_DND = { 36: 'group' };

/* Gate. No promise on S34: the 60 % rule (as materials-climate-01 / -02) -> 3 of the 4 questions. S39 is the last screen:
   its המשך ends the component. */
var PART_PASS = { sets: [['001/q1'], ['002/q1'], ['002/q2'], ['002/q3']], need: 3 };
