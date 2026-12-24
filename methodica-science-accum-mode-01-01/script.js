'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-science-accum-mode-01-01 - רכיב 1 מתוך 6 · ללמוד משהו חדש · שקופיות 3-20

   CONFIGURATION ONLY. Every behaviour is shared in ../unit-js/.
   The split follows the deck's own "רכיב N" marker slides (2, 21, 35, 44, 51, 61).
   ═══════════════════════════════════════════════════════════════════ */
/* next/prev are folder paths; engine.js appends index.html. start/end = KICKOFF.md screen map. */
window.PART_CONFIG = { start: 0, end: 15, next: "../methodica-science-accum-mode-01-02/", prev: null };

var COMPONENT_SLUG = 'methodica-science-accum-mode-01-01';
var COMPONENT_ID = 1;

/* ═══════════════════ xAPI (720) - this component's configuration ═══════════════════ */

var XAPI_COMP_SLUG     = 'methodica-science-accum-mode-01-01';
var XAPI_COMP_ID       = XAPI_ID_PREFIX + XAPI_COMP_SLUG + '/';     // must equal metadata `id`
/* ?v= = the pages' ?v= (bump both together): the CDN (CloudFront) caches a copy per Accept-Encoding, and a stale copy of
   a fixed address outlived a metadata re-upload by hours (central-tendency-01, 14.12.26); the library just fetch()es this */
var XAPI_METADATA_FILE = '../metadata/methodica-science-accum-mode-01-01.json?v=2026122403';

/* ═══════════════════ the catalogue map (metadata/methodica-science-accum-mode-01-01.json) ═══════════════════
   Read by the platform layer (../unit-js/20-xapi.js, 70-platform.js) at CALL time. `var`, never const/let.
   docs-and-tools/CATALOGUE-MAP.md. */

/* screen -> [item suffix, page within the item] */
var SCREEN_TO_SUBCONTENT = {
  0: ['001', 1],          // companion pick
  1: ['001', 2],          // opening video (YouTube)
  2: ['001', 3],          // menu pick (no key: nothing sent)
  3: ['001', 4],          // story
  4: ['002', 1],          // the model, six transitions
  5: ['002', 2],          // popup: freezing (clip)
  6: ['002', 3],          // popup: sublimation (YouTube)
  7: ['002', 4],          // popup: evaporation
  8: ['002', 5],          // popup: melting (clip)
  9: ['002', 6],          // popup: deposition (clip)
  10: ['002', 7],         // popup: condensation (clip)
  11: ['003', 1],         // closed jar
  12: ['003', 2],         // particle jar
  13: ['004', 1],         // warm-up launch
  14: ['004', 2],         // q1 - eight menus
  15: ['005', 1]          // q1 - the reverse transition
};

/* engine question screen (QUESTIONS) -> [item, question key] */
var XAPI_QMAP = {
  14: ['004', 'q1'],          // dropdown -> matching
  15: ['005', 'q1']           // dnd -> matching (token = source, box = target)
};

var XAPI_EVAL_ITEMS = { '004': 1, '005': 1 };

/* drag boards whose catalogue `source` is the TOKEN ('token': the box = target; 'group': its column = target);
   every other board's source is the box (70-platform.js quizAnswerSpec) */
var XAPI_DND = { 15: 'token' };

/* YouTube embeds (S1, S6): played / paused on their item (guide §6.9) */
var XAPI_YT_ITEMS = { 1: '001', 6: '002' };

/* learner-played clips: played / paused on their item (70-platform.js tagReportedVideos) */
var XAPI_VIDEO_ITEMS = { 5: '002', 8: '002', 9: '002', 10: '002' };

/* Gate. No promise on the opening (two warm-up questions): success true, score = right / 2. */
