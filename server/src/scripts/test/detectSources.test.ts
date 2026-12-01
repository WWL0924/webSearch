import assert from 'node:assert/strict'
import { test } from 'node:test'
import detectSources from '../../services/rag/detectSources'
import officialSources from '../../config/officialSources'

//

for (let item of officialSources) {
  let source = item.source
  test(`${item.key}返回来源路径`, async () => {
    for (let aliase of item.aliases) {
      const test1 = await detectSources(aliase)
      assert.deepEqual(test1, [source])
    }
  })
}


test('无匹配文本返回[]', async () => {
  const test1 = await detectSources('unrelated topic')
  assert.deepEqual(test1, [])
})

//
test('大小写不影响匹配', async () => {
  const test1 = await detectSources('React')
  assert.deepEqual(test1, ['data\\docs\\react'])
})

test('同时命中react和vite', async () => {
  const test1 = await detectSources('react和vite')
  assert.deepEqual(test1, ['data\\docs\\react', 'data\\docs\\vite'])
})

test('node:http 优先定位 Node.js，显式提到 MDN 时保留两个来源', async () => {
  assert.deepEqual(await detectSources('node:http'), ['data\\docs\\nodejs'])
  assert.deepEqual(await detectSources('MDN 和 node:http'), ['data\\docs\\mdn', 'data\\docs\\nodejs'])
})

test('Vitest 问题不会误命中 Vite', async () => {
  assert.deepEqual(await detectSources('Vitest 如何模拟函数？'), ['data\\docs\\vitest'])
})
