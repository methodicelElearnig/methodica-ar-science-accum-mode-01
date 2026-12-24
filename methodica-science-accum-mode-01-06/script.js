'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-science-accum-mode-01-06 - רכיב 6 מתוך 6 · שאלת הערכה (שיא ב) · שקופיות 62-69

   CONFIGURATION ONLY. Every behaviour is shared in ../unit-js/.
   The split follows the deck's own "רכיב N" marker slides (2, 21, 35, 44, 51, 61).
   ═══════════════════════════════════════════════════════════════════ */
/* next/prev are folder paths; engine.js appends index.html. start/end = KICKOFF.md screen map. */
window.PART_CONFIG = { start: 49, end: 56, next: null, prev: "../methodica-science-accum-mode-01-05/" };   /* the last component */

var COMPONENT_SLUG = 'methodica-science-accum-mode-01-06';
var COMPONENT_ID = 6;

/* ═══════════════════ xAPI (720) - this component's configuration ═══════════════════ */

var XAPI_COMP_SLUG     = 'methodica-science-accum-mode-01-06';
var XAPI_COMP_ID       = XAPI_ID_PREFIX + XAPI_COMP_SLUG + '/';     // must equal metadata `id`
/* ?v= = the pages' ?v= (bump both together): the CDN (CloudFront) caches a copy per Accept-Encoding, and a stale copy of
   a fixed address outlived a metadata re-upload by hours (central-tendency-01, 14.12.26); the library just fetch()es this */
var XAPI_METADATA_FILE = '../metadata/methodica-science-accum-mode-01-06.json?v=2026122403';

/* ═══════════════════ the catalogue map (metadata/methodica-science-accum-mode-01-06.json) ═══════════════════
   Read by the platform layer (../unit-js/20-xapi.js, 70-platform.js) at CALL time. `var`, never const/let.
   docs-and-tools/CATALOGUE-MAP.md. */

/* screen -> [item suffix, page within the item] */
var SCREEN_TO_SUBCONTENT = {
  49: ['001', 1],         // peak launch
  50: ['001', 2],         // story
  51: ['001', 3],         // q1
  52: ['001', 4],         // the freezing lab
  53: ['001', 5],         // q2
  54: ['001', 6],         // q3
  55: ['001', 7],         // q4
  56: ['001', 8]          // closing story (only above the gate)
};

/* engine question screen (QUESTIONS) -> [item, question key] */
var XAPI_QMAP = {
  51: ['001', 'q1'],          // single -> choice
  53: ['001', 'q2'],          // single -> choice
  54: ['001', 'q3'],          // single -> choice
  55: ['001', 'q4']           // single -> choice
};

var XAPI_EVAL_ITEMS = { '001': 1 };

/* Gate. S49 "יש בה 4 סעיפים. עליכם להצליח ב-3 לפחות". Below 3 the component ends on S55 and S56 is not shown. */
var PART_PASS = { sets: [['001/q1'], ['001/q2'], ['001/q3'], ['001/q4']], need: 3 };
var XAPI_STOP = { at: 55, sets: PART_PASS.sets, need: PART_PASS.need };
