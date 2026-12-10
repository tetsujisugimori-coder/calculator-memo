const journalKey = 'calculator-memo:iphone-storage-portal:v2:trial';
const lockKey = 'calculator-memo:iphone-storage-portal:v2:lock';
const databasePrefix = 'calculator-memo-iphone-storage-portal-v2-';
const storeName = 'synthetic-record';
const payload = [['S01', '合成メモA', 12], ['S02', '合成メモB', 34], ['S03', '合成メモC', 56]];
const phases = [
  ['初期状態', '新しい試行を開始します。', '試行IDと初期状態の記録', '試行専用の保存領域が未作成と確認できる'],
  ['合成データ生成', '合成メモを生成します。', '保存状態の件数とSHA-256', '合成メモ3件と基準SHA-256が表示される'],
  ['保存・直後の比較', '合成メモ3件を試験専用領域に保存します。', '保存完了と別の読取りによる比較結果', '保存した3件の内容・件数・SHA-256が一致する'],
  ['再読み込み後の比較', 'ページを再読み込みし、元の試行に戻って比較します。', '起動IDと再読み込み後の結果', '別の起動IDで、内容・件数・SHA-256が一致する'],
  ['Safari再起動後の比較', '原票を途中保存し、Safariを終了します。起動し直して同じURLを開き、再起動したことを確認欄に記録します。', '起動ID、再起動の操作記録、比較結果', '別の起動IDで、内容・件数・SHA-256が一致する'],
  ['原票出力', '試行原票を保存し、画面記録と合わせて提出します。', '同じ試行IDのJSON・スクリーンショット・画面録画', '各工程の記録があり、独立照合へ渡せる'],
];
const stopConditions = [
  '版・オリジンが違う、または保存領域の有無が不明なら停止。',
  '3件とSHA-256が表示されない場合は停止。',
  '不一致・書込み中断・例外が出たら、再書込みをせず原票を保存。',
  '同じ試行IDに戻れない、または別起動IDにならない場合は停止。',
  '試行IDが異なる、Safari終了を確認できない、または不一致なら停止。',
  '原票と画面の試行IDが一致しなければ別担当に未完了として提出。',
];
const byId = id => document.getElementById(id);
const utf8 = value => new TextEncoder().encode(value);
const hex = bytes => Array.from(new Uint8Array(bytes), value => value.toString(16).padStart(2, '0')).join('');
const digest = async value => hex(await crypto.subtle.digest('SHA-256', utf8(JSON.stringify(value))));
const now = () => new Date().toISOString();
const isLoopback = location.protocol === 'http:' && location.hostname === '127.0.0.1';
const isHttps = location.protocol === 'https:';
const expected = new URLSearchParams(location.hash.slice(1));
const bootId = globalThis.crypto?.randomUUID?.();
const fields = ['head', 'tree', 'buildDigest', 'worktreeMatchesHead', 'mode', 'origin', 'challenge', 'expiresAt'];
let manifest;
let state;
let active = false;
let integrityStop = false;
let notice = '';
const buttons = byId('advance');

function persist(value) {
  localStorage.setItem(journalKey, JSON.stringify(value));
  state = value;
}

function dynamicRecord(kind, detail = {}) {
  return { sequence: state.events.length + 1, at: now(), bootId, kind, ...detail };
}

function record(kind, detail, patch) {
  persist({ ...state, ...patch, events: [...state.events, dynamicRecord(kind, detail)] });
}

function fail(reason, status = 'UNKNOWN') {
  integrityStop = true;
  if (state) {
    const stopped = { ...state, outcome: status, stopped: true, inflight: false, reason,
      events: [...state.events, dynamicRecord('stopped', { reason, status })] };
    try { persist(stopped); } catch { state = stopped; }
  }
  notice = reason;
  render();
}

function openTestDatabase(name, create = false) {
  return new Promise((resolve, reject) => {
    let absent = false;
    let blocked = false;
    const request = indexedDB.open(name);
    request.onupgradeneeded = event => {
      if (create) request.result.createObjectStore(storeName);
      else {
        absent = event.oldVersion === 0;
        request.transaction.abort();
      }
    };
    request.onsuccess = () => {
      if (blocked) request.result.close();
      else resolve(request.result);
    };
    request.onerror = () => absent ? resolve(null) : reject(request.error);
    request.onblocked = () => {
      blocked = true;
      reject(new Error('保存領域の取得が他のタブで妨げられました。'));
    };
  });
}

async function transact(db, mode, requestCreator) {
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, mode);
      const request = requestCreator(transaction.objectStore(storeName));
      let requestResult;
      request.onsuccess = () => { requestResult = request.result; };
      transaction.oncomplete = () => resolve(requestResult);
      transaction.onabort = () => reject(transaction.error || new Error('保存操作が中断されました。'));
    });
  } finally { db.close(); }
}

function deviceReport() {
  return isHttps ? {
    model: byId('device-model').value.trim(), os: byId('device-os').value.trim(),
    normalSafari: byId('normal-safari').checked, identityConfirmed: byId('identity-confirm').checked,
  } : undefined;
}

function render() {
  const requested = state?.stage ?? 0;
  const [title, operation, observe, expected] = phases[requested];
  byId('stage').textContent = String(requested + 1).padStart(2, '0') + '  ' + title;
  byId('stop-condition').textContent = stopConditions[requested];
  byId('origin').textContent = location.origin;
  byId('revision').textContent = manifest ? manifest.head + ' / ' + manifest.tree : '未確認';
  byId('build-digest').textContent = manifest?.buildDigest ?? '未確認';
  byId('connection').textContent = isHttps ? (manifest ? 'HTTPS / 期限 ' + new Date(manifest.expiresAt).toLocaleString('ja-JP') : '未確認') : (isLoopback && isSecureContext ? 'PCループバック / secure context' : '対象外');
  byId('operator').hidden = !isHttps || !!state || !manifest;
  byId('operation').textContent = operation;
  byId('observe').textContent = observe;
  byId('expected').textContent = expected;
  byId('notice').textContent = notice || (isHttps ? '限定HTTPS試験。合成データのみ。端末操作は別担当が照合します。' : '隔離プレビュー。合成データのみ。iPhone実機は NOT_TESTED。');
  byId('trial').textContent = state?.trialId ?? '未発行';
  byId('boot').textContent = bootId ?? '未発行';
  byId('comparison').textContent = state?.comparison ?? '未確認';
  byId('digest').textContent = state?.payloadDigest ?? '未確認';
  byId('result').textContent = state?.outcome ? state.outcome + ' — ' + state.reason : '';
  byId('steps').replaceChildren(...phases.map(([name], i) => {
    const li = document.createElement('li');
    li.textContent = name + (i < requested ? ' · 観測済み' : i === requested ? ' · 現在' : ' · 未実施');
    if (i === requested) { li.className = 'active'; li.setAttribute('aria-current', 'step'); }
    if (i < requested) li.className = 'complete';
    return li;
  }));
  byId('pending').replaceChildren(...phases.slice(requested).map(([name]) => {
    const li = document.createElement('li');
    li.textContent = name;
    return li;
  }));
  const label = state?.paused ? '試行を再開' : ['試行を開始', '合成データを生成', '保存して比較',
    state?.reloadFrom && state.reloadFrom !== bootId ? '再読み込み後を比較' : 'ページを再読み込み',
    '再起動後を比較', '原票出力を記録'][requested];
  buttons.textContent = label;
  const restartAvailable = requested === 4 && state?.restartFrom !== bootId;
  byId('restart-confirm').hidden = !restartAvailable || !!state?.paused || integrityStop;
  const report = deviceReport();
  const needsDeviceReport = !state && report && !(report.model && report.os && report.normalSafari && report.identityConfirmed);
  buttons.disabled = needsDeviceReport || !manifest || active || integrityStop || state?.stopped ||
    (requested === 4 && !state?.paused && (!restartAvailable || !byId('restart').checked)) ||
    (requested === 5 && state?.observationComplete);
  byId('pause').hidden = !state || state.paused || state.stopped || state.observationComplete;
  byId('pause').disabled = active;
  byId('export').disabled = !state || active;
}

async function readBack(kind, stage) {
  const db = await openTestDatabase(databasePrefix + state.trialId);
  const value = db ? await transact(db, 'readonly', store => store.get('record')) : undefined;
  const count = Array.isArray(value?.payload) ? value.payload.length : 0;
  const result = await digest(value?.payload ?? null);
  const match = value?.trialId === state.trialId && value.operationId === state.operationId &&
    count === payload.length && JSON.stringify(value.payload) === JSON.stringify(payload) &&
    value.digest === state.payloadDigest && result === state.payloadDigest;
  const evidence = { observedCount: count, observedDigest: result, expectedCount: payload.length, expectedDigest: state.payloadDigest,
    operationId: state.operationId, transactionId: crypto.randomUUID(), match };
  if (!match) {
    record(kind, evidence);
    fail('読取り結果がこの試行の保存内容と一致しません。追加書込みを停止しました。', 'FAIL');
    return;
  }
  record(kind, evidence, { stage, inflight: false, outcome: 'PASS',
    reason: '合成メモ3件、全内容、SHA-256が一致しました。', comparison: '保存前 3件 ／ 再読取り 3件 · 一致',
    ...(stage === 4 ? { restartFrom: bootId } : {}) });
}

async function startTrial() {
  const trialId = crypto.randomUUID();
  persist({ trialId, stage: 0, events: [], manifest, deviceReport: deviceReport(), paused: false, inflight: true, stopped: false });
  const existing = await openTestDatabase(databasePrefix + trialId);
  if (existing) {
    existing.close();
    fail('新しい試行IDに保存領域が存在しました。書込みを停止しました。');
    return;
  }
  record('initial-absence', { absent: true }, { stage: 1, inflight: false, outcome: 'PASS', reason: '試行専用の保存領域は未作成でした。' });
}

async function advance() {
  if (!state) return startTrial();
  if (state.paused) {
    record('resumed', {}, { paused: false });
    return;
  }
  if (state.stage === 1) {
    const payloadDigest = await digest(payload);
    record('synthetic-generated', { payload, count: payload.length, digest: payloadDigest },
      { stage: 2, payloadDigest, comparison: '保存前 3件 ／ 保存後は未確認', outcome: 'PASS', reason: '合成メモ3件を生成しました。' });
  } else if (state.stage === 2) {
    const operationId = crypto.randomUUID();
    const transactionId = crypto.randomUUID();
    record('write-intent', { operationId, transactionId }, { operationId, inflight: true });
    const db = await openTestDatabase(databasePrefix + state.trialId, true);
    await transact(db, 'readwrite', store => store.add({ trialId: state.trialId, operationId, payload, digest: state.payloadDigest }, 'record'));
    record('write-transaction-complete', { operationId, transactionId });
    await readBack('immediate-readback', 3);
  } else if (state.stage === 3) {
    if (!state.reloadFrom || state.reloadFrom === bootId) {
      record('reload-request', {}, { reloadFrom: bootId });
      location.reload();
      return;
    }
    await readBack('reload-readback', 4);
  } else if (state.stage === 4) {
    if (state.restartFrom === bootId || !byId('restart').checked) return;
    record('operator-restart-attestation', { scope: 'self-reported' });
    await readBack('restart-readback', 5);
  } else if (state.stage === 5 && !state.observationComplete) {
    record('export-confirmed', {}, { observationComplete: true, outcome: 'PASS',
      reason: '試行の観測記録が揃いました。原票を保存し、別担当に渡してください。' });
  }
}

function execute(action) {
  if (active || integrityStop) return;
  active = true;
  render();
  navigator.locks.request(lockKey, { ifAvailable: true }, async lock => {
    if (!lock) throw new Error('別のタブが操作中です。このタブで書込みを停止しました。');
    const current = localStorage.getItem(journalKey);
    if (current !== (state ? JSON.stringify(state) : null)) {
      throw new Error('他の画面で原票が更新されました。書込みを停止しました。');
    }
    if (isHttps) {
      const live = await fetch('./manifest.json', { cache: 'no-store' });
      const observed = live.ok ? await live.json() : null;
      if (!observed || fields.some(key => observed[key] !== manifest[key]) || Date.now() >= Date.parse(manifest.expiresAt)) {
        throw new Error('試験配信の固定版・期限を再確認できません。原票を保存してください。');
      }
    }
    await action();
  }).catch(error => {
    // Do not overwrite a journal maintained by another tab.
    if (error.message.includes('別のタブ') || error.message.includes('他の画面')) {
      integrityStop = true;
      notice = error.message;
    } else fail(error.message);
  }).finally(() => { active = false; render(); });
}
buttons.addEventListener('click', () => execute(advance));
byId('restart').addEventListener('change', render);
byId('operator').addEventListener('input', render);
byId('pause').addEventListener('click', () => execute(() => record('paused', {}, { paused: true })));
byId('export').addEventListener('click', () => {
  const data = {
    schema: 'calculator-memo-iphone-storage-observations/v2', captureMode: manifest.mode,
    exportedAt: now(), origin: location.origin, device: { source: 'browser-self-report', userAgent: navigator.userAgent },
    physicalSafari: 'NOT_TESTED', authority: 'NOT_ESTABLISHED', executionAllowed: false, writeAllowed: false,
    trial: state,
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'calculator-memo-3b13-' + state.trialId + '.json';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
});

async function initialize() {
  if (!(isLoopback || isHttps) || !isSecureContext || !bootId || !crypto.subtle || !navigator.locks || !globalThis.indexedDB) {
    throw new Error('隔離プレビューを起動できません。許可されたローカル試験環境と必要なブラウザー機能を確認してください。');
  }
  const response = await fetch('./manifest.json', { cache: 'no-store' });
  const pinned = await response.json();
  if (!response.ok || pinned.mode !== (isHttps ? 'limited-https' : 'loopback-preview') ||
      pinned.origin !== location.origin || pinned.schema !== 2 || !/^[a-f0-9]{40}$/u.test(pinned.head) ||
      !/^[a-f0-9]{40}$/u.test(pinned.tree) || !pinned.worktreeMatchesHead ||
      pinned.buildDigest !== await digest(pinned.files) ||
      (isHttps && (expected.get('build') !== pinned.buildDigest || expected.get('head') !== pinned.head ||
        expected.get('tree') !== pinned.tree || expected.get('trial') !== pinned.challenge || !pinned.challenge ||
        !(Date.parse(pinned.expiresAt) > Date.now())))) {
    throw new Error('固定配布物を確認できないため、保存操作を停止しました。');
  }
  for (const path of ['index.html', 'portal.css', 'portal.mjs']) {
    const shipped = await fetch('./' + path, { cache: 'no-store' });
    if (!shipped.ok || pinned.files[path] !== hex(await crypto.subtle.digest('SHA-256', await shipped.arrayBuffer()))) {
      throw new Error('配信ファイルと固定マニフェストが不一致です。');
    }
  }
  manifest = pinned;
  const persisted = localStorage.getItem(journalKey);
  if (persisted) {
    const saved = JSON.parse(persisted);
    if (!saved || !phases[saved.stage] || !Array.isArray(saved.events) ||
        !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/u.test(saved.trialId) ||
        fields.some(key => saved.manifest?.[key] !== manifest[key])) {
      throw new Error('保存済み原票の試行・版を安全に確認できません。');
    }
    state = saved;
    if (saved.inflight) {
      integrityStop = true;
      state = { ...saved, stopped: true, outcome: 'UNKNOWN', reason: '保存の途中で中断しました。再書込みをせず、原票を保存してください。' };
    }
  }
  render();
}
initialize().catch(error => { integrityStop = true; notice = error.message; render(); });
