// Explicit opt-in smoke check: one real production request, no customer data.
async function check() {
  const res = await fetch('https://eunbit-marketing.vercel.app/api/marketing-kit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic: '수제 케이크 예약 안내', category: '카페', storeName: '봄 연습 카페' }),
    signal: AbortSignal.timeout(45000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 || data.code === 'AI_UNAVAILABLE') {
      throw new Error('Bloom AI unavailable. Check production API credentials and redeploy.');
    }
    throw new Error(`Marketing kit request failed: HTTP ${res.status}`);
  }
  const kit = data.kit;
  const fields = [kit?.instagram?.caption, kit?.naver?.copyText, kit?.coupon?.body, kit?.reviewReply];
  if (!fields.every(text => typeof text === 'string' && text.trim())) throw new Error('Incomplete marketing kit');
  console.log('PASS: production returned four nonempty drafts.');
}

check().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
