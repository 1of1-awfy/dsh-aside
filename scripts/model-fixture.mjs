// Loopback-only provider for DSH integration tests with synthetic data.
// Deliberately logs only test marker names, never prompts, headers or model content.
import http from 'node:http'
import { setTimeout as wait } from 'node:timers/promises'
http
  .createServer(async (req, res) => {
    if (req.url.endsWith('/models')) {
      res.setHeader('Content-Type', 'application/json')
      return res.end(
        JSON.stringify({
          data: [{ id: 'deepseek-flash', type: 'model', display_name: 'Fixture' }],
          has_more: false,
        }),
      )
    }
    if (!req.url.endsWith('/messages')) return res.writeHead(404).end()
    let raw = ''
    for await (const chunk of req) raw += chunk
    const data = JSON.parse(raw)
    const aside = raw.includes('By-The-Way')
    const tags = [...new Set(raw.match(/TEST_[A-Z0-9_]+/g))]
    console.log(
      new Date().toISOString(),
      aside ? 'aside' : 'main',
      tags,
      'tools',
      data.tools?.length ?? 0,
    )
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' })
    const send = (type, fields) =>
      res.write('event: ' + type + '\ndata: ' + JSON.stringify({ type, ...fields }) + '\n\n')
    send('message_start', {
      message: {
        type: 'message',
        id: 'msg_' + Date.now(),
        model: data.model,
        role: 'assistant',
        content: [],
        stop_reason: null,
        usage: { input_tokens: 30, output_tokens: 0 },
      },
    })
    send('content_block_start', { index: 0, content_block: { type: 'text', text: '' } })
    const main = [
      'TEST_MAIN retryLimit = 3\n\n',
      'retryLimit = 5\n\n',
      '进度 1\n\n',
      '进度 2\n\n',
      '主任务已完成',
    ]
    if (
      aside &&
      (data.tools?.length || (raw.includes('TEST_ASIDE_') && /TEST_START_|TEST_MAIN/.test(raw)))
    ) {
      console.error('FAIL: unexpected tools or main-session marker')
      return res.destroy()
    }
    const parts = raw.includes('TEST_CODE')
      ? ['第一段\n\n', '```js\nconst n = 5\n```\n\n', '第二段']
      : aside
      ? raw.includes('TEST_FOLLOW')
        ? ['新差值', '是 3。']
        : ['第一个上限为 3，', '第二个为 5，', '差值是 2。']
      : main
    for (const text of parts) {
      if (res.destroyed) return
      send('content_block_delta', { index: 0, delta: { type: 'text_delta', text } })
      await wait(
        aside ? (raw.includes('TEST_SLOW') ? 1300 : 120) : raw.includes('TEST_START') ? 2500 : 50,
      )
    }
    send('content_block_stop', { index: 0 })
    send('message_delta', {
      delta: { stop_reason: 'end_turn', stop_sequence: null },
      usage: { output_tokens: 25 },
    })
    send('message_stop', {})
    res.end()
  })
  .listen(49378, '127.0.0.1', () => console.log('Fixture ready on loopback'))
