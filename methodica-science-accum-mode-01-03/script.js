'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-science-accum-mode-01-03 - רכיב 3 מתוך 6 · זמן תרגול 2 · שקופיות 36-43

   CONFIGURATION ONLY. Every behaviour is shared in ../unit-js/.
   The split follows the deck's own "רכיב N" marker slides (2, 21, 35, 44, 51, 61).
   ═══════════════════════════════════════════════════════════════════ */
/* next/prev are folder paths; engine.js appends index.html. start/end = KICKOFF.md screen map. */
window.PART_CONFIG = { start: 26, end: 33, next: "../methodica-science-accum-mode-01-04/", prev: "../methodica-science-accum-mode-01-02/" };

var COMPONENT_SLUG = 'methodica-science-accum-mode-01-03';
var COMPONENT_ID = 3;

/* ═══════════════════ xAPI (720) - this component's configuration ═══════════════════ */

var XAPI_COMP_SLUG     = 'methodica-science-accum-mode-01-03';
var XAPI_COMP_ID       = XAPI_ID_PREFIX + XAPI_COMP_SLUG + '/';     // must equal metadata `id`
/* ?v= = the pages' ?v= (bump both together): the CDN (CloudFront) caches a copy per Accept-Encoding, and a stale copy of
   a fixed address outlived a metadata re-upload by hours (central-tendency-01, 14.12.26); the library just fetch()es this */
var XAPI_METADATA_FILE = '../metadata/methodica-science-accum-mode-01-03.json?v=2026122402';

/* ═══════════════════ the catalogue map (metadata/methodica-science-accum-mode-01-03.json) ═══════════════════
   Read by the platform layer (../unit-js/20-xapi.js, 70-platform.js) at CALL time. `var`, never const/let.
   docs-and-tools/CATALOGUE-MAP.md. */

/* screen -> [item suffix, page within the item] */
var SCREEN_TO_SUBCONTENT = {
  26: ['001', 1],         // launch "3 שאלות ... ענו נכון על 2"
  27: ['001', 2],         // q1 - the landscape hotspots
  28: ['002', 1],         // q1 - four menus
  29: ['003', 1],         // q1 - the frost, three boxes in order
  30: ['004', 1],         // "עוד 2 תרגילים" (only above the gate)
  31: ['004', 2],         // q1 - heating / cooling columns
  32: ['005', 1],         // q1 - two menus
  33: ['005', 2]          // q2 - mass and volume
};

/* engine question screen (QUESTIONS) -> [item, question key] */
var XAPI_QMAP = {
  27: ['001', 'q1'],          // dnd -> matching (box = source)
  28: ['002', 'q1'],          // dropdown -> matching
  29: ['003', 'q1'],          // dnd -> sequencing
  31: ['004', 'q1'],          // dnd in two columns -> matching
  32: ['005', 'q1'],          // dropdown -> matching
  33: ['005', 'q2']           // single -> choice
};

var XAPI_EVAL_ITEMS = { '001': 1, '002': 1, '003': 1, '004': 1, '005': 1 };

/* drag boards whose catalogue `source` is the TOKEN ('token': the box = target; 'group': its column = target);
   every other board's source is the box (70-platform.js quizAnswerSpec) */
var XAPI_DND = { 31: 'group' };

/* Gate. S26 "ענו נכון על 2 שאלות כדי להתקדם" over S27-S29 (required). Below 2 the component ends on S29 and S30-S33 are not
   shown; S31-S33 are reported, never scored (17.12.2026 rule). */
var PART_PASS = { sets: [['001/q1'], ['002/q1'], ['003/q1']], need: 2 };
var XAPI_STOP = { at: 29, sets: PART_PASS.sets, need: PART_PASS.need };
