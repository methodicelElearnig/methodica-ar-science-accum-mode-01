'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-science-accum-mode-01-02 - רכיב 2 מתוך 6 · זמן תרגול (המשחק) · שקופיות 22-34

   CONFIGURATION ONLY. Every behaviour is shared in ../unit-js/.
   The split follows the deck's own "רכיב N" marker slides (2, 21, 35, 44, 51, 61).
   ═══════════════════════════════════════════════════════════════════ */
/* next/prev are folder paths; engine.js appends index.html. start/end = KICKOFF.md screen map. */
window.PART_CONFIG = { start: 16, end: 25, next: "../methodica-science-accum-mode-01-03/", prev: "../methodica-science-accum-mode-01-01/" };

var COMPONENT_SLUG = 'methodica-science-accum-mode-01-02';
var COMPONENT_ID = 2;

/* ═══════════════════ xAPI (720) - this component's configuration ═══════════════════ */

var XAPI_COMP_SLUG     = 'methodica-science-accum-mode-01-02';
var XAPI_COMP_ID       = XAPI_ID_PREFIX + XAPI_COMP_SLUG + '/';     // must equal metadata `id`
/* ?v= = the pages' ?v= (bump both together): the CDN (CloudFront) caches a copy per Accept-Encoding, and a stale copy of
   a fixed address outlived a metadata re-upload by hours (central-tendency-01, 14.12.26); the library just fetch()es this */
var XAPI_METADATA_FILE = '../metadata/methodica-science-accum-mode-01-02.json?v=2026122402';

/* ═══════════════════ the catalogue map (metadata/methodica-science-accum-mode-01-02.json) ═══════════════════
   Read by the platform layer (../unit-js/20-xapi.js, 70-platform.js) at CALL time. `var`, never const/let.
   docs-and-tools/CATALOGUE-MAP.md. */

/* screen -> [item suffix, page within the item] */
var SCREEN_TO_SUBCONTENT = {
  16: ['001', 1],         // the game launch
  17: ['002', 1],         // round 1
  18: ['003', 1],         // round 2
  19: ['004', 1],         // round 3
  20: ['005', 1],         // round 4
  21: ['006', 1],         // round 5
  22: ['007', 1],         // round 6
  23: ['008', 1],         // round 7
  24: ['009', 1],         // the last round (wax table)
  25: ['009', 2]          // the end screen (win / lose)
};

/* engine question screen (QUESTIONS) -> [item, question key] */
var XAPI_QMAP = {
  17: ['002', 'q1'],          // round 1: single on the model pills -> choice
  18: ['003', 'q1'],          // round 2: single on the model pills -> choice
  19: ['004', 'q1'],          // round 3: single on the model pills -> choice
  20: ['005', 'q1'],          // round 4: single on the model pills -> choice
  21: ['006', 'q1'],          // round 5: single on the model pills -> choice
  22: ['007', 'q1'],          // round 6: single on the model pills -> choice
  23: ['008', 'q1'],          // round 7: single on the model pills -> choice
  24: ['009', 'q1']           // dropdown -> performance (steps)
};

var XAPI_EVAL_ITEMS = { '002': 1, '003': 1, '004': 1, '005': 1, '006': 1, '007': 1, '008': 1, '009': 1 };

/* learner-played clips: played / paused on their item (70-platform.js tagReportedVideos) */
var XAPI_VIDEO_ITEMS = { 17: '002', 18: '003', 19: '004', 20: '005', 21: '006', 22: '007', 23: '008' };

/* Gate. S16 "לענות נכון על 7 סיבובים לפחות" - 7 of the 8 questions. S25, the end screen, is the last one: its המשך ends the component (success:false below 7). */
var PART_PASS = { sets: [['002/q1'], ['003/q1'], ['004/q1'], ['005/q1'], ['006/q1'], ['007/q1'], ['008/q1'], ['009/q1']], need: 7 };
