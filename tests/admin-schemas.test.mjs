import assert from 'node:assert/strict'
import test from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({ configFile: false, server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true } })
const { completeStoreSchema, firstLoginSchema, inviteSchema, loginSchema, storeSchema, weekdays } =
  await vite.ssrLoadModule('/src/admin/schemas.ts')

const { eventSeriesSchema, priceToCents, rescheduleEventSchema } =
  await vite.ssrLoadModule('/src/admin/event-schemas.ts')

const { registrationSchema } = await vite.ssrLoadModule('/src/agenda/registration-schema.ts')

test.after(() => vite.close())

test('login requires email and password and accepts any email domain', () => {
  const login = loginSchema.safeParse({ email: ' Pessoa@Exemplo.org ', password: ' senha com espaço ' })
  assert.deepEqual(login.data, { email: 'pessoa@exemplo.org', password: ' senha com espaço ' })
  assert.equal(loginSchema.safeParse({ email: '', password: 'senha' }).success, false)
  assert.equal(loginSchema.safeParse({ email: 'pessoa@exemplo.org', password: '' }).success, false)
})

test('first login sends the normalized email, six-character code and chosen password together', () => {
  const input = { email: ' Loja@ETHER.com.br ', code: 'abz234', password: ' senha escolhida ' }
  assert.deepEqual(firstLoginSchema.safeParse(input).data, {
    email: 'loja@ether.com.br', code: 'ABZ234', password: ' senha escolhida ',
  })
  for (const code of ['', 'AB234', 'ABZ2345', 'AB0234']) {
    assert.equal(firstLoginSchema.safeParse({ ...input, code }).success, false)
  }
  assert.equal(firstLoginSchema.safeParse({ ...input, password: '' }).success, false)
})

test('representative invitation requires name, email identifier and telephone', () => {
  const representative = { name: 'Pessoa', identifier: 'pessoa', phone: '+55 11 95432-1234' }
  assert.equal(inviteSchema.safeParse(representative).success, true)
  for (const key of Object.keys(representative)) {
    assert.equal(inviteSchema.safeParse({ ...representative, [key]: '' }).success, false)
  }
  assert.equal(inviteSchema.safeParse({ ...representative, identifier: 'pessoa@example.org' }).success, false)
})

test('shop drafts can be incomplete; publication requires only name, address and hours', () => {
  const draft = { name: '', address: '', slug: '', phone: '', socialLinks: '',
    hours: weekdays.map(() => ({ closed: false, opens: '', closes: '' })) }
  assert.equal(storeSchema.safeParse(draft).success, true)
  assert.equal(completeStoreSchema.safeParse(draft).success, false)
  const shop = { ...draft, name: 'Loja Éther', address: 'Rua Éther, 100',
    hours: weekdays.map(() => ({ closed: false, opens: '09:00', closes: '18:00' })) }
  assert.equal(completeStoreSchema.safeParse(shop).success, true)
  assert.equal(completeStoreSchema.safeParse({ ...shop, socialLinks: 'javascript:alert(1)' }).success, false)
  shop.hours[0] = { closed: false, opens: '12:00', closes: '09:00' }
  assert.equal(completeStoreSchema.safeParse(shop).success, false)
  shop.hours[0] = { closed: true, opens: '', closes: '' }
  assert.equal(completeStoreSchema.safeParse(shop).success, true)
})

test('normalizes 24-hour store inputs and rejects unreadable profile palettes', () => {
  const shop = { name: 'Loja', address: 'Endereço da loja', slug: '', phone: '', socialLinks: '',
    hours: weekdays.map(() => ({ closed: false, opens: '830', closes: '1805' })) }
  assert.deepEqual(completeStoreSchema.parse(shop).hours[0], { closed: false, opens: '08:30', closes: '18:05' })
  assert.equal(storeSchema.safeParse({ ...shop, colors: { primary: '#14532D', secondary: '#FFFFFF', text: '#101010' } }).success, true)
  assert.equal(storeSchema.safeParse({ ...shop, colors: { primary: '#FEFEFE', secondary: '#FFFFFF', text: '#101010' } }).success, false)
  assert.equal(storeSchema.safeParse({ ...shop, colors: { primary: 'red', secondary: '', text: '' } }).success, false)
  assert.equal(storeSchema.safeParse({ ...shop, hours: shop.hours.map(day => ({ ...day, opens: '2400' })) }).success, false)
})


test('event series validates cadence, time, actual calendar dates and decimal prices', () => {
  const event = { title: 'Série quinzenal', cadence: '14', firstOn: '2028-02-29',
    startsTime: '18:30', price: '25,90', description: '', prizes: '' }
  assert.equal(eventSeriesSchema.safeParse(event).success, true)
  assert.equal(priceToCents(event.price), 2590)
  assert.equal(priceToCents(''), 0)
  assert.equal(eventSeriesSchema.safeParse({ ...event, cadence: '30' }).success, false)
  assert.equal(eventSeriesSchema.safeParse({ ...event, startsTime: '24:00' }).success, false)
  assert.equal(eventSeriesSchema.safeParse({ ...event, price: '1,234' }).success, false)
  assert.equal(rescheduleEventSchema.safeParse({ date: '2027-02-29' }).success, false)
})


test('public registrations require a nick and normalize the email', () => {
  assert.deepEqual(registrationSchema.safeParse({ nick: ' Éther 9 ', email: ' Player@Example.org ' }).data, {
    nick: 'Éther 9', email: 'player@example.org',
  })
  assert.equal(registrationSchema.safeParse({ nick: '', email: 'player@example.org' }).success, false)
  assert.equal(registrationSchema.safeParse({ nick: 'Player', email: 'player' }).success, false)
})
