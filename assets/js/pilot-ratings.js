// The return message deliberately contains no free text from a store or AI output.
const PilotRatings = (() => {
  const channels = ['인스타그램', '네이버 플레이스', '쿠폰 문안', '리뷰 답글'];
  const labels = { ready: '바로 사용', edit: '조금 수정', retry: '다시 생성' };
  const reasons = [
    '말투가 매장과 안 맞음', '필요한 정보가 부족함', '문안이 너무 길거나 짧음',
    '가격·기간·혜택 등 사실 확인 필요', '결과 방향이 기대와 다름',
  ];
  const validId = id => typeof id === 'string' && /^[a-f0-9]{16}$/.test(id);
  function valid(item) {
    return channels.includes(item?.channel) && Object.hasOwn(labels, item.rating)
      && (!item.reason || (item.rating !== 'ready' && reasons.includes(item.reason)));
  }

  function format(rows) {
    const first = rows[0];
    if (!validId(first?.kitId) || !['ai', 'example'].includes(first.generation)) return '';
    const lines = [`Bloom 은빛 평가 v1 | ${first.generation === 'ai' ? 'AI' : '예시'} | ${first.kitId}`];
    for (const channel of channels) {
      const row = rows.find(item => item.channel === channel && item.source === 'pilot'
        && item.kitId === first.kitId && item.generation === first.generation && valid(item));
      if (row) lines.push([channel, labels[row.rating], row.reason].filter(Boolean).join(' | '));
    }
    return lines.length > 1 ? lines.join('\n') : '';
  }

  function parse(text) {
    if (typeof text !== 'string' || text.length > 600) return null;
    const [header, ...lines] = text.trim().split(/\r?\n/);
    const match = /^Bloom 은빛 평가 v1 \| (AI|예시) \| ([a-f0-9]{16})$/.exec(header);
    if (!match || !lines.length || lines.length > channels.length) return null;
    const rows = [];
    for (const line of lines) {
      const parts = line.split(' | ');
      const [channel, label, reason = ''] = parts;
      const rating = Object.keys(labels).find(key => labels[key] === label);
      const row = { channel, rating, reason, kitId: match[2], generation: match[1] === 'AI' ? 'ai' : 'example' };
      if (parts.length > 3 || !valid(row) || rows.some(other => other.channel === channel)) return null;
      rows.push(row);
    }
    return rows;
  }

  function merge(received, rows) {
    const result = [...received];
    const createdAt = new Date().toISOString();
    for (const row of rows) {
      const index = result.findIndex(old => old.kitId === row.kitId && old.channel === row.channel);
      const old = result[index];
      if (old && old.rating === row.rating && old.reason === row.reason && old.generation === row.generation) continue;
      if (old) result.splice(index, 1);
      result.unshift({ ...row, source: 'received', createdAt });
    }
    return result;
  }

  return { labels, valid, format, parse, merge };
})();
