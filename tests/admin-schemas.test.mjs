import assert from 'node:assert/strict'
import test from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({ configFile: false, server: { middlewareMode: true, ws: false } })
const { completeStoreSchema, inviteSchema, loginSchema, storeSchema, weekdays } =
  await vite.ssrLoadModule('/src/admin/schemas.ts')

test.after(() => vite.close())

test('login requires email and password and accepts any email domain', () => {
  const login = loginSchema.safeParse({ email: ' Pessoa@Exemplo.org ', password: ' senha com espaço ' })
  assert.deepEqual(login.data, { email: 'pessoa@exemplo.org', password: ' senha com espaço ' })
  assert.equal(loginSchema.safeParse({ email: '', password: 'senha' }).success, false)
  assert.equal(loginSchema.safeParse({ email: 'pessoa@exemplo.org', password: '' }).success, false)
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
