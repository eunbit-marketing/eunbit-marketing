const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const remote = process.env.BLOOM_LIVE === '1';
const origin = remote ? 'https://eunbit-marketing.vercel.app' : 'http://127.0.0.1:4199';
const demo = '/?pilot=eunbit&scenario=classIntro#ai';
const kit = {
  title: '원데이 클래스 모집', instagram: { caption: '준비한 수업을 소개합니다', hashtags: ['#원데이클래스'] },
  naver: { title: '예약 안내', body: '수업 전 예약해 주세요.' }, coupon: { title: '혜택', body: '이용 전 확인해 주세요.' },
  reviewReply: '귀한 시간 내주셔서 감사합니다.',
};
const state = page => page.evaluate(() => JSON.parse(localStorage.getItem('bloom_v2_state')));
const errors = [];
const captures = process.env.BLOOM_CAPTURES;
async function shot(locator, name) {
  if (captures) await locator.screenshot({ path: path.join(captures, name + '.png'), animations: 'disabled' });
}
async function checkWidth(page, name) {
  const width = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  console.log(name, 'width', width);
  assert.ok(width[0] <= width[1] + 1);
}

async function open(browser, url, mobile, seed = {}) {
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 900 },
    locale: 'ko-KR', timezoneId: 'Asia/Seoul', reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5500);
  page.on('pageerror', err => { errors.push(err.message); console.error(err.message); });
  await page.addInitScript(initial => {
    const key = 'bloom_v2_state';
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(initial));
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async value => { window.copied = value; } } });
  }, seed);
  const requests = [];
  let fail = false;
  await page.route('**/*', async route => {
    const req = route.request();
    const { origin: host, pathname } = new URL(req.url());
    if (host !== origin) return route.abort();
    if (pathname.startsWith('/api/')) {
      requests.push(req.postDataJSON());
      return route.fulfill(fail ? { status: 503, json: {} } : { json: { kit } });
    }
    if (remote) return route.continue();
    const file = pathname === '/' ? 'index.html' : pathname.slice(1);
    if (file !== 'index.html' && !file.startsWith('assets/')) return route.abort();
    return fs.existsSync(file) ? route.fulfill({ path: file }) : route.abort();
  });
  await page.goto(origin + url, { waitUntil: 'load', timeout: 20000 });
  return { page, requests, fail: () => { fail = true; } };
}

async function test(browser) {
  const phone = await open(browser, demo, true, { settings: { storeName: '다른 매장', description: '비공개 설명' } });
  const p = phone.page;
  assert.equal(phone.requests.length, 0);
  await p.locator('.ai-mode-tab').last().click();
  assert.equal(await p.locator('.one-click-studio').isVisible(), false);
  assert.equal(await p.locator('#ai-chat-input').isVisible(), true);
  await p.locator('.ai-mode-tab').first().click();
  assert.equal(await p.locator('#tab-ai').isVisible(), true);
  assert.match(await p.inputValue('#studio-topic'), /은빛캘리/);
  await checkWidth(p, 'mobile');
  await p.click('#studio-generate-btn');
  await p.waitForSelector('#ai-kit-result.show');
  assert.equal(phone.requests.length, 1);
  assert.equal(phone.requests[0].storeName, '은빛캘리');
  assert.doesNotMatch(JSON.stringify(phone.requests), /다른 매장|비공개/);
  assert.equal((await state(p)).usage.aiGenerations, 1);
  await p.locator('.kit-channel-copy').nth(0).click();
  assert.match(await p.evaluate(() => window.copied), /#원데이클래스/);
  await p.fill('#studio-topic', '변경한 입력');
  await p.locator('.kit-rating-actions').nth(0).getByText('바로 사용').click();
  await p.locator('.kit-rating-actions').nth(1).getByText('조금 수정').click();
  await p.locator('.kit-rating-reason-options button').first().click();
  await p.locator('.kit-rating-actions').nth(2).getByText('다시 생성').click();
  await p.locator('.kit-rating-reason-options button').nth(2).click();
  assert.equal((await state(p)).kitRatings.length, 3);
  assert.match((await state(p)).kitRatings[0].topic, /은빛캘리/);
  assert.equal((await state(p)).receivedRatings.length, 0);
  await p.click('#pilot-return button');
  const summary = await p.evaluate(() => window.copied);
  assert.doesNotMatch(summary, /은빛캘리|변경한|준비한 수업|비공개/);
  await checkWidth(p, 'mobile kit');
  await shot(p.locator('#pilot-return'), 'return');
  await shot(p.locator('.marketing-kit-card').first(), 'channel');
  await p.click('[onclick="aiSaveMarketingKitDrafts()"]');
  assert.equal((await state(p)).weeklyDrafts.length, 4);
  assert.equal((await state(p)).marketingKits[0].draftIds.length, 4);
  await p.reload();
  await p.click('#pilot-last-return button');
  assert.equal(await p.evaluate(() => window.copied), summary);
  phone.fail();
  await p.click('#studio-generate-btn');
  await p.waitForSelector('#ai-kit-result.show');
  assert.match(await p.innerText('.marketing-kit-kicker'), /예시/);
  assert.equal((await state(p)).usage.aiGenerations, 1);
  await p.locator('.kit-rating-actions').first().getByText('바로 사용').click();
  await p.click('#pilot-return button');
  const example = await p.evaluate(() => window.copied);
  assert.match(example, /예시/);

  const { page: op } = await open(browser, '/#proposal', false, { darkMode: true });
  await op.click('#tab-proposal .pilot-operations summary');
  const dashboard = op.locator('#pilot-evidence-dashboard');
  assert.match(await dashboard.innerText(), /AI 문안 평가 0건/);
  const preview = async message => {
    await dashboard.getByText('받은 평가 등록').click();
    await op.fill('#rating-input', message);
    assert.ok(await op.isDisabled('#rating-submit'));
    await op.check('#rating-confirm');
  };
  await preview(example);
  await op.click('#rating-submit');
  assert.match(await dashboard.innerText(), /AI 문안 평가 0건/);
  await preview(summary);
  await shot(op.locator('.modal'), 'confirm');
  await op.click('#rating-submit');
  assert.match(await dashboard.innerText(), /AI 문안 평가 3건/);
  assert.match(await dashboard.innerText(), /쿠폰 문안부터/);
  await preview(summary);
  assert.ok(await op.isDisabled('#rating-submit'));
  await op.click('.modal-close');
  await preview(summary.replace('다시 생성 | 문안이 너무 길거나 짧음', '바로 사용'));
  await op.click('#rating-submit');
  assert.match(await dashboard.innerText(), /네이버 플레이스부터/);
  await op.reload();
  if (!await dashboard.isVisible()) await op.click('#tab-proposal .pilot-operations summary');
  assert.match(await dashboard.innerText(), /AI 문안 평가 3건/);
  await shot(dashboard, 'dashboard');
  await checkWidth(op, 'desktop dashboard');
  await dashboard.getByText('근거 리포트 복사').click();
  assert.match(await op.evaluate(() => window.copied), /직접 확인한 AI 문안 평가: 3건/);
  await op.selectOption('#pilot-launch-status', 'sent');
  await op.selectOption('#pilot-launch-status', 'ready');
  assert.equal((await state(op)).pilotLaunch.sentAt, '');

  const { page: shop } = await open(browser, '/', false);
  await shop.waitForSelector('#onboard-store');
  assert.equal(await shop.inputValue('#onboard-store'), '');
  await shop.fill('#onboard-store', '봄 카페');
  await shop.selectOption('#onboard-category', '카페');
  await shop.click('[onclick="completeOnboarding()"]');
  await shop.click('[onclick="saveStarterDraftsToQueue()"]');
  assert.equal((await state(shop)).weeklyDrafts.length, 3);
  assert.equal((await state(shop)).scheduledPosts.length, 0);
  await shop.click('.cal-day.today');
  await shop.fill('#schedule-caption', '문안 원본');
  await shop.locator('[onclick="schedulePost()"]').last().click();
  assert.equal((await state(shop)).scheduledPosts.length, 1);
  const edit = async () => {
    await shop.click('.cal-day.today');
    await shop.click('[onclick^="editScheduled"]');
    await shop.fill('#schedule-caption', '수정된 문안');
  };
  await edit();
  await shop.reload();
  assert.equal((await state(shop)).scheduledPosts[0].caption, '문안 원본');
  await edit();
  await shop.locator('[onclick="schedulePost()"]').last().click();
  const updated = await state(shop);
  assert.equal(updated.scheduledPosts[0].caption, '수정된 문안');
  assert.equal(updated.usage.scheduledPlans, 1);
  await shop.click('.schedule-row-delete');
  await shop.reload();
  assert.equal((await state(shop)).scheduledPosts.length, 0);
  await shop.click('.nav-item[data-tab="ai"]');
  await shop.fill('#studio-topic', '봄 카페 안내');
  await shop.click('[data-studio-scenario-mode="eunbit"]');
  await shop.click('[data-studio-scenario="classIntro"]');
  await shop.click('[data-studio-scenario-mode="generic"]');
  assert.equal(await shop.inputValue('#studio-topic'), '봄 카페 안내');
  assert.equal(await shop.inputValue('#studio-benefit'), '');
  assert.equal((await state(shop)).settings.storeName, '봄 카페');
  await shop.click('#ai-idea-btn');
  await shop.click('#ai-time-btn');
  assert.match(await shop.innerText('#ai-time-text'), /예시/);
  assert.match(await shop.innerText('#ai-idea-text'), /예시/);
  assert.equal((await state(shop)).usage.aiGenerations, 0);
  await checkWidth(shop, 'desktop studio');
  const offline = await open(browser, '/#ai', true, { onboardingComplete: true });
  offline.fail();
  const other = offline.page;
  await other.fill('#ai-caption-keyword', '첫 방문 안내');
  await other.click('#ai-caption-btn');
  await other.waitForSelector('#ai-caption-result[data-example]');
  await other.fill('#ai-naver-topic', '예약 안내');
  await other.click('#ai-naver-btn');
  await other.waitForSelector('#ai-naver-result[data-example]');
  await other.fill('#ai-hashtag-keyword', '신제품');
  await other.click('#ai-hashtag-btn');
  await other.waitForSelector('#ai-hashtag-result[data-example]');
  await other.locator('.ai-mode-tab').last().click();
  await other.fill('#ai-chat-input', '영업시간 공지');
  await other.click('.ai-chat-send');
  await other.getByText(/답변을 받지 못했어요/).waitFor();
  assert.equal(await other.inputValue('#ai-chat-input'), '영업시간 공지');
  assert.equal((await state(other)).usage.aiGenerations, 0);
  assert.deepEqual(errors, []);
  console.log(remote ? 'Live assets' : 'Local assets', 'PASS: mobile pilot, desktop receipt, store onboarding, planning, offline, examples. API mocked.');
}

(async () => {
  const browser = await chromium.launch();
  try { await test(browser); } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
