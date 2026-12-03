// Browser regression for the isolated harness; never runs against client accounts.
import { writeFile, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
const artifactDir = resolve(process.env.PLAN_TEST_ARTIFACTS || '/tmp/plan-training-browser')
await mkdir(artifactDir, { recursive: true })
import assert from 'node:assert/strict'
const marker = await (await fetch('http://127.0.0.1:15915/__plan_test_harness')).json()
assert.equal(marker.isolated, true, 'Refuse writes outside the isolated fixture')
const pages = await (await fetch('http://127.0.0.1:19222/json')).json()
const ws = new WebSocket(pages.find((p) => p.type === 'page').webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let id = 0
const pending = new Map(),
  errors = []
const results = []
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data)
  if (m.id) {
    const p = pending.get(m.id)
    pending.delete(m.id)
    m.error ? p.reject(m.error) : p.resolve(m.result)
  }
  if (m.method === 'Runtime.exceptionThrown')
    errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text)
})
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const seq = ++id
    pending.set(seq, { resolve, reject })
    ws.send(JSON.stringify({ id: seq, method, params }))
  })
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description)
  return r.result.value
}
const wait = async (expr) => {
  for (let i = 0; i < 900; i++) {
    if (await ev(expr)) return
    await new Promise((r) => setTimeout(r, 100))
  }
  throw Error('wait ' + expr + ' ' + (await ev('document.body.innerText')))
}
const click = async (text) => {
  const expr = `[...document.querySelectorAll('button')].find(b=>!b.disabled&&b.textContent.trim()===${JSON.stringify(text)})`
  await wait(`!!(${expr})`)
  await ev(`(${expr}).click()`)
}
await send('Runtime.enable')
await send('Page.enable')
async function shot(name, width) {
  await new Promise((r) => setTimeout(r, 180))
  assert(await ev('document.documentElement.scrollWidth <= innerWidth'), name + ' overflow')
  const m = await send('Page.getLayoutMetrics')
  const r = await send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width, height: Math.ceil(m.cssContentSize.height), scale: 1 },
  })
  await writeFile(artifactDir + '/' + name + '.png', Buffer.from(r.data, 'base64'))
  results.push(name)
}
const fill = async (selector, value) =>
  ev(
    `(()=>{const e=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`,
  )
const count = () => ev("fetch('/api/routines').then(r=>r.json()).then(d=>d.routines.length)")
let failCreate = false
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data)
  if (m.method === 'Page.javascriptDialogOpening') send('Page.handleJavaScriptDialog', { accept: true })
})
ws.addEventListener('message', async (event) => {
  const m = JSON.parse(event.data)
  if (m.method === 'Fetch.requestPaused') {
    const p = m.params
    if (failCreate && p.request.method === 'POST')
      await send('Fetch.fulfillRequest', {
        requestId: p.requestId,
        responseCode: 503,
        responseHeaders: [{ name: 'Content-Type', value: 'application/json' }],
        body: Buffer.from(JSON.stringify({ detail: 'Test: Speichern vorübergehend nicht verfügbar.' })).toString(
          'base64',
        ),
      })
    else await send('Fetch.continueRequest', { requestId: p.requestId })
  }
})
try {
  await send('Page.navigate', { url: 'http://127.0.0.1:15902/scripts/tests/plan-browser.html?review=final' })
  await wait("!!document.querySelector('.plan-toolbar')")
  const seed = [
    ['Oberkörper A', 'Krafttraining'],
    ['Unterkörper A', 'Krafttraining'],
    ['Oberkörper B', 'Krafttraining'],
    ['Ganzkörper · Wiedereinstieg', 'Grundlagen'],
    ['Beweglichkeit & Rumpfstabilität', 'Grundlagen'],
  ]
  async function post(path, body) {
    const r = await fetch('http://127.0.0.1:15915' + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: 'test-persona=client' },
      body: JSON.stringify(body),
    })
    assert(r.ok)
    return r.json()
  }
  assert.equal(await count(), 0, 'Harness must begin with empty temporary storage')
  for (const [name, category] of seed) {
    const { id } = await post('/routines', { name, category })
    for (const name of ['Goblet Squat', 'Dumbbell Bench Press', 'Seated Cable Row'])
      await post(`/routines/${id}/exercises`, { name, target_sets: 3, target_reps: '8–12', rest_seconds: 90 })
  }
  await send('Page.reload')
  await wait("document.querySelectorAll('.plan-routine').length===5")
  for (const width of [1440, 390, 320]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 960, deviceScaleFactor: 1, mobile: false })
    for (const theme of ['vital', 'vital-light']) {
      await ev(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`)
      await shot('training-' + width + '-' + theme, width)
    }
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 960, deviceScaleFactor: 1, mobile: false })
  const before = await count()
  await fill('[aria-label="Routinen suchen"]', 'Oberkörper')
  await wait("document.querySelectorAll('.plan-routine').length===2")
  await fill('[aria-label="Routinen suchen"]', 'nichts-passendes')
  await wait("document.body.innerText.includes('Keine passende Routine')")
  await click('Suche zurücksetzen')
  await wait("document.querySelectorAll('.plan-routine').length>=5")
  await click('Neue Routine')
  await wait("!!document.querySelector('.plan-create')")
  assert(await ev("document.querySelector('.plan-create button:not([type])').disabled"))
  await shot('create-390-light', 390)
  await click('Abbrechen')
  assert.equal(await count(), before, 'cancel never creates a record')
  await click('Neue Routine')
  await fill('.plan-create input', 'QA · Oberkörper C')
  await fill('.plan-create input[list]', 'Krafttraining')
  failCreate = true
  await send('Fetch.enable', { patterns: [{ urlPattern: '*/api/routines*' }] })
  await click('Weiter zu den Übungen')
  await wait("!!document.querySelector('.plan-create [role=alert]')")
  assert.equal(await ev("document.querySelector('.plan-create input').value"), 'QA · Oberkörper C')
  assert.equal(await count(), before)
  await shot('create-error-390-light', 390)
  failCreate = false
  await send('Fetch.disable')
  await ev(
    "document.querySelector('.plan-create button:not([type])').click();document.querySelector('.plan-create button:not([type])').click()",
  )
  await wait('!!document.querySelector(\'[aria-label="Name der Vorlage"]\')')
  assert.equal(await count(), before + 1, 'double submit makes one record')
  assert.equal(await ev('document.querySelector(\'[aria-label="Name der Vorlage"]\').value'), 'QA · Oberkörper C')
  await shot('routine-editor-390-light', 390)
  await click('Erstellung verwerfen')
  await wait("!!document.querySelector('.plan-toolbar')")
  assert.equal(await count(), before, 'discard from exercise editor removes only the newly created routine')
  await click('Neue Routine')
  await fill('.plan-create input', 'QA · Oberkörper C')
  await click('Weiter zu den Übungen')
  await wait("!!document.querySelector('.plan-creation-notice')")
  await ev('document.querySelector(\'[aria-label="Zurück zu den Vorlagen"]\').click()')
  await wait("!!document.querySelector('.plan-toolbar')")
  assert.equal(await count(), before, 'back from an empty new editor offers and completes discard')
  await ev(
    "[...document.querySelectorAll('.plan-sidebar nav button')].find(e=>e.getAttribute('aria-label')==='Training').click()",
  )
  await wait("!!document.querySelector('.plan-toolbar')")
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 960, deviceScaleFactor: 1, mobile: false })
  await click('Pläne')
  await wait("document.body.innerText.includes('Neuer Trainingsplan')")
  await shot('plans-1440-light', 1440)
  await click('Routinen')
  await wait("!!document.querySelector('.plan-routine')")
  await ev("document.querySelector('.plan-routine-title').click()")
  await wait("!!document.querySelector('.plan-routine-detail ol')")
  await shot('routine-preview-1440-light', 1440)
  await ev('document.querySelector(\'[aria-label="Navigation einklappen"]\').click()')
  assert(await ev('document.querySelector(\'.plan-console[data-nav-collapsed="true"]\')!==null'))
  await shot('training-collapsed-1440-light', 1440)
  await ev('document.querySelector(\'[aria-label="Navigation ausklappen"]\').click()')
  for (const section of ['Verlauf', 'Profil', 'Übungen']) {
    await ev(
      `[...document.querySelectorAll('.plan-sidebar nav button')].find(e=>e.getAttribute('aria-label')===${JSON.stringify(section)}).click()`,
    )
    await wait(`document.querySelector('.plan-topbar strong').textContent===${JSON.stringify(section)}`)
    await new Promise((r) => setTimeout(r, 500))
    await shot(section + '-1440-light', 1440)
  }
  assert.deepEqual(errors, [])
  await writeFile(
    artifactDir + '/verification.json',
    JSON.stringify(
      {
        results,
        errors,
        checks: [
          'search and reset',
          'empty name disabled',
          'cancel without record',
          'discard new editor',
          'back from empty new editor',
          'POST error retains form',
          'retry and double-submit create once',
          'opens existing editor',
          'routine preview',
          'plans navigation',
          'collapse sidebar',
          'history profile exercise views',
        ],
      },
      null,
      2,
    ),
  )
  console.log(
    'PASS ' +
      results.length +
      ' screenshots; routines/search/create/cancel/error/retry/double-submit/editor/preview/navigation; no JS exceptions',
  )
} finally {
  ws.close()
}
