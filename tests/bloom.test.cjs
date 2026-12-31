const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function browser(search = '', saved = {}) {
  const data = { value: JSON.stringify(saved) };
  const ctx = vm.createContext({
    URLSearchParams, window: { location: { search } }, setTimeout() {}, clearTimeout() {},
    document: {
      addEventListener() {}, querySelectorAll() { return []; },
      getElementById(id) { return id === 'toast' ? {} : null; },
    },
    localStorage: {
      getItem: () => data.value,
      setItem(key, value) {
        if (data.fail) throw new Error('Quota exceeded');
        data.value = value;
      },
    },
  });
  const run = code => vm.runInContext(code, ctx);
  for (const file of ['pilot-ratings', 'app']) run(fs.readFileSync('assets/js/' + file + '.js', 'utf8'));
  return { run, data, ratings: run('PilotRatings') };
}

const direct = '?pilot=eunbit&scenario=classIntro';
const rows = ['인스타그램', '네이버 플레이스', '쿠폰 문안'].map(channel => ({
  channel, kitId: 'abcdef0123456789', generation: 'ai', source: 'pilot',
  rating: 'ready', reason: '', topic: '개인 정보', store: '매장 이름',
}));

test('direct and ordinary rating clicks persist with the generated topic; old records remain unconfirmed', () => {
  for (const search of [direct, '', '?pilot=eunbit&scenario=constructor', '?pilot=eunbit&scenario=__proto__']) {
    const { run, data } = browser(search, { kitRatings: [{ ...rows[1], source: undefined }] });
    run(`aiMarketingKit = { title: '제목' };
      kitContext = { kitId: '0123456789abcdef', topic: '처음 주제', source: getDirectPilotScenario() ? 'pilot' : 'internal', generation: 'ai' };
      rateCurrentMarketingKit('인스타그램', 'ready', null);
      saveKitRating('인스타그램', 'edit', null, '말투가 매장과 안 맞음');`);
    const saved = JSON.parse(data.value);
    assert.equal(saved.kitRatings.length, 2);
    assert.equal(saved.kitRatings[0].topic, '처음 주제');
    assert.equal(saved.kitRatings[0].source, search === direct ? 'pilot' : 'internal');
    assert.equal(browser('', saved).run('getPilotRatingSummary().pilotRatings.length'), 0);
    data.fail = true;
    run("rateCurrentMarketingKit('리뷰 답글', 'ready', null)");
    assert.equal(run('state.kitRatings.length'), 2);
  }
});

test('return message contains only allowlisted data and rejects partial or duplicate rows', () => {
  const { ratings } = browser();
  const text = ratings.format(rows);
  assert.doesNotMatch(text, /개인|매장 이름/);
  assert.equal(ratings.parse(text.replaceAll('\n', '\r\n')).length, 3);
  assert.equal(ratings.format([{ ...rows[0], source: 'internal' }]), '');
  for (const invalid of [text + '\n메모', text.replace('인스타그램', '쿠폰 문안'),
    text.replace('바로 사용', '기타'), text.replace('바로 사용', '바로 사용 | 이유'),
    text.replace('인스타그램', '<b>내용</b>'), text.slice(0, -1), '']) {
    assert.equal(ratings.parse(invalid), null);
  }
});

test('only returned AI results count; edits replace one channel and examples cannot unlock recommendations', () => {
  const { ratings: r } = browser();
  const read = list => r.parse(r.format(list));
  const status = receivedRatings => browser('', { receivedRatings, kitRatings: rows })
    .run('getPilotRecommendation(getPilotRatingSummary()).status');
  const two = r.merge([], read(rows.slice(0, 2)));
  assert.equal(status(two), 'collecting');
  const examples = rows.map(row => ({ ...row, kitId: '0000000000000001', generation: 'example' }));
  assert.equal(status(r.merge(two, read(examples))), 'collecting');
  const three = r.merge(two, read(rows));
  assert.equal(three.length, 3);
  assert.equal(status(three), 'stable');
  assert.deepEqual(r.merge(three, read(rows)), three);
  const correction = r.merge(three, read([{ ...rows[0], rating: 'retry' }]));
  assert.equal(correction.length, 3);
  assert.equal(status(correction), 'actionable');
});

test('local date, failed writes and quota checks preserve original state', () => {
  const { run, data } = browser();
  assert.equal(run('localDateKey(new Date(2027, 0, 1, 0, 10))'), '2027-01-01');
  assert.equal(run('state.calDate.getDate()'), 1);
  assert.equal(run('state.settings.storeName'), '');
  run("ensureUsagePeriod(); state.usage.savedDrafts = 18; showPlanLimitModal = () => {}");
  assert.equal(run("saveDraftBatch(Array(4).fill({text:'초안'}))"), null);
  assert.equal(run('state.weeklyDrafts.length'), 0);
  data.fail = true;
  assert.equal(run("saveDraftBatch([{text:'초안'}])"), null);
  assert.equal(run('state.usage.savedDrafts'), 18);
  assert.equal(run('state.weeklyDrafts.length'), 0);
  assert.equal(run("beginAI('kit')"), true);
  assert.equal(run("beginAI('kit')"), false);
  run("finishAI('kit', false)");
  assert.equal(run('state.usage.aiGenerations'), 0);
});

test('kit endpoint rejects broken provider output instead of presenting it as four AI results', async t => {
  const original = process.env.ANTHROPIC_API_KEY;
  process.env.ANTHROPIC_API_KEY = 'local-test';
  t.after(() => {
    if (original === undefined) delete process.env.ANTHROPIC_API_KEY;
    else process.env.ANTHROPIC_API_KEY = original;
  });
  const { default: handler } = await import('../api/marketing-kit.js');
  let text = '{"instagram":';
  t.mock.method(global, 'fetch', async () => ({
    ok: true, status: 200, json: async () => ({ content: [{ text }] }),
  }));
  const res = { setHeader() {}, status(status) { this.code = status; return this; }, json(body) { this.body = body; } };
  const request = () => handler({ method: 'POST', body: { topic: '신메뉴' } }, res);
  await request();
  assert.equal(res.code, 502);
  text = JSON.stringify({ instagram: { caption: '인스타' }, naver: { body: '소식' },
    coupon: { body: '혜택' }, reviewReply: '감사합니다' });
  await request();
  assert.equal(res.code, 200);
  assert.equal(res.body.kit.naver.body, '소식');
});

test('provider credential rejection stops retries and does not expose provider details', async t => {
  const { callAnthropicMessages, sendAIError } = await import('../api/_anthropic.js');
  const request = t.mock.method(global, 'fetch', async () => ({
    ok: false, status: 401, json: async () => ({ error: { message: 'private model detail' } }),
  }));
  const { response } = await callAnthropicMessages('local-test', {});
  assert.equal(request.mock.callCount(), 1);
  const res = { status(code) { this.code = code; return this; }, json(data) { this.body = data; } };
  sendAIError(res, response.status);
  assert.equal(res.code, 503);
  assert.equal(res.body.code, 'AI_UNAVAILABLE');
  assert.doesNotMatch(JSON.stringify(res.body), /private/);
});
