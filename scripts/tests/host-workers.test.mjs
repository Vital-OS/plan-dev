import test from 'node:test'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
test('standalone push is opt-in and cancels disposed authentication work', async () => {
  const source = readFileSync(new URL('../../training/6pack/sixpackCloud.js', import.meta.url), 'utf8')
  const fn = source.slice(source.indexOf('export function watchStandaloneSixpackPush')).replace('export ', '')
  let watch = 0,
    listens = 0,
    stops = 0,
    stopAuth = 0,
    cb
  const context = vm.createContext({
    auth: {},
    app: {},
    isNativeApp: false,
    onAuthStateChanged(_auth, f) {
      watch++
      cb = f
      return () => stopAuth++
    },
    isSixpackPushSupported: async () => true,
    listenForSixpackPush() {
      listens++
      return () => stops++
    },
    console,
  })
  vm.runInContext(fn, context)
  assert.equal(watch, 0, 'loading shared cloud code must not start a push receiver')
  const stop = context.watchStandaloneSixpackPush()
  assert.equal(watch, 1)
  await cb({ uid: 'fixture' })
  assert.equal(listens, 1)
  await cb(null)
  assert.equal(stops, 1)
  stop()
  assert.equal(stopAuth, 1)
  let resolve
  context.isSixpackPushSupported = () => new Promise((r) => (resolve = r))
  const dispose = context.watchStandaloneSixpackPush()
  const pending = cb({ uid: 'fixture' })
  dispose()
  resolve(true)
  await pending
  assert.equal(listens, 1, 'disposed async auth callback cannot resurrect receiver')
})

import { buildSw } from '../mini-app-shell/sw.mjs'
const config = JSON.parse(readFileSync(new URL('../../mini-app.json', import.meta.url))).apps.plan.sw
test('Plan worker leaves child apps and Firebase auth handlers to their own origin routes', () => {
  const handlers = {}
  const context = vm.createContext({
    URL,
    self: {
      registration: { scope: 'https://example.test/' },
      location: { origin: 'https://example.test' },
      addEventListener(type, fn) {
        handlers[type] = fn
      },
    },
  })
  vm.runInContext(buildSw({ appId: 'plan', sw: { ...config, extras: [] }, version: 'test' }), context)
  for (const path of ['/6pack', '/6pack/', '/skills/', '/skills/assets/app.js', '/videos/', '/__/auth/handler']) {
    let answered = false
    handlers.fetch({
      request: { url: 'https://example.test' + path, method: 'GET', mode: 'navigate', headers: { has: () => false } },
      respondWith() {
        answered = true
      },
    })
    assert.equal(answered, false, path + ' must bypass the parent app shell')
  }
})
