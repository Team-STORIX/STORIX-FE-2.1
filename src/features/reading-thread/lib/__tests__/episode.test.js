const assert = require('node:assert/strict')
const test = require('node:test')

const loadModule = () => import('../episode.ts')

const memos = (...episodes) => episodes.map((episode) => ({ episode }))
const shape = (entries) =>
  entries.map((entry) => (entry.kind === 'memo' ? entry.memo.episode : `me:${entry.episode}`))

test('my progress sits after the last memo at or below it', async () => {
  const { buildTimeline } = await loadModule()

  assert.deepEqual(shape(buildTimeline(memos(1, 12, 20), 13)), [1, 12, 'me:13', 20])
  // Same episode as a memo: the marker follows that memo.
  assert.deepEqual(shape(buildTimeline(memos(1, 12, 20), 12)), [1, 12, 'me:12', 20])
  assert.deepEqual(shape(buildTimeline(memos(5, 8), 1)), ['me:1', 5, 8])
  assert.deepEqual(shape(buildTimeline(memos(5, 8), 30)), [5, 8, 'me:30'])
})

test('no progress means no marker', async () => {
  const { buildTimeline } = await loadModule()

  assert.deepEqual(shape(buildTimeline(memos(1, 2), null)), [1, 2])
  assert.deepEqual(shape(buildTimeline(memos(1, 2), undefined)), [1, 2])
  assert.deepEqual(shape(buildTimeline([], null)), [])
})

test('a marker past the loaded memos waits for the next page', async () => {
  const { buildTimeline } = await loadModule()

  assert.deepEqual(shape(buildTimeline(memos(1, 2), 40, false)), [1, 2])
  // Inside the loaded range it is placed even before the last page.
  assert.deepEqual(shape(buildTimeline(memos(1, 50), 40, false)), [1, 'me:40', 50])
})

test('the next episode follows my progress within server limits', async () => {
  const { nextEpisodeAfter, READING_THREAD_EPISODE_MAX } = await loadModule()

  assert.equal(nextEpisodeAfter(null), 1)
  assert.equal(nextEpisodeAfter(0), 1)
  assert.equal(nextEpisodeAfter(147), 148)
  assert.equal(nextEpisodeAfter(READING_THREAD_EPISODE_MAX), READING_THREAD_EPISODE_MAX)
})

test('episode input keeps digits only, without leading zeros, capped at 99999', async () => {
  const { sanitizeEpisodeInput, clampEpisode } = await loadModule()

  assert.equal(sanitizeEpisodeInput('012a3'), '123')
  assert.equal(sanitizeEpisodeInput('000'), '')
  assert.equal(sanitizeEpisodeInput('123456'), '99999')
  assert.equal(clampEpisode(0), 1)
  assert.equal(clampEpisode(12.7), 12)
  assert.equal(clampEpisode(Number.NaN), 1)
})
