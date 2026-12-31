/* 베이스 연습실 — app.js
 * 정적 웹앱: YouTube IFrame Player API + IndexedDB + WebAudio
 * 기본 5곡의 악보는 저장소의 sheets/ 폴더에 함께 배포되고,
 * 사용자가 직접 올린 악보는 이 기기 브라우저(IndexedDB)에만 저장됩니다.
 */
(function () {
  'use strict';

  /* ============================================================
     상수 · 기본 곡
     ============================================================ */
  var DB_NAME = 'bass-practice-db';
  var DB_VERSION = 1;
  var ST_SONGS = 'songs';
  var ST_SHEETS = 'sheets';
  var ST_META = 'meta';
  var LS_LINE_MODE = 'bass-practice-line-mode';   // '1' = 1줄 보기, '2' = 2줄 보기 (기본 2)

  // 기본 내장 악보: 저장소의 sheets/<곡 id>/line-XX.webp — 악보 한 줄(오선+타브 한 시스템)씩 가로로 자른 이미지 (사이트와 함께 공개 배포)
  var BUILTIN_SHEETS = {
    'nanchun': [
      'sheets/nanchun/line-01.webp?v=2', 'sheets/nanchun/line-02.webp?v=2', 'sheets/nanchun/line-03.webp?v=2', 'sheets/nanchun/line-04.webp?v=2', 'sheets/nanchun/line-05.webp?v=2', 'sheets/nanchun/line-06.webp?v=2', 'sheets/nanchun/line-07.webp?v=2', 'sheets/nanchun/line-08.webp?v=2', 'sheets/nanchun/line-09.webp?v=2', 'sheets/nanchun/line-10.webp?v=2', 'sheets/nanchun/line-11.webp?v=2', 'sheets/nanchun/line-12.webp?v=2', 'sheets/nanchun/line-13.webp?v=2', 'sheets/nanchun/line-14.webp?v=2', 'sheets/nanchun/line-15.webp?v=2', 'sheets/nanchun/line-16.webp?v=2', 'sheets/nanchun/line-17.webp?v=2', 'sheets/nanchun/line-18.webp?v=2', 'sheets/nanchun/line-19.webp?v=2', 'sheets/nanchun/line-20.webp?v=2', 'sheets/nanchun/line-21.webp?v=2'
    ],
    'dont-look-back-in-anger': [
      'sheets/dont-look-back-in-anger/line-01.webp?v=2', 'sheets/dont-look-back-in-anger/line-02.webp?v=2', 'sheets/dont-look-back-in-anger/line-03.webp?v=2', 'sheets/dont-look-back-in-anger/line-04.webp?v=2', 'sheets/dont-look-back-in-anger/line-05.webp?v=2', 'sheets/dont-look-back-in-anger/line-06.webp?v=2', 'sheets/dont-look-back-in-anger/line-07.webp?v=2', 'sheets/dont-look-back-in-anger/line-08.webp?v=2', 'sheets/dont-look-back-in-anger/line-09.webp?v=2', 'sheets/dont-look-back-in-anger/line-10.webp?v=2', 'sheets/dont-look-back-in-anger/line-11.webp?v=2', 'sheets/dont-look-back-in-anger/line-12.webp?v=2', 'sheets/dont-look-back-in-anger/line-13.webp?v=2', 'sheets/dont-look-back-in-anger/line-14.webp?v=2', 'sheets/dont-look-back-in-anger/line-15.webp?v=2', 'sheets/dont-look-back-in-anger/line-16.webp?v=2', 'sheets/dont-look-back-in-anger/line-17.webp?v=2', 'sheets/dont-look-back-in-anger/line-18.webp?v=2', 'sheets/dont-look-back-in-anger/line-19.webp?v=2', 'sheets/dont-look-back-in-anger/line-20.webp?v=2', 'sheets/dont-look-back-in-anger/line-21.webp?v=2', 'sheets/dont-look-back-in-anger/line-22.webp?v=2', 'sheets/dont-look-back-in-anger/line-23.webp?v=2', 'sheets/dont-look-back-in-anger/line-24.webp?v=2', 'sheets/dont-look-back-in-anger/line-25.webp?v=2'
    ],
    'kkot-i-doe-eojwo': [
      'sheets/kkot-i-doe-eojwo/line-01.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-02.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-03.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-04.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-05.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-06.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-07.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-08.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-09.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-10.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-11.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-12.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-13.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-14.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-15.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-16.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-17.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-18.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-19.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-20.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-21.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-22.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-23.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-24.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-25.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-26.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-27.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-28.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-29.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-30.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-31.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-32.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-33.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-34.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-35.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-36.webp?v=2', 'sheets/kkot-i-doe-eojwo/line-37.webp?v=2'
    ],
    'sasin': [
      'sheets/sasin/line-01.webp?v=2', 'sheets/sasin/line-02.webp?v=2', 'sheets/sasin/line-03.webp?v=2', 'sheets/sasin/line-04.webp?v=2', 'sheets/sasin/line-05.webp?v=2', 'sheets/sasin/line-06.webp?v=2', 'sheets/sasin/line-07.webp?v=2', 'sheets/sasin/line-08.webp?v=2', 'sheets/sasin/line-09.webp?v=2', 'sheets/sasin/line-10.webp?v=2', 'sheets/sasin/line-11.webp?v=2'
    ],
    'love-is-blind': [
      'sheets/love-is-blind/line-01.webp?v=2', 'sheets/love-is-blind/line-02.webp?v=2', 'sheets/love-is-blind/line-03.webp?v=2', 'sheets/love-is-blind/line-04.webp?v=2', 'sheets/love-is-blind/line-05.webp?v=2', 'sheets/love-is-blind/line-06.webp?v=2', 'sheets/love-is-blind/line-07.webp?v=2', 'sheets/love-is-blind/line-08.webp?v=2', 'sheets/love-is-blind/line-09.webp?v=2', 'sheets/love-is-blind/line-10.webp?v=2', 'sheets/love-is-blind/line-11.webp?v=2', 'sheets/love-is-blind/line-12.webp?v=2', 'sheets/love-is-blind/line-13.webp?v=2', 'sheets/love-is-blind/line-14.webp?v=2'
    ]
  };

  // 기본 내장 곡 5곡: 메타데이터 + 기본 악보 URL 목록
  // (직접 올린 악보가 IndexedDB에 있으면 그 악보를 먼저 보여 주고, 없으면 내장 악보를 보여 줍니다)
  var SEED_SONGS = [
    { id: 'nanchun', title: '난춘', artist: '새소년', bpm: 94, youtubeId: 'zn-00Md-UiI', sheets: BUILTIN_SHEETS['nanchun'].slice() },
    { id: 'dont-look-back-in-anger', title: "Don't Look Back In Anger", artist: 'Oasis', bpm: 82, youtubeId: 'oplra1FJxWI', sheets: BUILTIN_SHEETS['dont-look-back-in-anger'].slice() },
    { id: 'kkot-i-doe-eojwo', title: '꽃이 되어줘 (花になって)', artist: '녹황색사회', bpm: 192, youtubeId: 'Ykf3t_XbFG8', sheets: BUILTIN_SHEETS['kkot-i-doe-eojwo'].slice() },
    { id: 'sasin', title: '사신 (死神)', artist: '요네즈 켄시', bpm: 119, youtubeId: 'Oi28j-pfBsc', sheets: BUILTIN_SHEETS['sasin'].slice() },
    { id: 'love-is-blind', title: 'Love is Blind', artist: 'CODE KUNST, Jung Kook', bpm: 105, youtubeId: '12s3TIigzeI', sheets: BUILTIN_SHEETS['love-is-blind'].slice() }
  ];

  // 기본 내장 싱크 프리셋 — 곡별 줄 경계 시각(초). tapsLine[i] = (i+1)번째 줄과 (i+2)번째 줄 사이 경계 = (i+2)번째 줄이 시작되는 시각
  // · 난춘 · Don't Look Back In Anger · 꽃이 되어줘 · 사신: 닷츠(Dots) 베이스 연습실 원본과 똑같은 공식으로 계산한 값 그대로 (임의 리드타임 없음)
  //   - 난춘: MEASURED_ANCHORS [[1, 0.85], [5, 0.85 + 8×240/94]] (1~4마디 반복), 240/94초/마디 → tapsLine[i] = boundary(1 + 4(i+1))
  //   - Don't Look Back In Anger: MEASURED_ANCHORS(18개) 선형 보간, 240/82초/마디 → boundary(START_BARS[i+1])
  //   - 꽃이 되어줘: MEASURED_ANCHORS [[1, 0]], 240/192초/마디 → boundary(START_BARS[i+1]) = (bar − 1) × 1.25
  //   - 사신: START_BEATS[i+1] × 60/119
  // · Love is Blind: 악보 12/8, ♩=105 → 한 박(점4분음표) = 70 BPM(0.8571초), 한 마디 = 3.4286초, 4마디(한 줄) = 13.714초
  //   곡은 0:00에서 거의 바로 시작(첫 박 약 0.16초). 56마디가 약 192.2초에 끝나고 남은 약 5.8초는 마지막 음의 여운
  //   프리셋 v2(2026-12-31): 줄이 바뀌는 곳을 '새 줄 첫 마디 시작 박'과 '새 줄 첫 가사가 불리는 시각(LRC 단어 타임스탬프)' 중
  //   먼저 오는 쪽으로 잡고, 연주자가 미리 볼 수 있도록 리드타임 0.6초를 뺐습니다.
  //   예) #03 'am' 26.78초 / 새 마디 27.59초 → 26.78 − 0.6 = 26.18 · #09 'Night…' 109.97초 / 새 마디 109.87초 → 109.87 − 0.6 = 109.27
  // · presetVersion = 이 프리셋의 버전. 올라가면 예전 프리셋 값으로 저장돼 있던 곡도 부팅할 때 새 값으로 바뀝니다.
  var BUILTIN_SYNC = {
    'nanchun': {
      presetVersion: 1,
      syncMode: 'taps',
      tapsLine: [21.28, 31.49, 41.70, 51.91, 62.13, 72.34, 82.55, 92.76, 102.98, 113.19, 123.40, 133.62, 143.83, 154.04, 164.25, 174.47, 184.68, 194.89, 205.11, 215.32]
    },
    'dont-look-back-in-anger': {
      presetVersion: 1,
      syncMode: 'taps',
      tapsLine: [11.95, 23.42, 35.70, 47.21, 58.89, 70.88, 82.68, 94.48, 103.33, 115.26, 127.08, 138.49, 150.09, 161.99, 173.87, 185.74, 197.56, 209.37, 221.19, 232.95, 244.70, 256.39, 271.00, 280.50]
    },
    'kkot-i-doe-eojwo': {
      presetVersion: 1,
      syncMode: 'taps',
      tapsLine: [5.00, 10.00, 15.00, 20.00, 25.00, 30.00, 35.00, 40.00, 45.00, 50.00, 55.00, 60.00, 65.00, 70.00, 75.00, 80.00, 85.00, 90.00, 95.00, 100.00, 105.00, 111.25, 116.25, 121.25, 127.50, 133.75, 140.00, 145.00, 150.00, 157.50, 162.50, 167.50, 172.50, 177.50, 182.50, 187.50]
    },
    'sasin': {
      presetVersion: 1,
      syncMode: 'taps',
      tapsLine: [54.45, 62.52, 70.59, 78.66, 132.10, 140.17, 148.24, 156.30, 164.37, 172.44]
    },
    'love-is-blind': {
      presetVersion: 4,
      syncMode: 'taps',
      // 다슬님 실측 탭(2026-12-31): 1~2→3~4 0:27 / 3~4→5~6 0:54 / 5~6→7~8 1:22 / 7~8→9~10 1:49 / 9~10→11~12 2:15 / 11~12→13~14 2:44
      tapsLine: [13.5, 27.0, 40.5, 54.0, 68.0, 82.0, 95.5, 109.0, 122.0, 135.0, 149.5, 164.0, 177.5]
    }
  };
  // 예전 프리셋 값(v1, v2, v3) — IndexedDB에 이 값이 그대로 남아 있으면 사용자가 직접 탭한 기록이 아니라 묵은 프리셋으로 보고 새 프리셋으로 바꿉니다.
  var LEGACY_PRESET_TAPS = {
    'love-is-blind': [
      [13.87, 27.59, 41.30, 55.02, 68.73, 82.45, 96.16, 109.87, 123.59, 137.30, 151.02, 164.73, 178.45],
      [13.27, 26.18, 40.70, 53.96, 68.09, 81.85, 95.13, 109.27, 122.73, 136.70, 149.73, 164.13, 177.85],
      [11.77, 24.68, 39.20, 52.46, 66.59, 80.35, 93.63, 107.77, 121.23, 135.20, 148.23, 162.63, 176.35]
    ]
  };

  var RATES = [0.25, 0.5, 0.75, 1];

  /* ============================================================
     작은 도우미
     ============================================================ */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function uid() { return 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return m + ':' + pad2(s);
  }
  function fmtAdj(v) {
    v = Number(v) || 0;
    return (v > 0 ? '+' : '') + v.toFixed(1) + '초';
  }
  function ymd(d) { return d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()); }

  function parseYouTubeId(input) {
    var v = String(input || '').trim();
    if (!v) return '';
    if (/^[A-Za-z0-9_-]{11}$/.test(v)) return v;
    var url = null;
    try { url = new URL(/^https?:\/\//i.test(v) ? v : 'https://' + v.replace(/^\/+/, '')); } catch (e) { url = null; }
    if (url) {
      var host = url.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
      if (host === 'youtu.be') {
        var seg = url.pathname.split('/').filter(Boolean)[0] || '';
        if (/^[A-Za-z0-9_-]{11}$/.test(seg)) return seg;
      }
      if (host === 'youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
        var q = url.searchParams.get('v');
        if (q && /^[A-Za-z0-9_-]{11}$/.test(q)) return q;
        var m = url.pathname.match(/\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{11})/);
        if (m) return m[1];
      }
    }
    var m2 = v.match(/(?:v=|\/)([A-Za-z0-9_-]{11})(?:[&?/#]|$)/);
    return m2 ? m2[1] : '';
  }

  /* ============================================================
     IndexedDB
     ============================================================ */
  var dbPromise = null;
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error('이 브라우저에서는 IndexedDB를 쓸 수 없어요.')); return; }
      var req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(ST_SONGS)) db.createObjectStore(ST_SONGS, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(ST_SHEETS)) db.createObjectStore(ST_SHEETS, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(ST_META)) db.createObjectStore(ST_META, { keyPath: 'key' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('IndexedDB를 열지 못했어요.')); };
    });
    return dbPromise;
  }
  function idbReq(req) {
    return new Promise(function (res, rej) {
      req.onsuccess = function () { res(req.result); };
      req.onerror = function () { rej(req.error); };
    });
  }
  function txDone(tx) {
    return new Promise(function (res, rej) {
      tx.oncomplete = function () { res(); };
      tx.onerror = function () { rej(tx.error || new Error('저장 실패')); };
      tx.onabort = function () { rej(tx.error || new Error('저장이 중단됐어요')); };
    });
  }
  function idbGetAll(store) {
    return openDB().then(function (db) { return idbReq(db.transaction(store, 'readonly').objectStore(store).getAll()); });
  }
  function idbGet(store, key) {
    return openDB().then(function (db) { return idbReq(db.transaction(store, 'readonly').objectStore(store).get(key)); });
  }
  function idbPut(store, val) {
    return openDB().then(function (db) {
      var tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(val);
      return txDone(tx);
    });
  }
  function idbDel(store, key) {
    return openDB().then(function (db) {
      var tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(key);
      return txDone(tx);
    });
  }
  function idbClear(store) {
    return openDB().then(function (db) {
      var tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).clear();
      return txDone(tx);
    });
  }

  /* ============================================================
     상태
     ============================================================ */
  var state = {
    ready: false,
    songs: [],
    sheets: {},     // id -> {id, songId, name, type, blob}
    urls: {},       // id -> objectURL
    filter: 'all',
    query: '',
    route: { view: 'list' },

    // 플레이어
    player: null,
    playerReady: false,
    playerVideoId: null,
    playerError: null,
    playerState: -1,
    duration: 0,
    current: 0,
    rate: 1,
    seeking: false,
    loop: { a: null, b: null, on: true, guard: 0 },

    // 악보 자동 넘기기
    lineMode: 'double',   // 'single' = 1줄 보기, 'double' = 2줄 보기 (localStorage에 기억)
    page: 0,
    manualHold: false,
    lastAutoTarget: null,
    lastStatusText: '',
    seekGuard: null,   // { until, target } — 유튜브가 이동 전 위치를 돌려주는 동안 깜박임 방지

    tickTimer: 0,
    memoStateTimer: 0,
    toastTimer: 0,

    // 메트로놈
    metro: { on: false, ctx: null, next: 0, beat: 0, timer: 0, raf: 0, queue: [], bpm: 100, linkRate: false },

    draft: null
  };

  var zoomState = { scale: 1 };

  function normalizeTaps(arr) {
    return Array.isArray(arr) ? arr.map(function (x) { return typeof x === 'number' && isFinite(x) ? x : null; }) : [];
  }
  // tapsLine[i] = (i+1)번째 줄과 (i+2)번째 줄 사이 경계 시각(초).
  // 1줄 보기에서는 tap[i], 2줄 보기에서는 tap[2k+1]을 써서 보기를 바꿔도 싱크 탭이 그대로 이어집니다.
  function normalizeTapsLine(s) {
    if (Array.isArray(s.tapsLine)) return normalizeTaps(s.tapsLine);
    var old = normalizeTaps(s.taps);
    if (!old.length) return [];
    var out = new Array(old.length * 2 + 1).fill(null);
    var wasDouble = s.viewMode === 'double';
    for (var k = 0; k < old.length; k++) {
      if (old[k] == null) continue;
      out[wasDouble ? (k * 2 + 1) : k] = old[k];
    }
    return out;
  }

  // 직접 탭해서 기록한 줄 경계가 하나라도 있는지
  function hasRecordedTaps(song) {
    var arr = (song && song.tapsLine) || [];
    for (var i = 0; i < arr.length; i++) {
      if (typeof arr[i] === 'number' && isFinite(arr[i])) return true;
    }
    return false;
  }
  // tapsLine 배열이 프리셋 값과 같은지 (0.02초 이내)
  function tapsMatchPreset(arr, presetArr) {
    if (!Array.isArray(arr) || !Array.isArray(presetArr) || arr.length !== presetArr.length) return false;
    for (var i = 0; i < arr.length; i++) {
      var a = arr[i], b = presetArr[i];
      if (typeof a !== 'number' || !isFinite(a) || Math.abs(a - b) > 0.02) return false;
    }
    return true;
  }
  function matchesAnyLegacy(arr, leg) {
    if (!Array.isArray(leg) || !leg.length) return false;
    if (Array.isArray(leg[0])) {
      for (var i = 0; i < leg.length; i++) {
        if (tapsMatchPreset(arr, leg[i])) return true;
      }
      return false;
    }
    return tapsMatchPreset(arr, leg);
  }
  // 기본 내장 싱크 프리셋 적용 — 직접 탭한 기록이 없거나, 저장된 값이 예전 프리셋과 똑같을 때만. 적용했으면 true
  function applyBuiltinSync(song) {
    var preset = song && BUILTIN_SYNC[song.id];
    if (!preset) return false;
    var rec = hasRecordedTaps(song);
    var legacy = rec && matchesAnyLegacy(song.tapsLine, LEGACY_PRESET_TAPS[song.id]);   // 예전 프리셋이 저장돼 있던 곡
    if (rec && !legacy) return false;   // 사용자가 직접 탭한 기록은 그대로 유지
    var curVer = Number(song.syncPresetVersion) || 0;
    // 프리셋을 이미 최신으로 받았고 사용자가 다른 방식(균등 분배)을 골라 둔 경우엔 건드리지 않음
    if (!rec && curVer === preset.presetVersion && song.syncMode !== preset.syncMode) return false;
    if (curVer === preset.presetVersion && tapsMatchPreset(song.tapsLine, preset.tapsLine) && song.syncMode === preset.syncMode) return false;
    song.syncMode = preset.syncMode;
    song.tapsLine = preset.tapsLine.slice();
    song.syncPresetVersion = preset.presetVersion;
    if (legacy || curVer === 0) song.syncAdjust = 0;   // 예전 프리셋·균등 분배 때 맞춰 두었던 ±보정은 원본 프리셋 기준에서 0으로
    return true;
  }

  function normalizeSong(s) {
    s = s || {};
    return {
      id: s.id || uid(),
      title: s.title || '',
      artist: s.artist || '',
      bpm: Number(s.bpm) || 100,
      status: s.status === 'learned' ? 'learned' : 'learning',
      youtubeId: s.youtubeId || '',
      startOffset: Number(s.startOffset) || 0,
      syncAdjust: Number(s.syncAdjust) || 0,
      syncMode: 'taps',
      syncPresetVersion: Number(s.syncPresetVersion) || 0,
      tapsLine: normalizeTapsLine(s),
      autoAdvance: s.autoAdvance === false ? false : true,
      memo: s.memo || '',
      sheetIds: Array.isArray(s.sheetIds) ? s.sheetIds.slice() : [],
      sheets: Array.isArray(s.sheets) ? s.sheets.filter(function (u) { return typeof u === 'string' && u; }) : [],
      createdAt: Number(s.createdAt) || Date.now(),
      updatedAt: Number(s.updatedAt) || Date.now()
    };
  }
  function getSong(id) {
    for (var i = 0; i < state.songs.length; i++) if (state.songs[i].id === id) return state.songs[i];
    return null;
  }
  function sortedSongs() {
    return state.songs.slice().sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
  }

  /* 저장 (디바운스 + 즉시) */
  var pendingSaves = {};
  function saveSong(song, immediate) {
    song.updatedAt = Date.now();
    var entry = pendingSaves[song.id];
    if (!entry) { entry = pendingSaves[song.id] = { timer: 0, resolvers: [] }; }
    if (entry.timer) { clearTimeout(entry.timer); entry.timer = 0; }
    var p = new Promise(function (res) { entry.resolvers.push(res); });
    function flush() {
      entry.timer = 0;
      var snapshot = JSON.parse(JSON.stringify(song));
      idbPut(ST_SONGS, snapshot).then(function () {
        entry.resolvers.forEach(function (r) { r(); });
        entry.resolvers = [];
        if (pendingSaves[song.id] === entry) delete pendingSaves[song.id];
      }).catch(function () {
        entry.resolvers.forEach(function (r) { r(); });
        entry.resolvers = [];
      });
    }
    if (immediate) flush(); else entry.timer = setTimeout(flush, 220);
    return p;
  }
  function flushAllSaves() {
    Object.keys(pendingSaves).forEach(function (id) {
      var e = pendingSaves[id];
      if (!e || !e.timer) return;
      clearTimeout(e.timer); e.timer = 0;
      var s = getSong(id);
      if (!s) { delete pendingSaves[id]; return; }
      idbPut(ST_SONGS, JSON.parse(JSON.stringify(s))).then(function () {
        e.resolvers.forEach(function (r) { r(); });
        delete pendingSaves[id];
      }).catch(function () { delete pendingSaves[id]; });
    });
  }

  /* ============================================================
     토스트
     ============================================================ */
  function toast(msg, sticky) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(state.toastTimer);
    if (!sticky) state.toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  /* ============================================================
     악보 도우미
     ============================================================ */
  function sheetUrl(rec) {
    if (!state.urls[rec.id]) {
      try { state.urls[rec.id] = URL.createObjectURL(rec.blob); } catch (e) { return ''; }
    }
    return state.urls[rec.id];
  }
  function builtinSheetUrls(song) {
    if (!song) return [];
    if (BUILTIN_SHEETS[song.id] && BUILTIN_SHEETS[song.id].length) return BUILTIN_SHEETS[song.id];
    if (Array.isArray(song.sheets) && song.sheets.length) return song.sheets;
    return [];
  }
  function getSheets(song) {
    var out = [];
    (song.sheetIds || []).forEach(function (id) {
      var rec = state.sheets[id];
      if (!rec) return;
      out.push({ id: id, name: rec.name || '', url: sheetUrl(rec), builtin: false });
    });
    if (out.length) return out;
    // 직접 올린 악보가 없으면(기존 IndexedDB 곡 포함) 기본 내장 악보를 보여 줍니다.
    return builtinSheetUrls(song).map(function (url, i) {
      var file = String(url).split('?')[0].split('/').pop() || ('line-' + pad2(i + 1) + '.webp');
      return { id: 'builtin:' + song.id + ':' + i, name: file, url: url, builtin: true };
    });
  }
  function sheetCountOf(song) {
    var n = (song.sheetIds || []).filter(function (id) { return !!state.sheets[id]; }).length;
    return n || builtinSheetUrls(song).length;
  }
  // 단위: 기본 내장 악보는 한 줄 이미지라 '줄', 직접 올린 악보는 페이지 이미지라 '장'
  function sheetUnitOf(song) {
    var uploaded = (song.sheetIds || []).some(function (id) { return !!state.sheets[id]; });
    if (uploaded) return '장';
    return builtinSheetUrls(song).length ? '줄' : '장';
  }
  function lineMode() { return state.lineMode === 'single' ? 'single' : 'double'; }
  function stepCount(sheets, mode) {
    var n = sheets.length;
    if (!n) return 0;
    if (!mode) mode = lineMode();
    return mode === 'double' ? Math.ceil(n / 2) : n;
  }
  // 칸(단계) → 줄 번호 표시: 1줄 보기 '3', 2줄 보기 '1~2' (줄이 홀수로 끝나면 '21')
  function stepLineText(step, mode, total) {
    if (mode === 'double') {
      var a = step * 2 + 1, b = a + 1;
      return b <= total ? (a + '~' + b) : String(a);
    }
    return String(step + 1);
  }
  function stepLabel(step, mode, total, unit) {
    return stepLineText(step, mode, total) + ' / ' + total + (unit || '줄');
  }
  // 칸 경계 시각: 1줄 보기는 줄 경계 tap[step], 2줄 보기는 tap[2*step+1]
  function tapBoundary(song, step, mode) {
    var arr = song.tapsLine || [];
    return mode === 'double' ? arr[step * 2 + 1] : arr[step];
  }

  /* ============================================================
     라우팅
     ============================================================ */
  function parseHash() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean);
    if (parts[0] === 'song' && parts[1]) return { view: 'song', id: decodeURIComponent(parts[1]) };
    if (parts[0] === 'edit' && parts[1]) return { view: 'edit', id: decodeURIComponent(parts[1]) };
    if (parts[0] === 'new') return { view: 'new' };
    return { view: 'list' };
  }
  function nav(hash) {
    if (location.hash === hash) onRoute();
    else location.hash = hash;
  }
  function onRoute() {
    teardownPractice();
    var r = parseHash();
    state.route = r;
    if (r.view === 'song') {
      var s = getSong(r.id);
      if (!s) { nav('#/'); return; }
      renderPractice(s);
    } else if (r.view === 'edit') {
      var s2 = getSong(r.id);
      if (!s2) { nav('#/'); return; }
      renderForm(s2, true);
    } else if (r.view === 'new') {
      renderForm(null, false);
    } else {
      renderList();
    }
    window.scrollTo(0, 0);
  }
  function teardownPractice() {
    flushAllSaves();
    stopTick();
    stopMetro();
    closeZoom();
    destroyPlayer();
    state.metro.linkRate = false;
    state.lastStatusText = '';
    state.seekGuard = null;
  }

  /* ============================================================
     목록 화면
     ============================================================ */
  function renderList() {
    document.title = '베이스 연습실';
    state.draft = null;
    var app = document.getElementById('app');
    app.innerHTML =
      '<div class="list-page">' +
        '<header class="list-head"><h1>베이스 연습실</h1><p class="sub">곡을 고르면 유튜브 영상과 악보를 함께 보며 연습할 수 있어요.</p></header>' +
        '<div class="search-wrap"><svg class="ic" aria-hidden="true"><use href="#i-search"></use></svg><input id="searchInput" type="search" placeholder="곡 제목·아티스트로 찾기" value="' + esc(state.query) + '" autocomplete="off" enterkeyhint="search" aria-label="곡 검색"></div>' +
        '<div id="listBody"></div>' +
        '<div class="backup-row">' +
          '<button type="button" class="btn ghost small" id="exportBtn">백업 내보내기</button>' +
          '<label class="btn ghost small">백업 가져오기<input type="file" id="importInput" accept="application/json,.json" hidden></label>' +
        '</div>' +
        '<p class="storage-line" id="storageLine"></p>' +
        '<div class="bottombar"><div class="inner"><button type="button" class="btn key full" id="addBtn"><svg class="ic" aria-hidden="true"><use href="#i-plus"></use></svg>곡 추가</button></div></div>' +
      '</div>';

    var search = document.getElementById('searchInput');
    search.addEventListener('input', function () { state.query = search.value; renderListBody(); });
    document.getElementById('addBtn').addEventListener('click', function () { nav('#/new'); });
    document.getElementById('exportBtn').addEventListener('click', exportBackup);
    var imp = document.getElementById('importInput');
    imp.addEventListener('change', function () {
      var f = imp.files && imp.files[0];
      imp.value = '';
      if (f) importBackup(f);
    });

    renderListBody();
    renderStorageLine();
  }

  function renderListBody() {
    var box = document.getElementById('listBody');
    if (!box) return;
    var all = sortedSongs();
    var q = state.query.trim().toLowerCase();
    var shown = all.filter(function (s) {
      if (state.filter !== 'all' && s.status !== state.filter) return false;
      if (!q) return true;
      return ((s.title || '') + ' ' + (s.artist || '')).toLowerCase().indexOf(q) >= 0;
    });
    var cnt = {
      all: all.length,
      learning: all.filter(function (s) { return s.status === 'learning'; }).length,
      learned: all.filter(function (s) { return s.status === 'learned'; }).length
    };
    var defs = [['all', '전체'], ['learning', '배우는 중'], ['learned', '배운 곡']];
    var html = '<div class="chips" role="tablist" aria-label="상태로 거르기">';
    defs.forEach(function (d) {
      html += '<button type="button" role="tab" aria-selected="' + (state.filter === d[0]) + '" class="chip' + (state.filter === d[0] ? ' on' : '') + '" data-f="' + d[0] + '">' + d[1] + ' <span class="chip-n">' + cnt[d[0]] + '</span></button>';
    });
    html += '</div>';

    if (shown.length) {
      html += '<ul class="song-list">';
      shown.forEach(function (s) {
        var sheetN = sheetCountOf(s);
        var meta = [s.artist, s.bpm ? s.bpm + ' BPM' : ''].filter(Boolean).join(' · ');
        html += '<li><button type="button" class="song-row" data-id="' + esc(s.id) + '">' +
          '<span class="row-icon" aria-hidden="true"><svg class="ic"><use href="#i-music"></use></svg></span>' +
          '<span class="row-main"><span class="row-title">' + esc(s.title) + '</span><span class="row-meta">' + esc(meta || '아티스트 미입력') + '</span></span>' +
          '<span class="row-side">' +
            '<span class="badge ' + s.status + '"><i></i>' + (s.status === 'learned' ? '배운 곡' : '배우는 중') + '</span>' +
            (sheetN ? '<span class="sheet-pill">악보 ' + sheetN + sheetUnitOf(s) + '</span>' : '<span class="sheet-pill none">악보 없음</span>') +
          '</span>' +
          '<svg class="ic chev" aria-hidden="true"><use href="#i-chev-r"></use></svg>' +
        '</button></li>';
      });
      html += '</ul>';
    } else {
      html += '<div class="empty"><p class="empty-big">' + (all.length ? '조건에 맞는 곡이 없어요' : '아직 곡이 없어요') + '</p>' +
        '<p class="muted small">' + (all.length ? (q ? '검색어를 바꾸거나 다른 상태를 눌러 보세요.' : '다른 칸을 눌러 보세요.') : '아래 [곡 추가]로 첫 곡을 넣어 보세요.') + '</p></div>';
    }
    box.innerHTML = html;

    $all('.chip[data-f]', box).forEach(function (b) {
      b.addEventListener('click', function () { state.filter = b.getAttribute('data-f'); renderListBody(); });
    });
    $all('.song-row', box).forEach(function (b) {
      b.addEventListener('click', function () { nav('#/song/' + encodeURIComponent(b.getAttribute('data-id'))); });
    });
  }

  function renderStorageLine() {
    var el = document.getElementById('storageLine');
    if (!el) return;
    var lineT = 0, pageT = 0;
    state.songs.forEach(function (s) {
      var c = sheetCountOf(s);
      if (!c) return;
      if (sheetUnitOf(s) === '줄') lineT += c; else pageT += c;
    });
    var sheetText = [lineT ? lineT + '줄' : '', pageT ? pageT + '장' : ''].filter(Boolean).join(' · ') || '없음';
    var base = '곡 ' + state.songs.length + '개 · 악보 ' + sheetText + ' · 내가 올린 악보와 메모는 이 기기 브라우저에만 저장돼요';
    if (navigator.storage && navigator.storage.estimate) {
      navigator.storage.estimate().then(function (est) {
        var used = est && est.usage ? est.usage : 0;
        var size = used >= 1048576 ? (used / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(used / 1024)) + ' KB';
        el.textContent = base + ' (저장 공간 ' + size + ' 사용)';
      }).catch(function () { el.textContent = base; });
    } else {
      el.textContent = base;
    }
  }

  /* ============================================================
     백업 (JSON 내보내기 / 가져오기)
     ============================================================ */
  function blobToDataURL(blob) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () { resolve(String(fr.result || '')); };
      fr.onerror = function () { reject(fr.error || new Error('파일을 읽지 못했어요')); };
      fr.readAsDataURL(blob);
    });
  }
  function dataURLToBlob(dataUrl) {
    var parts = String(dataUrl || '').split(',');
    var head = parts[0] || '', body = parts[1] || '';
    var m = head.match(/data:([^;]+)/);
    var mime = m ? m[1] : 'application/octet-stream';
    var bin = atob(body);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }
  function downloadBlob(blob, filename) {
    var a = document.createElement('a');
    var url = URL.createObjectURL(blob);
    a.href = url; a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 800);
  }
  function exportBackup() {
    toast('백업 파일을 만드는 중…', true);
    var out = { app: 'bass-practice', version: 1, exportedAt: new Date().toISOString(), songs: [] };
    var songs = sortedSongs();
    var chain = Promise.resolve();
    songs.forEach(function (s) {
      chain = chain.then(function () {
        var item = JSON.parse(JSON.stringify(s));
        item.sheets = [];
        var c2 = Promise.resolve();
        (s.sheetIds || []).forEach(function (id) {
          var rec = state.sheets[id];
          if (!rec || !rec.blob) return;
          c2 = c2.then(function () {
            return blobToDataURL(rec.blob).then(function (durl) {
              item.sheets.push({ id: rec.id, name: rec.name || '', type: rec.type || '', dataUrl: durl });
            });
          });
        });
        return c2.then(function () { out.songs.push(item); });
      });
    });
    chain.then(function () {
      var blob = new Blob([JSON.stringify(out)], { type: 'application/json' });
      downloadBlob(blob, 'bass-practice-backup-' + ymd(new Date()) + '.json');
      toast('백업 파일을 내려받았어요 (' + out.songs.length + '곡)');
    }).catch(function (err) {
      toast('백업을 만들지 못했어요: ' + (err && err.message || err));
    });
  }

  function importBackup(file) {
    var fr = new FileReader();
    fr.onload = function () {
      var data = null;
      try { data = JSON.parse(String(fr.result || '')); } catch (e) { data = null; }
      if (!data || !Array.isArray(data.songs)) { toast('백업 파일 형식이 맞지 않아요.'); return; }
      var replace = confirm('확인 = 지금 곡·악보를 백업 내용으로 바꿔요.\n취소 = 지금 목록에 백업 곡을 더해요 (같은 곡 ID는 덮어씀).');
      runImport(data.songs, replace).then(function (n) {
        renderList();
        toast('백업에서 ' + n + '곡을 가져왔어요.');
      }).catch(function (err) {
        toast('백업을 가져오지 못했어요: ' + (err && err.message || err));
      });
    };
    fr.onerror = function () { toast('파일을 읽지 못했어요.'); };
    fr.readAsText(file);
  }

  function runImport(rawSongs, replace) {
    var songs = rawSongs.map(normalizeSong);
    return openDB().then(function () {
      var chain = Promise.resolve();
      if (replace) {
        chain = chain.then(function () { return Promise.all([idbClear(ST_SONGS), idbClear(ST_SHEETS)]); }).then(function () {
          Object.keys(state.urls).forEach(function (id) { try { URL.revokeObjectURL(state.urls[id]); } catch (e) { } });
          state.songs = []; state.sheets = {}; state.urls = {};
        });
      }
      songs.forEach(function (s) {
        chain = chain.then(function () {
          var raw = rawSongs.filter(function (r) { return r && r.id === s.id; })[0] || {};
          var impSheets = Array.isArray(raw.sheets) ? raw.sheets : [];
          var ids = [];
          var c2 = Promise.resolve();
          impSheets.forEach(function (sh) {
            if (!sh || !sh.dataUrl) return;
            c2 = c2.then(function () {
              var blob = dataURLToBlob(sh.dataUrl);
              var rec = { id: sh.id || uid(), songId: s.id, name: sh.name || 'sheet', type: sh.type || blob.type || 'image/*', blob: blob };
              return idbPut(ST_SHEETS, rec).then(function () {
                state.sheets[rec.id] = rec;
                ids.push(rec.id);
              });
            });
          });
          return c2.then(function () {
            s.sheetIds = ids;
            var idx = -1;
            for (var i = 0; i < state.songs.length; i++) if (state.songs[i].id === s.id) idx = i;
            if (idx >= 0) state.songs[idx] = s; else state.songs.push(s);
            return idbPut(ST_SONGS, JSON.parse(JSON.stringify(s)));
          });
        });
      });
      return chain.then(function () { return songs.length; });
    });
  }

  /* ============================================================
     YouTube IFrame Player API
     ============================================================ */
  var ytApiPromise = null;
  function loadYTApi() {
    if (window.YT && window.YT.Player) return Promise.resolve();
    if (ytApiPromise) return ytApiPromise;
    ytApiPromise = new Promise(function (resolve, reject) {
      var done = false;
      var timer = setTimeout(function () {
        if (done) return;
        done = true; ytApiPromise = null;
        reject(new Error('YouTube 플레이어를 불러오는 데 너무 오래 걸려요.'));
      }, 15000);
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (typeof prev === 'function') { try { prev(); } catch (e) { } }
        if (done) return;
        done = true; clearTimeout(timer); resolve();
      };
      var tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = function () {
        if (done) return;
        done = true; clearTimeout(timer); ytApiPromise = null;
        reject(new Error('YouTube 플레이어 스크립트를 불러오지 못했어요.'));
      };
      document.head.appendChild(tag);
    });
    return ytApiPromise;
  }

  function destroyPlayer() {
    if (state.player) {
      try { state.player.destroy(); } catch (e) { }
    }
    state.player = null;
    state.playerReady = false;
    state.playerVideoId = null;
    state.playerError = null;
    state.playerState = -1;
    state.duration = 0;
    state.current = 0;
  }

  function showPlayerCover(html) {
    var cov = document.getElementById('playerCover');
    if (!cov) return;
    cov.innerHTML = html;
    cov.hidden = false;
  }
  function hidePlayerCover() {
    var cov = document.getElementById('playerCover');
    if (cov) { cov.hidden = true; cov.innerHTML = ''; }
  }

  function createPlayer(song) {
    destroyPlayer();
    state.playerVideoId = song.youtubeId;
    loadYTApi().then(function () {
      if (state.route.view !== 'song' || state.route.id !== song.id) return;
      var el = document.getElementById('yt-player');
      if (!el || !el.isConnected) return;
      hidePlayerCover();
      state.player = new window.YT.Player(el, {
        width: '100%',
        height: '100%',
        videoId: song.youtubeId,
        playerVars: { rel: 0, playsinline: 1, modestbranding: 1, iv_load_policy: 3, controls: 1, fs: 1 },
        events: {
          onReady: onPlayerReady,
          onStateChange: onPlayerStateChange,
          onError: onPlayerError
        }
      });
    }).catch(function (err) {
      if (state.route.view !== 'song' || state.route.id !== song.id) return;
      showPlayerCover(
        '<p>' + esc(err && err.message || 'YouTube 플레이어를 불러오지 못했어요.') + '</p>' +
        '<p class="small muted">인터넷 연결을 확인하거나, YouTube에서 직접 열어 재생해 주세요.</p>'
      );
    });
  }

  function onPlayerReady() {
    state.playerReady = true;
    state.playerError = null;
    hidePlayerCover();
    try {
      state.duration = state.player.getDuration() || 0;
      if (state.rate !== 1) state.player.setPlaybackRate(state.rate);
    } catch (e) { }
    updateTransportUI();
    updateSyncUI();
  }
  function onPlayerStateChange(e) {
    state.playerState = e && typeof e.data === 'number' ? e.data : -1;
    try { if (state.player && state.duration === 0) state.duration = state.player.getDuration() || 0; } catch (err) { }
    updateTransportUI();
  }
  function onPlayerError(e) {
    var code = e && e.data;
    state.playerError = code;
    var song = getSong(state.route.id);
    var vid = song && song.youtubeId;
    var msg = '';
    if (code === 2) msg = '영상 주소가 올바르지 않아요. 곡 편집에서 YouTube 주소를 확인해 주세요.';
    else if (code === 5) msg = '이 브라우저에서는 이 영상을 재생할 수 없어요.';
    else if (code === 100) msg = '영상을 찾을 수 없어요. 비공개이거나 삭제된 영상이에요.';
    else if (code === 101 || code === 150) msg = '이 영상은 다른 사이트에 퍼가기가 막혀 있어요. YouTube에서 바로 열어 주세요.';
    else msg = '영상을 재생하지 못했어요. (오류 ' + code + ')';
    showPlayerCover(
      '<p>' + esc(msg) + '</p>' +
      (vid ? '<a href="https://www.youtube.com/watch?v=' + encodeURIComponent(vid) + '" target="_blank" rel="noopener">YouTube에서 열기 ↗</a>' : '')
    );
  }

  function isPlayingState() { return state.playerState === 1 || state.playerState === 3; }

  function togglePlay() {
    var song = getSong(state.route.id);
    if (!song) return;
    if (!song.youtubeId) { toast('YouTube 주소가 없어요. 곡 편집에서 넣어 주세요.'); return; }
    if (state.playerError) { toast('이 영상은 여기서 재생할 수 없어요. YouTube에서 열어 주세요.'); return; }
    if (!state.playerReady || !state.player) { toast('플레이어를 불러오는 중이에요…'); return; }
    if (isPlayingState()) {
      try { state.player.pauseVideo(); } catch (e) { }
      return;
    }
    var t = 0;
    try { t = state.player.getCurrentTime() || 0; } catch (e) { }
    var lp = state.loop;
    if (lp.on && lp.a != null && lp.b != null && lp.b > lp.a) {
      if (t < lp.a - 0.2 || t >= lp.b - 0.05) { try { state.player.seekTo(lp.a, true); } catch (e) { } }
    } else if (t < 0.4 && (song.startOffset || 0) > 0) {
      try { state.player.seekTo(song.startOffset, true); } catch (e) { }
    }
    state.manualHold = false;
    try { state.player.playVideo(); } catch (e) { }
  }

  function seekTo(t) {
    var d = state.duration || 0;
    if (d > 0) t = clamp(t, 0, d - 0.05);
    state.current = Math.max(0, t);
    state.manualHold = false;
    state.lastAutoTarget = null;
    state.seekGuard = { until: Date.now() + 1000, target: state.current };
    if (state.playerReady && state.player) {
      try { state.player.seekTo(t, true); } catch (e) { }
    }
    var tc = document.getElementById('tCur');
    if (tc) tc.textContent = fmtTime(state.current);
    // 이동한 위치의 악보로 즉시 따라갑니다.
    var song = getSong(state.route.id);
    if (song) syncPageNow(song);
    updateSyncUI();
  }
  function seekBy(d) {
    if (!state.playerReady) { toast('플레이어를 불러오는 중이에요…'); return; }
    seekTo((state.current || 0) + d);
  }
  function setRate(r) {
    state.rate = r;
    if (state.playerReady && state.player) {
      try { state.player.setPlaybackRate(r); } catch (e) { }
    }
    $all('[data-rate]').forEach(function (b) {
      b.classList.toggle('on', parseFloat(b.getAttribute('data-rate')) === r);
    });
    updateMetroUI();
  }

  function updateTransportUI() {
    var playing = isPlayingState();
    var bp = document.getElementById('btnPlay'), mp = document.getElementById('mPlay');
    if (bp) bp.classList.toggle('is-playing', playing);
    if (mp) mp.classList.toggle('is-playing', playing);
    var sb = document.getElementById('seekBar');
    if (sb && !state.seeking) { sb.max = String(Math.max(1, state.duration || 0)); sb.value = String(Math.min(state.current || 0, state.duration || 1)); }
    var tc = document.getElementById('tCur'); if (tc) tc.textContent = fmtTime(state.current || 0);
    var td = document.getElementById('tDur'); if (td) td.textContent = fmtTime(state.duration || 0);
  }

  /* ---------- A-B 구간 반복 ---------- */
  function updateLoopUI() {
    var a = document.getElementById('btnA'), b = document.getElementById('btnB');
    if (!a || !b) return;
    var l = document.getElementById('btnLoop'), c = document.getElementById('btnLoopClear'), info = document.getElementById('loopInfo');
    a.classList.toggle('set', state.loop.a != null);
    b.classList.toggle('set', state.loop.b != null);
    if (l) { l.classList.toggle('on', !!state.loop.on); l.setAttribute('aria-pressed', state.loop.on ? 'true' : 'false'); }
    a.textContent = state.loop.a != null ? ('A ' + fmtTime(state.loop.a)) : 'A 지점';
    b.textContent = state.loop.b != null ? ('B ' + fmtTime(state.loop.b)) : 'B 지점';
    if (c) c.disabled = state.loop.a == null && state.loop.b == null;
    if (info) {
      if (state.loop.a != null && state.loop.b != null && state.loop.b > state.loop.a) {
        info.textContent = 'A ' + fmtTime(state.loop.a) + ' → B ' + fmtTime(state.loop.b) + ' (' + (state.loop.b - state.loop.a).toFixed(1) + '초) · ' + (state.loop.on ? '반복 켜짐' : '반복 꺼짐');
      } else if (state.loop.a != null) {
        info.textContent = 'A 지점을 찍었어요. 끝 지점에서 B 지점을 눌러 주세요.';
      } else if (state.loop.b != null) {
        info.textContent = 'B 지점을 찍었어요. 시작 지점에서 A 지점을 눌러 주세요.';
      } else {
        info.textContent = 'A · B 지점을 재생 중에 찍으면 그 구간만 반복해요.';
      }
    }
  }
  function setLoopPoint(which) {
    if (!state.playerReady) { toast('플레이어를 불러오는 중이에요…'); return; }
    var t = Math.round((state.current || 0) * 100) / 100;
    if (which === 'b' && state.loop.a != null && t <= state.loop.a + 0.3) {
      toast('B 지점은 A 지점보다 뒤여야 해요.');
      return;
    }
    state.loop[which] = t;
    if (state.loop.a != null && state.loop.b != null && state.loop.b <= state.loop.a + 0.3) {
      state.loop.b = null;
      toast('A 지점이 B보다 뒤라서 B 지점을 지웠어요. 다시 찍어 주세요.');
    }
    if (state.loop.a != null && state.loop.b != null) state.loop.on = true;
    updateLoopUI();
  }
  function clearLoop() {
    state.loop.a = null; state.loop.b = null; state.loop.on = true;
    updateLoopUI();
  }

  /* ============================================================
     연습 화면
     ============================================================ */
  function renderPractice(song) {
    document.title = song.title + ' · 베이스 연습실';
    state.page = 0; state.manualHold = false; state.lastAutoTarget = null; state.lastStatusText = '';
    state.seekGuard = null;
    state.loop = { a: null, b: null, on: true, guard: 0 };
    state.rate = 1; state.duration = 0; state.current = 0; state.seeking = false;
    state.playerReady = false; state.playerError = null; state.playerState = -1;
    state.metro.bpm = song.bpm || 100;
    state.metro.linkRate = false;

    var app = document.getElementById('app');
    app.innerHTML = practiceHTML(song);
    bindPractice(song);
    renderSheetCard();
    updateTransportUI();
    updateLoopUI();
    updateMetroUI();
    startTick();

    if (song.youtubeId) createPlayer(song);
    else showPlayerCover(
      '<p>YouTube 주소가 아직 없어요.</p>' +
      '<p class="small muted">곡 편집에서 영상 URL을 붙여 넣으면 여기서 바로 재생할 수 있어요.</p>' +
      '<a href="#/edit/' + encodeURIComponent(song.id) + '">곡 편집에서 주소 넣기</a>'
    );
  }

  function practiceHTML(s) {
    var rateBtns = RATES.map(function (r) {
      return '<button type="button" class="seg-btn' + (r === 1 ? ' on' : '') + '" data-rate="' + r + '">' + r + 'x</button>';
    }).join('');
    return '' +
    '<div class="practice-page">' +
      '<header class="topbar">' +
        '<a class="back" href="#/"><svg class="ic" aria-hidden="true"><use href="#i-chev-l"></use></svg>곡 목록</a>' +
        '<a class="icon-btn" href="#/edit/' + encodeURIComponent(s.id) + '" aria-label="곡 정보 편집"><svg class="ic" aria-hidden="true"><use href="#i-pencil"></use></svg></a>' +
      '</header>' +
      '<div class="song-head">' +
        '<div class="sh-text"><p class="artist">' + esc(s.artist || '아티스트 미입력') + '</p><h1>' + esc(s.title) + '</h1></div>' +
        '<div class="sh-meta">' +
          '<span class="bpm-chip"><strong id="headBpm">' + esc(s.bpm) + '</strong> BPM</span>' +
          '<span class="status-badge ' + (s.status === 'learned' ? 'learned' : 'learning') + '"><i></i>' + (s.status === 'learned' ? '배운 곡' : '배우는 중') + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="practice-grid">' +
        '<div class="col-left">' +
          '<section class="card player-card">' +
            '<div class="player-wrap"><div id="yt-player"></div><div class="player-cover" id="playerCover" hidden></div></div>' +
            '<div class="timeline">' +
              '<span class="t" id="tCur">0:00</span>' +
              '<input type="range" id="seekBar" class="seek" min="0" max="100" step="0.1" value="0" aria-label="재생 위치">' +
              '<span class="t" id="tDur">0:00</span>' +
            '</div>' +
            '<div class="transport">' +
              '<button type="button" class="tbtn" id="btnBack10" aria-label="10초 뒤로">−10초</button>' +
              '<button type="button" class="tbtn play" id="btnPlay" aria-label="재생"><svg class="ic ic-play" aria-hidden="true"><use href="#i-play"></use></svg><svg class="ic ic-pause" aria-hidden="true"><use href="#i-pause"></use></svg></button>' +
              '<button type="button" class="tbtn" id="btnFwd10" aria-label="10초 앞으로">+10초</button>' +
            '</div>' +
            '<div class="block-label">재생 속도</div>' +
            '<div class="seg speed-seg" role="group" aria-label="재생 속도">' + rateBtns + '</div>' +
            '<div class="block-label">구간 반복 (A-B)</div>' +
            '<div class="loop-row">' +
              '<button type="button" class="abtn" id="btnA">A 지점</button>' +
              '<button type="button" class="abtn" id="btnB">B 지점</button>' +
              '<button type="button" class="abtn toggle on" id="btnLoop" aria-pressed="true"><svg class="ic" aria-hidden="true"><use href="#i-loop"></use></svg>반복</button>' +
              '<button type="button" class="abtn ghost" id="btnLoopClear" disabled>지우기</button>' +
            '</div>' +
            '<p class="loop-info" id="loopInfo"></p>' +
          '</section>' +
          '<section class="card metro-card" id="metroCard">' +
            '<div class="cardhead"><h2>메트로놈</h2></div>' +
            '<div class="tempo">' +
              '<button type="button" class="rnd" id="bpmDown" aria-label="1 BPM 느리게">−</button>' +
              '<div class="bpm-val"><strong id="bpmNow">' + esc(state.metro.bpm) + '</strong><span>BPM</span></div>' +
              '<button type="button" class="rnd" id="bpmUp" aria-label="1 BPM 빠르게">+</button>' +
            '</div>' +
            '<div class="beats" id="beats" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
            '<button type="button" class="btn key full" id="metroBtn"><svg class="ic" aria-hidden="true"><use href="#i-play"></use></svg><span>시작</span></button>' +
            '<label class="switch"><input type="checkbox" id="linkRate"><span class="track"></span><span class="lbl">YouTube 재생 속도와 연동</span></label>' +
            '<p class="hint" id="metroHint"></p>' +
          '</section>' +
        '</div>' +
        '<div class="col-right">' +
          '<section class="card sheet-card" id="sheetCard"></section>' +
        '</div>' +
      '</div>' +
      '<div class="mobile-bar">' +
        '<button type="button" class="mbtn" id="mPrev" aria-label="이전 칸"><svg class="ic" aria-hidden="true"><use href="#i-chev-l"></use></svg></button>' +
        '<button type="button" class="mbtn" id="mBack10" aria-label="10초 뒤로">−10</button>' +
        '<button type="button" class="mbtn play" id="mPlay" aria-label="재생"><svg class="ic ic-play" aria-hidden="true"><use href="#i-play"></use></svg><svg class="ic ic-pause" aria-hidden="true"><use href="#i-pause"></use></svg></button>' +
        '<button type="button" class="mbtn" id="mFwd10" aria-label="10초 앞으로">+10</button>' +
        '<button type="button" class="mbtn" id="mNext" aria-label="다음 칸"><svg class="ic" aria-hidden="true"><use href="#i-chev-r"></use></svg></button>' +
      '</div>' +
    '</div>';
  }

  function bindPractice(song) {
    document.getElementById('btnPlay').addEventListener('click', togglePlay);
    document.getElementById('mPlay').addEventListener('click', togglePlay);
    document.getElementById('btnBack10').addEventListener('click', function () { seekBy(-10); });
    document.getElementById('btnFwd10').addEventListener('click', function () { seekBy(10); });
    document.getElementById('mBack10').addEventListener('click', function () { seekBy(-10); });
    document.getElementById('mFwd10').addEventListener('click', function () { seekBy(10); });
    document.getElementById('mPrev').addEventListener('click', function () { stepBy(-1); });
    document.getElementById('mNext').addEventListener('click', function () { stepBy(1); });

    $all('[data-rate]').forEach(function (b) {
      b.addEventListener('click', function () { setRate(parseFloat(b.getAttribute('data-rate')) || 1); });
    });

    document.getElementById('btnA').addEventListener('click', function () { setLoopPoint('a'); });
    document.getElementById('btnB').addEventListener('click', function () { setLoopPoint('b'); });
    document.getElementById('btnLoop').addEventListener('click', function () {
      state.loop.on = !state.loop.on;
      updateLoopUI();
    });
    document.getElementById('btnLoopClear').addEventListener('click', clearLoop);

    var sb = document.getElementById('seekBar');
    sb.addEventListener('input', function () {
      state.seeking = true;
      var tc = document.getElementById('tCur');
      if (tc) tc.textContent = fmtTime(parseFloat(sb.value) || 0);
    });
    sb.addEventListener('change', function () {
      var v = parseFloat(sb.value) || 0;
      state.seeking = false;
      seekTo(v);
    });
    sb.addEventListener('pointercancel', function () { state.seeking = false; });

    // 메트로놈
    var bpmDown = document.getElementById('bpmDown'), bpmUp = document.getElementById('bpmUp');
    holdRepeat(bpmDown, function () { changeBpm(-1); });
    holdRepeat(bpmUp, function () { changeBpm(1); });
    document.getElementById('metroBtn').addEventListener('click', function () {
      if (state.metro.on) stopMetro(); else startMetro();
    });
    var lr = document.getElementById('linkRate');
    lr.addEventListener('change', function () {
      state.metro.linkRate = lr.checked;
      updateMetroUI();
    });
  }

  function holdRepeat(btn, fn) {
    if (!btn) return;
    var t1 = 0, t2 = 0;
    function stop() { clearTimeout(t1); clearInterval(t2); t1 = 0; t2 = 0; }
    btn.addEventListener('pointerdown', function () {
      fn();
      stop();
      t1 = setTimeout(function () { t2 = setInterval(fn, 110); }, 420);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { btn.addEventListener(ev, stop); });
    btn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
  }

  /* ---------- 틱: 재생 시간 · A-B 반복 · 자동 넘기기 ---------- */
  function startTick() {
    stopTick();
    state.tickTimer = setInterval(tick, 100);
  }
  function stopTick() {
    if (state.tickTimer) { clearInterval(state.tickTimer); state.tickTimer = 0; }
  }

  function tick() {
    if (state.route.view !== 'song') return;
    var song = getSong(state.route.id);
    if (!song) return;
    var p = state.player;
    if (!state.playerReady || !p) return;

    var t = 0, d = 0;
    try { t = p.getCurrentTime() || 0; } catch (e) { }
    try { d = p.getDuration() || 0; } catch (e) { }
    if (d > 0) state.duration = d;
    // 큰 이동 직후 유튜브가 아직 옛 위치를 돌려주면 이동한 위치를 유지합니다 (깜박임 방지)
    var sg = state.seekGuard;
    if (sg) {
      if (Date.now() < sg.until && Math.abs(t - sg.target) > 1.5) t = sg.target;
      else state.seekGuard = null;
    }
    state.current = t;

    // A-B 구간 반복
    var lp = state.loop;
    if (lp.on && lp.a != null && lp.b != null && lp.b > lp.a && isPlayingState()) {
      var now = Date.now();
      if (now > lp.guard && t >= lp.b - 0.05) {
        lp.guard = now + 450;
        try { p.seekTo(lp.a, true); } catch (e) { }
        state.current = lp.a;
      }
    }

    // 시간 표시 · 진행바
    if (!state.seeking) {
      var sb = document.getElementById('seekBar');
      if (sb) {
        var max = Math.max(1, state.duration);
        if (sb.max !== String(max)) sb.max = String(max);
        sb.value = String(Math.min(state.current, max));
      }
      var tc = document.getElementById('tCur'); if (tc) tc.textContent = fmtTime(state.current);
      var td = document.getElementById('tDur'); if (td && state.duration > 0) td.textContent = fmtTime(state.duration);
    }

    // 자동 넘기기 (자동 따라가기)
    var sheets = getSheets(song);
    var steps = stepCount(sheets);
    if (song.autoAdvance && steps > 1) {
      var target = autoTarget(song, steps, state.current, state.duration);
      if (target != null) {
        if (state.manualHold) {
          if (state.lastAutoTarget !== null && target !== state.lastAutoTarget) {
            state.manualHold = false;
            state.lastAutoTarget = target;
            if (target !== state.page) { state.page = target; updateSheetView(); }
          }
        } else {
          if (target !== state.page) { state.page = target; updateSheetView(); }
          state.lastAutoTarget = target;
        }
      }
    }
    refreshAutoStatus(song, steps);
  }

  /* 지금 재생 위치에 해당하는 악보 칸으로 즉시 이동 (10초 이동·진행바 이동 시) */
  function syncPageNow(song) {
    if (!song || !song.autoAdvance) return;
    var sheets = getSheets(song);
    var steps = stepCount(sheets);
    if (steps <= 1) return;
    var target = autoTarget(song, steps, state.current, state.duration);
    if (target == null) return;
    state.manualHold = false;
    state.lastAutoTarget = target;
    if (target !== state.page) { state.page = target; updateSheetView(); }
    else refreshAutoStatus(song, steps);
  }

  function equalThresholds(song, steps, duration) {
    if (!duration || duration <= 1) return null;
    var start = clamp(song.startOffset || 0, 0, Math.max(0, duration - 0.5));
    var span = Math.max(0.5, duration - start);
    var arr = [];
    for (var k = 0; k < steps; k++) arr.push(start + span * k / steps);
    return arr;
  }

  /* t: 유튜브 현재 재생 시간(초). syncAdjust > 0 이면 악보 넘김을 그만큼 늦춥니다. */
  function autoTarget(song, steps, t, duration) {
    var adj = Number(song.syncAdjust) || 0;
    var tt = t - adj;
    if (song.syncMode === 'taps') {
      var mode = lineMode();
      var target = 0;
      for (var k = 0; k < steps - 1; k++) {
        var b = tapBoundary(song, k, mode);
        if (typeof b === 'number' && isFinite(b) && tt >= b) target = k + 1;
      }
      return target;
    }
    var th = equalThresholds(song, steps, duration);
    if (!th) return null;
    var r = 0;
    for (var i = 0; i < th.length; i++) { if (tt >= th[i]) r = i; }
    return r;
  }

  function autoStatusText(song, steps) {
    if (!song.autoAdvance) return '꺼짐 · 직접 넘겨요';
    var sheets = getSheets(song);
    var n = sheets.length;
    var mode = lineMode();
    if (steps <= 1) return n ? ('악보 ' + n + sheetUnitOf(song)) : '악보 없음';
    if (song.syncMode === 'equal') {
      if (!equalThresholds(song, steps, state.duration)) return '영상 정보 불러오는 중…';
    } else {
      var rec = 0;
      for (var k = 0; k < steps - 1; k++) if (typeof tapBoundary(song, k, mode) === 'number') rec++;
      if (!rec) return '탭을 찍으면 넘어가요';
    }
    var lbl = stepLabel(state.page, mode, n, sheetUnitOf(song));
    if (state.playerState === 2) return '일시정지 · 재생하면 이어서 따라가요 (' + lbl + ')';
    return '따라가는 중 · ' + lbl;
  }

  function refreshAutoStatus(song, steps) {
    var st = document.getElementById('autoStatus');
    if (!st) return;
    var txt = autoStatusText(song, steps);
    if (txt !== state.lastStatusText) { state.lastStatusText = txt; st.textContent = txt; }
  }

  /* ---------- 악보 카드 ---------- */
  function renderSheetCard() {
    var song = getSong(state.route.id);
    var card = document.getElementById('sheetCard');
    if (!song || !card) return;
    var sheets = getSheets(song);
    var n = sheets.length;

    if (!n) {
      card.innerHTML =
        '<div class="cardhead"><h2>악보 <span class="count">0장</span></h2></div>' +
        '<div class="sheet-empty">' +
          '<p class="empty-big">아직 악보가 없어요</p>' +
          '<p class="muted small">악보 사진이나 캡처를 여러 장 한 번에 올려 보세요.<br>이 기기 브라우저(IndexedDB)에만 저장되고, 서버로는 보내지 않아요.</p>' +
          '<label class="btn key"><svg class="ic" aria-hidden="true"><use href="#i-plus"></use></svg>악보 이미지 올리기<input type="file" id="quickSheetFile" accept="image/*" multiple hidden></label>' +
        '</div>';
      var qf0 = document.getElementById('quickSheetFile');
      qf0.addEventListener('change', function () {
        addSheetFiles(song, qf0.files);
        qf0.value = '';
      });
      return;
    }

    var mode = lineMode();
    var unit = sheetUnitOf(song);
    var steps = stepCount(sheets, mode);
    state.page = clamp(state.page, 0, steps - 1);

    card.innerHTML =
      '<div class="cardhead">' +
        '<h2>악보 <span class="count">' + n + unit + '</span></h2>' +
        '<div class="seg view-seg" role="group" aria-label="악보 줄 수 보기">' +
          '<button type="button" class="seg-btn' + (mode === 'single' ? ' on' : '') + '" data-view="single" aria-pressed="' + (mode === 'single') + '">1줄</button>' +
          '<button type="button" class="seg-btn' + (mode === 'double' ? ' on' : '') + '" data-view="double" aria-pressed="' + (mode === 'double') + '">2줄</button>' +
        '</div>' +
      '</div>' +
      '<div class="sheetview' + (mode === 'double' ? ' double' : '') + '" id="sheetView">' +
        '<button type="button" class="sheetbtn" id="sheetBtn0" aria-label="악보 크게 보기"><img id="sheetImg0" draggable="false" alt=""></button>' +
        '<button type="button" class="sheetbtn" id="sheetBtn1" aria-label="악보 크게 보기" hidden><img id="sheetImg1" draggable="false" alt=""></button>' +
      '</div>' +
      '<div class="pager">' +
        '<button type="button" class="pgbtn" id="pgPrev"><svg class="ic" aria-hidden="true"><use href="#i-chev-l"></use></svg>이전</button>' +
        '<span class="pgind" id="pgInd">' + stepLabel(state.page, mode, n, unit) + '</span>' +
        '<button type="button" class="pgbtn" id="pgNext">다음<svg class="ic" aria-hidden="true"><use href="#i-chev-r"></use></svg></button>' +
      '</div>' +
      '<div class="sync-panel">' +
        '<div class="sync-top">' +
          '<label class="switch"><input type="checkbox" id="autoToggle"><span class="track"></span><span class="lbl">자동 넘기기</span></label>' +
          '<span class="sync-status" id="autoStatus"></span>' +
        '</div>' +
        '<div class="sync-row">' +
          '<label class="fld small">시작 오프셋(초)<input type="number" id="startOffset" inputmode="decimal" step="0.5" min="0" placeholder="0"></label>' +
          '<div class="fld small"><span class="fld-label">싱크 보정</span>' +
            '<div class="adj"><button type="button" class="adjbtn" id="adjMinus" aria-label="0.5초 앞당기기">−0.5초</button><span class="adjval" id="adjVal">0.0초</span><button type="button" class="adjbtn" id="adjPlus" aria-label="0.5초 늦추기">+0.5초</button></div>' +
          '</div>' +
        '</div>' +
        '<div class="sync-detail" id="syncDetail"></div>' +
      '</div>' +
      '<div class="sheet-manage">' +
        '<label class="btn ghost small"><svg class="ic" aria-hidden="true"><use href="#i-plus"></use></svg>악보 추가<input type="file" id="quickSheetFile" accept="image/*" multiple hidden></label>' +
        '<span class="muted small">순서 변경·삭제·교체는 곡 편집에서</span>' +
      '</div>';

    $all('[data-view]', card).forEach(function (b) {
      b.addEventListener('click', function () { setLineMode(b.getAttribute('data-view')); });
    });
    document.getElementById('pgPrev').addEventListener('click', function () { stepBy(-1); });
    document.getElementById('pgNext').addEventListener('click', function () { stepBy(1); });

    function zoomFromBtn(btn) {
      var idx = parseInt(btn.getAttribute('data-idx'), 10);
      var sh = getSheets(song)[idx];
      if (sh) openZoom(sh.url, '악보 ' + (idx + 1) + sheetUnitOf(song));
    }
    document.getElementById('sheetBtn0').addEventListener('click', function () { zoomFromBtn(this); });
    document.getElementById('sheetBtn1').addEventListener('click', function () { zoomFromBtn(this); });

    var autoTg = document.getElementById('autoToggle');
    autoTg.addEventListener('change', function () {
      song.autoAdvance = autoTg.checked;
      state.manualHold = false; state.lastAutoTarget = null;
      saveSong(song);
      updateSyncUI();
    });

    var offIn = document.getElementById('startOffset');
    offIn.value = song.startOffset ? String(song.startOffset) : '';
    offIn.addEventListener('input', function () {
      var v = parseFloat(offIn.value);
      song.startOffset = isFinite(v) && v > 0 ? Math.round(v * 100) / 100 : 0;
      state.manualHold = false; state.lastAutoTarget = null;
      saveSong(song);
      updateSyncUI();
    });

    document.getElementById('adjMinus').addEventListener('click', function () { bumpAdjust(song, -0.5); });
    document.getElementById('adjPlus').addEventListener('click', function () { bumpAdjust(song, 0.5); });

    var qf = document.getElementById('quickSheetFile');
    qf.addEventListener('change', function () {
      addSheetFiles(song, qf.files);
      qf.value = '';
    });

    // 좌우 스와이프로 넘기기
    var sv = document.getElementById('sheetView');
    var tX = 0, tY = 0, tTime = 0;
    sv.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      tX = e.touches[0].clientX; tY = e.touches[0].clientY; tTime = Date.now();
    }, { passive: true });
    sv.addEventListener('touchend', function (e) {
      if (e.changedTouches.length !== 1) return;
      var dx = e.changedTouches[0].clientX - tX, dy = e.changedTouches[0].clientY - tY;
      if (Date.now() - tTime > 600) return;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) stepBy(dx < 0 ? 1 : -1);
    }, { passive: true });

    updateSheetView();
  }

  // 1줄 / 2줄 보기 전환 — 선택은 이 기기 localStorage에 기억 (기본 2줄)
  function setLineMode(mode) {
    mode = mode === 'single' ? 'single' : 'double';
    var cur = lineMode();
    if (cur === mode) return;
    // 지금 보고 있던 첫 줄 위치를 그대로 유지
    var lineIdx = cur === 'double' ? state.page * 2 : state.page;
    state.lineMode = mode;
    try { localStorage.setItem(LS_LINE_MODE, mode === 'single' ? '1' : '2'); } catch (e) { }
    state.page = mode === 'double' ? Math.floor(lineIdx / 2) : lineIdx;
    state.manualHold = false; state.lastAutoTarget = null;
    updateSheetView();
  }

  function setSyncMode(song, mode) {
    mode = mode === 'taps' ? 'taps' : 'equal';
    if (song.syncMode === mode) return;
    song.syncMode = mode;
    state.manualHold = false; state.lastAutoTarget = null;
    saveSong(song);
    updateSyncUI();
  }

  function bumpAdjust(song, d) {
    var v = Math.round(((song.syncAdjust || 0) + d) * 10) / 10;
    song.syncAdjust = clamp(v, -15, 15);
    state.manualHold = false; state.lastAutoTarget = null;
    saveSong(song);
    updateSyncUI();
  }

  function stepBy(d) {
    var song = getSong(state.route.id);
    if (!song) return;
    var sheets = getSheets(song);
    if (!sheets.length) return;
    var steps = stepCount(sheets);
    var next = clamp(state.page + d, 0, steps - 1);
    if (next === state.page) return;
    state.page = next;
    state.manualHold = true;
    updateSheetView();
  }

  function updateSheetView() {
    var song = getSong(state.route.id);
    if (!song) return;
    var sheets = getSheets(song);
    var n = sheets.length;
    if (!n) return;
    var mode = lineMode();
    var unit = sheetUnitOf(song);
    var steps = stepCount(sheets, mode);
    state.page = clamp(state.page, 0, steps - 1);
    var view = document.getElementById('sheetView');
    if (!view) return;
    var dbl = mode === 'double';
    view.classList.toggle('double', dbl);
    var img0 = document.getElementById('sheetImg0'), img1 = document.getElementById('sheetImg1');
    var btn0 = document.getElementById('sheetBtn0'), btn1 = document.getElementById('sheetBtn1');
    if (!img0 || !btn0 || !img1 || !btn1) return;

    var i0, i1 = -1;
    if (dbl) { i0 = state.page * 2; i1 = i0 + 1 < n ? i0 + 1 : -1; } else { i0 = state.page; }
    img0.src = sheets[i0].url; img0.alt = '악보 ' + (i0 + 1) + unit; btn0.setAttribute('data-idx', String(i0)); btn0.hidden = false;
    if (i1 >= 0) {
      img1.src = sheets[i1].url; img1.alt = '악보 ' + (i1 + 1) + unit; btn1.setAttribute('data-idx', String(i1)); btn1.hidden = false;
    } else {
      btn1.hidden = true; img1.removeAttribute('src');
    }
    var ind = document.getElementById('pgInd');
    if (ind) ind.textContent = stepLabel(state.page, mode, n, unit);
    var pv = document.getElementById('pgPrev'), nx = document.getElementById('pgNext');
    if (pv) pv.disabled = state.page <= 0;
    if (nx) nx.disabled = state.page >= steps - 1;

    // 다음 칸 미리 불러오기
    var nextI0 = dbl ? (state.page + 1) * 2 : state.page + 1;
    if (sheets[nextI0]) { var im = new Image(); im.src = sheets[nextI0].url; }

    updateSyncUI();
  }

  function updateSyncUI() {
    var song = getSong(state.route.id);
    if (!song) return;
    var card = document.getElementById('sheetCard');
    if (!card) return;
    var sheets = getSheets(song);
    var n = sheets.length;
    var mode = lineMode();
    var steps = stepCount(sheets, mode);

    $all('[data-view]', card).forEach(function (b) {
      var on = b.getAttribute('data-view') === mode;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $all('[data-sync]', card).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-sync') === song.syncMode); });

    var tg = document.getElementById('autoToggle'); if (tg) tg.checked = !!song.autoAdvance;
    var av = document.getElementById('adjVal'); if (av) av.textContent = fmtAdj(song.syncAdjust);
    var so = document.getElementById('startOffset');
    if (so && document.activeElement !== so) so.value = song.startOffset ? String(song.startOffset) : '';
    var st = document.getElementById('autoStatus');
    if (st) { st.textContent = autoStatusText(song, steps); state.lastStatusText = st.textContent; }

    var det = document.getElementById('syncDetail');
    if (!det) return;

    if (song.syncMode === 'equal') {
      if (steps <= 1) {
        det.innerHTML = '<p class="hint">악보가 1칸이라 자동으로 넘길 칸이 없어요.</p>';
        return;
      }
      var th = equalThresholds(song, steps, state.duration);
      if (!th) {
        det.innerHTML = '<p class="hint">유튜브 영상 정보를 불러오면 곡 길이 기준으로 칸을 나눠 넘겨요. (영상이 준비되면 바로 계산돼요)</p>';
        return;
      }
      var start = th[0];
      var per = (state.duration - start) / steps;
      var unit2 = sheetUnitOf(song);
      det.innerHTML =
        '<p class="hint">곡 길이 <strong>' + fmtTime(state.duration) + '</strong> · 시작 <strong>' + fmtTime(start) + '</strong>부터 ' + steps + '칸(' + (mode === 'double' ? '2' : '1') + unit2 + '씩)을 약 <strong>' + fmtTime(per) + '</strong>씩 나눠 넘겨요.</p>' +
        '<div class="th-chips">' + th.map(function (t, i) {
          return '<span class="th-chip' + (i === state.page ? ' on' : '') + '">' + stepLineText(i, mode, n) + unit2 + ' ' + fmtTime(t) + '</span>';
        }).join('') + '</div>';
      return;
    }

    // 직접 탭 (Sync tap) — 줄 경계 시각(tapsLine)에 저장하고 현재 보기 방식에 맞춰 읽음
    var unit3 = sheetUnitOf(song);
    var total = Math.max(0, steps - 1);
    var rec = 0, chips = '';
    for (var k = 0; k < total; k++) {
      var b = tapBoundary(song, k, mode);
      if (typeof b === 'number' && isFinite(b)) {
        rec++;
        chips += '<span class="th-chip' + (k + 1 === state.page ? ' on' : '') + '">' + stepLineText(k, mode, n) + '→' + stepLineText(k + 1, mode, n) + unit3 + ' ' + fmtTime(b) + '</span>';
      }
    }
    det.innerHTML =
      '<p class="hint">재생하면서 지금 칸이 끝나는 순간 아래 버튼을 누르면, 그 시각이 다음 칸으로 넘어가는 지점으로 기록돼요.</p>' +
      (total > 0
        ? '<button type="button" class="btn key full tapbtn" id="tapBtn"><svg class="ic" aria-hidden="true"><use href="#i-tap"></use></svg>싱크 탭 · 지금 ' + stepLineText(state.page, mode, n) + unit3 + ' 끝</button>'
        : '') +
      '<div class="tap-row">' +
        '<span class="muted small">기록 ' + rec + ' / ' + total + '칸</span>' +
        '<button type="button" class="btn ghost small" id="tapUndo"' + (rec ? '' : ' disabled') + '>마지막 탭 취소</button>' +
        '<button type="button" class="btn ghost small" id="tapReset"' + (rec ? '' : ' disabled') + '>초기화</button>' +
      '</div>' +
      (chips ? '<div class="th-chips">' + chips + '</div>' : '');

    var tapBtn = document.getElementById('tapBtn');
    if (tapBtn) tapBtn.addEventListener('click', function () { recordTap(song, steps); });
    var undo = document.getElementById('tapUndo');
    if (undo) undo.addEventListener('click', function () { undoLastTap(song, steps); });
    var reset = document.getElementById('tapReset');
    if (reset) reset.addEventListener('click', function () {
      song.tapsLine = [];
      state.manualHold = false; state.lastAutoTarget = null;
      saveSong(song);
      updateSyncUI();
    });
  }

  function recordTap(song, steps) {
    var page = state.page;
    if (page >= steps - 1) { toast('마지막 칸이에요. 앞 칸에서 눌러 주세요.'); return; }
    var mode = lineMode();
    var n = getSheets(song).length;
    var t = Math.round((state.current || 0) * 100) / 100;
    if (t < 0) t = 0;
    if (!Array.isArray(song.tapsLine)) song.tapsLine = [];
    while (song.tapsLine.length < Math.max(0, n - 1)) song.tapsLine.push(null);
    song.tapsLine[mode === 'double' ? page * 2 + 1 : page] = t;
    state.manualHold = false; state.lastAutoTarget = null;
    saveSong(song);
    toast(stepLineText(page, mode, n) + sheetUnitOf(song) + ' 끝 → ' + fmtTime(t) + ' 기록');
    updateSyncUI();
  }
  function undoLastTap(song, steps) {
    var mode = lineMode();
    for (var k = steps - 2; k >= 0; k--) {
      if (typeof tapBoundary(song, k, mode) === 'number') {
        song.tapsLine[mode === 'double' ? k * 2 + 1 : k] = null;
        break;
      }
    }
    state.manualHold = false; state.lastAutoTarget = null;
    saveSong(song);
    updateSyncUI();
  }

  /* ---------- 악보 파일 추가 ---------- */
  function addSheetFiles(song, fileList) {
    var files = Array.prototype.slice.call(fileList || []);
    if (!files.length) return;
    toast('악보 사진을 저장하는 중…', true);
    var added = 0, skipped = 0;
    var chain = Promise.resolve();
    files.forEach(function (f) {
      if (!f.type || f.type.indexOf('image/') !== 0) { skipped++; return; }
      var rec = { id: uid(), songId: song.id, name: f.name || 'sheet', type: f.type, blob: f };
      chain = chain.then(function () {
        return idbPut(ST_SHEETS, rec).then(function () {
          state.sheets[rec.id] = rec;
          song.sheetIds = (song.sheetIds || []).concat(rec.id);
          added++;
        });
      });
    });
    chain.then(function () {
      if (!added) { toast('이미지 파일만 올릴 수 있어요.'); return; }
      saveSong(song, true);
      state.page = 0; state.manualHold = false; state.lastAutoTarget = null;
      renderSheetCard();
      toast('악보 ' + added + '장을 올렸어요' + (skipped ? ' (이미지가 아닌 파일 ' + skipped + '개는 건너뜀)' : ''));
    }).catch(function (err) {
      toast('악보를 저장하지 못했어요: ' + (err && err.message || err));
    });
  }

  /* ============================================================
     메트로놈 (WebAudio)
     ============================================================ */
  function metroEff() {
    var r = state.metro.linkRate ? (state.rate || 1) : 1;
    return clamp(Math.round(state.metro.bpm * r), 20, 400);
  }
  function ensureAudio() {
    var m = state.metro;
    if (!m.ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { m.ctx = new AC(); } catch (e) { return null; }
    }
    if (m.ctx.state === 'suspended') { try { m.ctx.resume(); } catch (e) { } }
    return m.ctx;
  }
  function updateMetroUI() {
    var bpmNow = document.getElementById('bpmNow');
    if (bpmNow) bpmNow.textContent = String(state.metro.bpm);
    var lr = document.getElementById('linkRate');
    if (lr) lr.checked = !!state.metro.linkRate;
    var hint = document.getElementById('metroHint');
    if (hint) {
      hint.textContent = state.metro.linkRate
        ? '지금 빠르기 ' + metroEff() + ' BPM · YouTube ' + (state.rate || 1) + 'x 속도 연동'
        : '지금 빠르기 ' + state.metro.bpm + ' BPM';
    }
    var mb = document.getElementById('metroBtn');
    if (mb) {
      mb.classList.toggle('on', state.metro.on);
      var sp = mb.querySelector('span'); if (sp) sp.textContent = state.metro.on ? '정지' : '시작';
      var ic = mb.querySelector('use'); if (ic) ic.setAttribute('href', state.metro.on ? '#i-stop' : '#i-play');
    }
  }
  function startMetro() {
    var ctx = ensureAudio();
    if (!ctx) { toast('이 기기에서는 메트로놈 소리를 낼 수 없어요.'); return; }
    var m = state.metro;
    m.on = true; m.beat = 0; m.queue = [];
    m.next = ctx.currentTime + 0.1;
    if (m.timer) clearInterval(m.timer);
    m.timer = setInterval(metroTick, 25);
    metroTick();
    if (!m.raf) m.raf = requestAnimationFrame(metroPaint);
    updateMetroUI();
  }
  function stopMetro() {
    var m = state.metro;
    m.on = false;
    if (m.timer) { clearInterval(m.timer); m.timer = 0; }
    if (m.raf) { cancelAnimationFrame(m.raf); m.raf = 0; }
    m.queue = [];
    paintDots(-1);
    updateMetroUI();
  }
  function metroTick() {
    var m = state.metro;
    if (!m.on || !m.ctx) return;
    var ctx = m.ctx;
    var horizon = ctx.currentTime + 0.12;
    var guard = 0;
    while (m.next < horizon && guard++ < 16) {
      scheduleClick(m.beat, m.next);
      m.queue.push({ time: m.next, beat: m.beat });
      m.next += 60 / metroEff();
      m.beat = (m.beat + 1) % 4;
    }
  }
  function scheduleClick(beat, when) {
    var ctx = state.metro.ctx;
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = beat === 0 ? 1400 : 950;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(beat === 0 ? 0.5 : 0.3, when + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.05);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(when); osc.stop(when + 0.07);
  }
  function metroPaint() {
    var m = state.metro;
    if (!m.on) { m.raf = 0; return; }
    if (m.ctx) {
      var now = m.ctx.currentTime;
      var due = -1;
      for (var i = 0; i < m.queue.length; i++) {
        if (m.queue[i].time <= now) due = i; else break;
      }
      if (due >= 0) {
        paintDots(m.queue[due].beat);
        m.queue = m.queue.slice(due + 1);
      }
    }
    m.raf = requestAnimationFrame(metroPaint);
  }
  function paintDots(beat) {
    var wrap = document.getElementById('beats');
    if (!wrap) return;
    var dots = wrap.children;
    for (var i = 0; i < dots.length; i++) dots[i].classList.toggle('on', i === beat);
  }
  function changeBpm(d) {
    var v = clamp((state.metro.bpm || 100) + d, 30, 300);
    if (v === state.metro.bpm) return;
    state.metro.bpm = v;
    var song = getSong(state.route.id);
    if (song) { song.bpm = v; saveSong(song); }
    var hb = document.getElementById('headBpm'); if (hb) hb.textContent = String(v);
    updateMetroUI();
  }

  /* ============================================================
     확대 보기
     ============================================================ */
  function openZoom(url, alt) {
    var ov = document.getElementById('zoom');
    if (!ov) return;
    var img = document.getElementById('zoomImg');
    img.src = url; img.alt = alt || '악보 크게 보기';
    zoomState.scale = 1;
    applyZoom();
    ov.hidden = false;
    document.body.classList.add('no-scroll');
    var sc = document.getElementById('zoomScroll');
    sc.scrollTop = 0; sc.scrollLeft = 0;
  }
  function applyZoom() {
    var img = document.getElementById('zoomImg');
    if (img) img.style.width = Math.round(zoomState.scale * 100) + '%';
    var lab = document.getElementById('zoomLabel');
    if (lab) lab.textContent = Math.round(zoomState.scale * 100) + '%';
  }
  function closeZoom() {
    var ov = document.getElementById('zoom');
    if (ov) ov.hidden = true;
    document.body.classList.remove('no-scroll');
  }

  /* ============================================================
     곡 추가 / 편집
     ============================================================ */
  function renderForm(song, isEdit) {
    document.title = (isEdit ? '곡 편집' : '곡 추가') + ' · 베이스 연습실';
    var base = song ? JSON.parse(JSON.stringify(song)) : normalizeSong({ id: uid(), bpm: 100, status: 'learning' });
    state.draft = {
      isEdit: !!isEdit,
      song: base,
      status: base.status,
      sheets: (base.sheetIds || []).map(function (id) {
        var rec = state.sheets[id];
        return rec ? { kind: 'existing', id: id, name: rec.name || '', url: sheetUrl(rec) } : null;
      }).filter(Boolean),
      removed: []
    };
    var d = state.draft;
    if (!d.sheets.length) {
      // 직접 올린 악보가 없으면 기본 내장 악보를 안내용으로 보여 줍니다 (저장 시 건드리지 않음)
      var bUrls = builtinSheetUrls(base);
      if (bUrls.length) {
        d.sheets.push({ kind: 'builtin', id: 'builtin:' + base.id, name: '기본 내장 악보', count: bUrls.length, unit: '줄', url: bUrls[0] });
      }
    }
    var app = document.getElementById('app');
    app.innerHTML =
      '<div class="form-page">' +
        '<header class="topbar"><a class="back" href="' + (isEdit ? '#/song/' + encodeURIComponent(base.id) : '#/') + '"><svg class="ic" aria-hidden="true"><use href="#i-chev-l"></use></svg>' + (isEdit ? '곡으로' : '곡 목록') + '</a></header>' +
        '<h1 class="form-title">' + (isEdit ? '곡 편집' : '곡 추가') + '</h1>' +
        '<form id="songForm" novalidate autocomplete="off">' +
          '<div class="card form-card">' +
            '<label class="fld"><span class="fld-label">제목 <em>*</em></span><input id="fTitle" type="text" value="' + esc(base.title) + '" placeholder="곡 제목" maxlength="120"></label>' +
            '<label class="fld"><span class="fld-label">아티스트</span><input id="fArtist" type="text" value="' + esc(base.artist) + '" placeholder="아티스트" maxlength="80"></label>' +
            '<div class="fld-row">' +
              '<label class="fld"><span class="fld-label">BPM</span><input id="fBpm" type="number" inputmode="numeric" min="30" max="300" value="' + esc(base.bpm) + '"></label>' +
              '<div class="fld"><span class="fld-label">상태</span><div class="seg" id="statusSeg">' +
                '<button type="button" class="seg-btn' + (base.status === 'learning' ? ' on' : '') + '" data-st="learning">배우는 중</button>' +
                '<button type="button" class="seg-btn' + (base.status === 'learned' ? ' on' : '') + '" data-st="learned">배운 곡</button>' +
              '</div></div>' +
            '</div>' +
            '<label class="fld"><span class="fld-label">YouTube URL 또는 영상 ID</span><input id="fYt" type="text" inputmode="url" value="' + esc(base.youtubeId) + '" placeholder="https://www.youtube.com/watch?v=…"><span class="hint" id="ytHint"></span></label>' +
            '<label class="fld"><span class="fld-label">시작 오프셋(초)</span><input id="fOffset" type="number" inputmode="decimal" step="0.5" min="0" value="' + (base.startOffset ? esc(base.startOffset) : '') + '" placeholder="0"><span class="hint">곡이 본격적으로 시작하는 지점이 영상 앞쪽에 있으면 그 초를 넣으세요. 첫 재생과 자동 넘기기의 기준이 돼요.</span></label>' +
            '<label class="fld"><span class="fld-label">메모</span><textarea id="fMemo" rows="3" placeholder="메모">' + esc(base.memo) + '</textarea></label>' +
          '</div>' +
          '<div class="card form-card">' +
            '<div class="cardhead"><h2>악보 이미지 <span class="count" id="fSheetCount"></span></h2></div>' +
            '<div id="fSheetList"></div>' +
            '<label class="btn ghost full add-sheet-btn"><svg class="ic" aria-hidden="true"><use href="#i-plus"></use></svg>악보 이미지 추가<input id="fSheets" type="file" accept="image/*" multiple hidden></label>' +
            '<p class="hint">여러 장을 한 번에 고를 수 있어요. ↑ ↓ 로 순서를 바꾸고 ✕ 로 뺄 수 있어요. 악보 이미지는 이 기기 브라우저에만 저장돼요.</p>' +
          '</div>' +
          '<div class="form-actions">' +
            '<button type="submit" class="btn key full">저장</button>' +
            (isEdit ? '<button type="button" class="btn danger full" id="deleteSongBtn"><svg class="ic" aria-hidden="true"><use href="#i-trash"></use></svg>곡 삭제</button>' : '') +
          '</div>' +
          '<p class="fid">곡 ID: <code>' + esc(base.id) + '</code></p>' +
        '</form>' +
      '</div>';

    $all('#statusSeg .seg-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        d.status = b.getAttribute('data-st');
        $all('#statusSeg .seg-btn').forEach(function (x) { x.classList.toggle('on', x === b); });
      });
    });

    var yt = document.getElementById('fYt');
    function paintYt() {
      var raw = yt.value.trim();
      var hint = document.getElementById('ytHint');
      if (!raw) {
        hint.className = 'hint';
        hint.textContent = '유튜브 공유 주소나 11자리 영상 ID를 붙여 넣으면 자동으로 뽑아요.';
        return;
      }
      var id = parseYouTubeId(raw);
      if (id) { hint.className = 'hint ok'; hint.innerHTML = '영상 ID: <strong>' + esc(id) + '</strong>'; }
      else { hint.className = 'hint err'; hint.textContent = 'YouTube 주소에서 영상 ID를 찾지 못했어요.'; }
    }
    yt.addEventListener('input', paintYt);
    paintYt();

    var fs = document.getElementById('fSheets');
    fs.addEventListener('change', function () {
      var files = Array.prototype.slice.call(fs.files || []);
      // 내 악보를 올리기 시작하면 내장 악보 안내는 목록에서 빼고 내 악보로 보여 줍니다.
      if (files.length && d.sheets.some(function (it) { return it.kind === 'builtin'; })) {
        d.sheets = d.sheets.filter(function (it) { return it.kind !== 'builtin'; });
      }
      files.forEach(function (f) {
        if (!f.type || f.type.indexOf('image/') !== 0) { toast('이미지 파일만 넣을 수 있어요: ' + f.name); return; }
        d.sheets.push({ kind: 'new', blob: f, name: f.name || 'sheet', url: URL.createObjectURL(f) });
      });
      fs.value = '';
      renderFormSheets();
    });

    document.getElementById('songForm').addEventListener('submit', function (ev) { ev.preventDefault(); submitForm(); });
    var delBtn = document.getElementById('deleteSongBtn');
    if (delBtn) delBtn.addEventListener('click', function () { deleteSong(base.id); });

    renderFormSheets();
  }

  function renderFormSheets() {
    var d = state.draft;
    if (!d) return;
    var box = document.getElementById('fSheetList');
    if (!box) return;
    var cnt = document.getElementById('fSheetCount');
    if (cnt) {
      if (!d.sheets.length) cnt.textContent = '';
      else if (d.sheets[0].kind === 'builtin' && d.sheets.length === 1) cnt.textContent = '기본 ' + d.sheets[0].count + (d.sheets[0].unit || '줄');
      else cnt.textContent = d.sheets.length + '장';
    }
    if (!d.sheets.length) {
      box.innerHTML = '<p class="empty-line">아직 악보 이미지가 없어요.</p>';
      return;
    }
    var html = '<ol class="sheet-edit-list">';
    d.sheets.forEach(function (it, i) {
      var isBuiltin = it.kind === 'builtin';
      html += '<li class="se-item' + (isBuiltin ? ' builtin' : '') + '">' +
        '<span class="se-num">' + (i + 1) + '</span>' +
        '<img src="' + it.url + '" alt="" draggable="false">' +
        '<span class="se-name">' + esc(it.name || '') + (isBuiltin ? ' · ' + (it.count || '') + (it.unit || '줄') + ' (기본 악보)' : '') + '</span>' +
        (isBuiltin ? '' : '<span class="se-btns">' +
          '<button type="button" class="sebtn" data-act="up" data-i="' + i + '" aria-label="위로"' + (i === 0 ? ' disabled' : '') + '><svg class="ic" aria-hidden="true"><use href="#i-up"></use></svg></button>' +
          '<button type="button" class="sebtn" data-act="down" data-i="' + i + '" aria-label="아래로"' + (i === d.sheets.length - 1 ? ' disabled' : '') + '><svg class="ic" aria-hidden="true"><use href="#i-down"></use></svg></button>' +
          '<button type="button" class="sebtn del" data-act="del" data-i="' + i + '" aria-label="빼기"><svg class="ic" aria-hidden="true"><use href="#i-x"></use></svg></button>' +
        '</span>') +
      '</li>';
    });
    html += '</ol>';
    box.innerHTML = html;
    $all('.sebtn', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var i = parseInt(b.getAttribute('data-i'), 10);
        var act = b.getAttribute('data-act');
        if (act === 'up' && i > 0) {
          var t = d.sheets[i - 1]; d.sheets[i - 1] = d.sheets[i]; d.sheets[i] = t;
        } else if (act === 'down' && i < d.sheets.length - 1) {
          var t2 = d.sheets[i + 1]; d.sheets[i + 1] = d.sheets[i]; d.sheets[i] = t2;
        } else if (act === 'del') {
          var it = d.sheets[i];
          if (it.kind === 'existing') d.removed.push(it.id);
          else if (it.url) { try { URL.revokeObjectURL(it.url); } catch (e) { } }
          d.sheets.splice(i, 1);
          // 올린 악보를 모두 뺐으면 다시 기본 내장 악보 안내를 보여 줍니다
          if (!d.sheets.length) {
            var bu = builtinSheetUrls(d.song);
            if (bu.length) d.sheets.push({ kind: 'builtin', id: 'builtin:' + d.song.id, name: '기본 내장 악보', count: bu.length, unit: '줄', url: bu[0] });
          }
        }
        renderFormSheets();
      });
    });
  }

  function submitForm() {
    var d = state.draft;
    if (!d) return;
    var titleEl = document.getElementById('fTitle');
    var title = titleEl.value.trim();
    if (!title) { toast('곡 제목을 넣어 주세요.'); titleEl.focus(); return; }
    var bpmRaw = parseInt(document.getElementById('fBpm').value, 10);
    var song = d.song;
    song.title = title;
    song.artist = document.getElementById('fArtist').value.trim();
    song.bpm = isFinite(bpmRaw) ? clamp(bpmRaw, 30, 300) : 100;
    song.status = d.status === 'learned' ? 'learned' : 'learning';
    song.youtubeId = parseYouTubeId(document.getElementById('fYt').value);
    var off = parseFloat(document.getElementById('fOffset').value);
    song.startOffset = isFinite(off) && off > 0 ? Math.round(off * 100) / 100 : 0;
    song.memo = document.getElementById('fMemo').value;
    song.updatedAt = Date.now();
    if (!song.createdAt) song.createdAt = Date.now();

    var keepIds = [], newIds = [];
    d.sheets.forEach(function (it) {
      if (it.kind === 'builtin') return;
      if (it.kind === 'existing') { keepIds.push(it.id); return; }
      var rec = { id: uid(), songId: song.id, name: it.name || 'sheet', type: (it.blob && it.blob.type) || 'image/*', blob: it.blob };
      state.sheets[rec.id] = rec;
      idbPut(ST_SHEETS, rec).catch(function () { });
      newIds.push(rec.id);
      if (it.url) { try { URL.revokeObjectURL(it.url); } catch (e) { } }
    });
    d.removed.forEach(function (id) {
      delete state.sheets[id];
      if (state.urls[id]) { try { URL.revokeObjectURL(state.urls[id]); } catch (e) { } delete state.urls[id]; }
      idbDel(ST_SHEETS, id).catch(function () { });
    });
    song.sheetIds = keepIds.concat(newIds);

    var idx = -1;
    for (var i = 0; i < state.songs.length; i++) if (state.songs[i].id === song.id) idx = i;
    if (idx >= 0) state.songs[idx] = song; else state.songs.push(song);

    idbPut(ST_SONGS, JSON.parse(JSON.stringify(song))).then(function () {
      var wasEdit = d.isEdit;
      state.draft = null;
      toast(wasEdit ? '곡 정보를 저장했어요.' : '곡을 추가했어요.');
      nav('#/song/' + encodeURIComponent(song.id));
    }).catch(function (err) {
      toast('저장하지 못했어요: ' + (err && err.message || err));
    });
  }

  function deleteSong(id) {
    var song = getSong(id);
    if (!song) return;
    var n = (song.sheetIds || []).length;
    var msg = '"' + song.title + '" 곡을 삭제할까요?' + (n ? '\n올린 악보 ' + n + '장도 함께 지워지고 되돌릴 수 없어요.' : '\n되돌릴 수 없어요.');
    if (!confirm(msg)) return;
    (song.sheetIds || []).forEach(function (sid) {
      delete state.sheets[sid];
      if (state.urls[sid]) { try { URL.revokeObjectURL(state.urls[sid]); } catch (e) { } delete state.urls[sid]; }
      idbDel(ST_SHEETS, sid).catch(function () { });
    });
    if (state.draft) {
      state.draft.sheets.forEach(function (it) { if (it.kind === 'new' && it.url) { try { URL.revokeObjectURL(it.url); } catch (e) { } } });
    }
    state.songs = state.songs.filter(function (s) { return s.id !== id; });
    idbDel(ST_SONGS, id).then(function () {
      state.draft = null;
      toast('곡을 삭제했어요.');
      nav('#/');
    }).catch(function (err) {
      toast('삭제하지 못했어요: ' + (err && err.message || err));
    });
  }

  /* ============================================================
     시작
     ============================================================ */
  function bindGlobal() {
    window.addEventListener('hashchange', onRoute);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var z = document.getElementById('zoom');
        if (z && !z.hidden) closeZoom();
      }
    });
    var zin = document.getElementById('zoomIn'), zout = document.getElementById('zoomOut'), zclose = document.getElementById('zoomClose'), zscroll = document.getElementById('zoomScroll');
    if (zin) zin.addEventListener('click', function () { zoomState.scale = Math.min(4, zoomState.scale + 0.5); applyZoom(); });
    if (zout) zout.addEventListener('click', function () { zoomState.scale = Math.max(1, zoomState.scale - 0.5); applyZoom(); });
    if (zclose) zclose.addEventListener('click', closeZoom);
    if (zscroll) zscroll.addEventListener('click', function (e) { if (e.target === zscroll) closeZoom(); });
  }

  function boot() {
    bindGlobal();
    try { state.lineMode = localStorage.getItem(LS_LINE_MODE) === '1' ? 'single' : 'double'; } catch (e) { state.lineMode = 'double'; }
    Promise.all([idbGetAll(ST_SONGS), idbGetAll(ST_SHEETS), idbGet(ST_META, 'seeded')]).then(function (r) {
      var songs = r[0] || [], sheets = r[1] || [], meta = r[2];
      state.songs = songs.map(normalizeSong);
      sheets.forEach(function (rec) { state.sheets[rec.id] = rec; });
      // 이미 저장돼 있던 기본 곡(IndexedDB)에도, 직접 탭한 기록이 없거나 예전 프리셋 값이면 최신 내장 싱크 프리셋으로 맞춥니다.
      var presetApplied = state.songs.filter(applyBuiltinSync);
      if (meta) {
        if (presetApplied.length) return Promise.all(presetApplied.map(function (s) { return saveSong(s, true); }));
        return null;
      }
      if (state.songs.length === 0) {
        var base = Date.now();
        var seeded = SEED_SONGS.map(function (s, i) {
          var song = normalizeSong({
            id: s.id, title: s.title, artist: s.artist, bpm: s.bpm, youtubeId: s.youtubeId,
            status: 'learning', createdAt: base + i, updatedAt: base + i
          });
          applyBuiltinSync(song);
          return song;
        });
        state.songs = seeded;
        return Promise.all(seeded.map(function (s) { return idbPut(ST_SONGS, s); }))
          .then(function () { return idbPut(ST_META, { key: 'seeded', at: Date.now() }); });
      }
      return idbPut(ST_META, { key: 'seeded', at: Date.now() });
    }).then(function () {
      state.ready = true;
      onRoute();
    }).catch(function (err) {
      var app = document.getElementById('app');
      if (app) {
        app.innerHTML = '<div class="fatal">앱을 시작하지 못했어요.<br>' + esc(err && err.message || err) +
          '<br><span class="muted small">브라우저의 저장소(IndexedDB)를 쓸 수 없거나 시크릿 모드일 수 있어요.</span></div>';
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

})();
