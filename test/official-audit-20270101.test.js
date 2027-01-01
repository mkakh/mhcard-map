import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const cards = JSON.parse(readFileSync(new URL('../data/locations.json', import.meta.url), 'utf8'));
test('2027-01-01 official card image and page match Sendai Golden Slumber', () => {
  const card = cards.find(c => c.id === '04-100-a-01');
  assert.deepEqual(card.officialDesignNames, ['ゴールデンスランバー']);
  assert.match(card.imageUrl, /04-100-A-01/);
  assert.equal(card.place, 'せんだいメディアテーク');
});
test('2027-01-01 Nishitokyo Atashinchi identity does not restart exhausted card', () => {
  const card = cards.find(c => c.id === '13-229-a-01');
  assert.deepEqual(card.officialDesignNames, ['あたしンち']);
  assert.equal(card.status, '休止中');
  assert.match(card.stock, /配布終了/);
});

test('Koka old Tsuchiyama stock is an attributed observation without pin or live stock inference', () => { const c=cards.find(c=>c.id==='25-209-d-01'); assert.match(c.stock,/在庫あり/); assert.match(c.stock,/当日の在庫は要確認/); assert.equal(c.status,'要確認'); assert.equal(c.place,'道の駅あいの土山'); });
