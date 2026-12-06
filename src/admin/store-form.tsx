import type { AppClient } from '@/lib/supabase'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, ImagePlus, Store } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { useForm, useWatch, type Control, type UseFormRegister } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { FormField, FormNotice } from './form-field'
import { completeStoreSchema, splitLinks, storeSchema, weekdays, type StoreValues } from './schemas'

import type { AdminStore } from './types'

const imageExtensions = new Map([['image/jpeg', 'jpg'], ['image/png', 'png'], ['image/webp', 'webp']])
const mediaKinds = ['logo', 'banner'] as const
type MediaKind = typeof mediaKinds[number]

function defaultValues(store: AdminStore | null): StoreValues {
  return {
    name: store?.name === 'Loja em cadastro' && !store.completed ? '' : store?.name ?? '',
    slug: store?.slug.startsWith('loja-' + store.id) ? '' : store?.slug ?? '',
    address: store?.address ?? '',
    phone: store?.phone ?? '',
    socialLinks: store?.social_links.join('\n') ?? '',
    hours: store?.hours ?? weekdays.map(() => ({ closed: false, opens: '', closes: '' })),
  }
}

function DayHours({ index, control, register }: {
  index: number
  control: Control<StoreValues>
  register: UseFormRegister<StoreValues>
}) {
  const closed = useWatch({ control, name: `hours.${index}.closed` })
  const day = weekdays[index]
  return (
    <div className="grid gap-2 border-b py-3 last:border-0 sm:grid-cols-[1fr_7rem_7rem] sm:items-center">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="min-w-28 text-sm font-medium">{day}</span>
        <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <input type="checkbox" className="accent-primary" {...register(`hours.${index}.closed`)} /> Fechado
        </label>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:contents">
        <Input type="time" aria-label={day + ' abertura'} disabled={closed} {...register(`hours.${index}.opens`)} />
        <Input type="time" aria-label={day + ' fechamento'} disabled={closed} {...register(`hours.${index}.closes`)} />
      </div>
    </div>
  )
}

function ImageField({ label, current, onChange }: { label: string; current: string | null; onChange: (file?: File) => void }) {
  const id = useId()
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="grid min-h-24 place-items-center overflow-hidden rounded-lg border bg-background">
        {current ? <img src={current} alt={label + ' atual'} className="h-24 max-w-full object-contain" />
          : <ImagePlus aria-hidden="true" className="size-6 text-muted-foreground" />}
      </div>
      <Input id={id} type="file" accept="image/jpeg,image/png,image/webp"
        onChange={(event) => onChange(event.currentTarget.files?.[0])} />
    </Field>
  )
}

export function StoreForm({ client, store, onSaved }: {
  client: AppClient; store: AdminStore | null; onSaved: (store: AdminStore) => void
}) {
  const { register, control, handleSubmit, reset, setError, setFocus,
    formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(storeSchema),
    defaultValues: defaultValues(store),
  })
  const [files, setFiles] = useState<Partial<Record<MediaKind, File>>>({})
  const [fileKey, setFileKey] = useState(0)
  const [feedback, setFeedback] = useState('')
  const storage = client.storage.from('store-media')

  function image(path: string | null | undefined, legacy?: string | null) {
    return path ? storage.getPublicUrl(path).data.publicUrl : legacy ?? null
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
    const finish = !!store?.completed || submitter?.value !== 'draft'

    void handleSubmit(async (values) => {
      setFeedback('')
      if (finish) {
        const validated = completeStoreSchema.safeParse(values)
        if (!validated.success) {
          for (const issue of validated.error.issues) {
            const field = issue.path[0]
            if (field === 'name' || field === 'address') setError(field, { message: issue.message })
            if (field === 'hours') setError('root.hours', {
              message: `${weekdays[Number(issue.path[1])] ?? 'Horário'}: ${issue.message}`,
            })
          }
          if (!values.name) setFocus('name')
          return
        }
      }

      for (const kind of mediaKinds) {
        const file = files[kind]
        if (file && (!imageExtensions.has(file.type) || file.size > 2_097_152)) {
          setError('root.save', { message: 'Use imagens JPEG, PNG ou WebP de até 2 MB.' })
          return
        }
      }

      const uploaded: string[] = []
      let committed = false
      try {
        let saved = store
        if (!saved) {
          const { data, error } = await client.rpc('admin_save_store', {
            details: {}, expected_revision: 0, finish: false, create_draft: true,
          })
          if (error || !data) throw new Error('Não foi possível iniciar o cadastro.')
          saved = data
          onSaved(saved)
        }

        const paths = { logo_path: saved.logo_path, banner_path: saved.banner_path }
        for (const kind of mediaKinds) {
          const file = files[kind]
          if (!file) continue
          const path = `${saved.id}/${kind}/${crypto.randomUUID()}.${imageExtensions.get(file.type)}`
          const { error } = await storage.upload(path, file)
          if (error) throw new Error('Não foi possível enviar a imagem. Tente novamente.')
          uploaded.push(path)
          paths[`${kind}_path`] = path
        }

        const { data, error } = await client.rpc('admin_save_store', {
          details: {
            name: values.name, slug: values.slug, address: values.address, phone: values.phone,
            hours: values.hours.map((day) => day.closed ? { closed: true, opens: '', closes: '' } : day),
            social_links: splitLinks(values.socialLinks),
            ...paths,
          },
          expected_revision: saved.revision,
          finish,
        })
        if (error?.code === '23505') throw new Error('Este slug já está em uso. Escolha outro.')
        if (error?.code === '40001') throw new Error('A loja foi alterada em outra sessão. Recarregue antes de editar.')
        if (error || !data) throw new Error('Não foi possível salvar a loja. Tente novamente.')
        committed = true
        reset(defaultValues(data))
        onSaved(data)
        setFiles({})
        setFileKey((key) => key + 1)
        setFeedback(finish ? 'Dados da loja salvos.' : 'Rascunho salvo.')
        const oldPaths = mediaKinds.flatMap((kind) => {
          const path = saved[`${kind}_path`]
          return path && path !== data[`${kind}_path`] ? [path] : []
        })
        if (oldPaths.length) await storage.remove(oldPaths).catch(() => undefined)
      } catch (error) {
        setError('root.save', { message: error instanceof Error ? error.message : 'Não foi possível salvar a loja.' })
      } finally {
        if (!committed && uploaded.length) await storage.remove(uploaded).catch(() => undefined)
      }
    })(event)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Store className="size-4" /> Dados da loja</CardTitle>
        <CardDescription>Nome, endereço e horário de funcionamento são obrigatórios para publicar.</CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={submit}>
          <FieldGroup>
            <FormField label="Nome da loja" required {...register('name')} error={errors.name?.message} />
            <FormField label="Endereço" autoComplete="street-address" required {...register('address')}
              error={errors.address?.message} />
            <FieldSet>
              <FieldLegend>Horário de funcionamento</FieldLegend>
              <FieldDescription>Informe abertura e fechamento para cada dia ou marque como fechado.</FieldDescription>
              <div>{weekdays.map((day, index) => <DayHours key={day} index={index} control={control} register={register} />)}</div>
              {errors.root?.hours?.message && <FieldError>{errors.root.hours.message}</FieldError>}
            </FieldSet>
            <FormField label="Slug" hint={store?.published
              ? 'Se ficar em branco, o endereço público atual será mantido.'
              : 'Se ficar em branco, usamos o nome para gerar o endereço público.'}
              {...register('slug')} error={errors.slug?.message} />
            <FormField label="Telefone da loja" type="tel" autoComplete="tel" {...register('phone')} />
            <Field data-invalid={!!errors.socialLinks}>
              <FieldLabel htmlFor="store-social-links">Redes sociais</FieldLabel>
              <textarea id="store-social-links" rows={3} aria-invalid={!!errors.socialLinks}
                aria-describedby="store-social-help"
                className="resize-y rounded-lg border border-input bg-transparent p-3 text-sm focus-visible:outline-2 focus-visible:outline-ring"
                {...register('socialLinks')} />
              <FieldDescription id="store-social-help">Um link por linha.</FieldDescription>
              {errors.socialLinks?.message && <FieldError>{errors.socialLinks.message}</FieldError>}
            </Field>
            <FieldSet>
              <FieldLegend>Imagens</FieldLegend>
              <FieldDescription>Arquivos JPEG, PNG ou WebP de até 2 MB ficam públicos pelo link após o envio.</FieldDescription>
              <FieldGroup className="grid sm:grid-cols-2" key={fileKey}>
                <ImageField label="Logo" current={image(store?.logo_path, store?.logo_url)}
                  onChange={(file) => setFiles((current) => ({ ...current, logo: file }))} />
                <ImageField label="Banner" current={image(store?.banner_path)}
                  onChange={(file) => setFiles((current) => ({ ...current, banner: file }))} />
              </FieldGroup>
            </FieldSet>
            {feedback && <FormNotice>{feedback}</FormNotice>}
            {errors.root?.save?.message && <FormNotice error>{errors.root.save.message}</FormNotice>}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" value="finish" disabled={isSubmitting}>
                <Check data-icon="inline-start" />
                {isSubmitting ? 'Salvando…' : store?.completed ? 'Salvar alterações' : 'Concluir cadastro'}
              </Button>
              {!store?.completed && <Button type="submit" value="draft" variant="outline" disabled={isSubmitting}>
                Salvar rascunho
              </Button>}
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
