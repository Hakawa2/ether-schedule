import { StoreProfile } from '@/agenda/store-profile'
import { defaultStoreProfileColors, storeColorKeys, storePaletteError } from '@/agenda/store-profile-colors'
import type { AppClient } from '@/lib/supabase'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Store } from 'lucide-react'
import { useEffect, useId, useState, type FormEvent } from 'react'
import { useForm, useWatch, type Control, type UseFormReturn } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { ButtonProgressIcon } from '@/components/ui/button-progress-icon'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { FormField, FormNotice } from './form-field'
import { completeStoreSchema, splitLinks, storeSchema, weekdays, type StoreValues } from './schemas'
import { StoreHoursFields } from './store-hours-fields'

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
    colors: { primary: store?.color_primary ?? '', secondary: store?.color_secondary ?? '', text: store?.color_text ?? '' },
  }
}

function ImageField({ label, onChange }: { label: string; onChange: (file?: File) => void }) {
  const id = useId()
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input id={id} type="file" accept="image/jpeg,image/png,image/webp"
        onChange={(event) => onChange(event.currentTarget.files?.[0])} />
    </Field>
  )
}

function useLocalImage(file?: File) {
  const [image, setImage] = useState<{ file: File; url: string }>()
  useEffect(() => {
    if (!file || !imageExtensions.has(file.type) || file.size > 2_097_152) return
    const url = URL.createObjectURL(file)
    setImage({ file, url })
    return () => URL.revokeObjectURL(url)
  }, [file])
  return image?.file === file ? image?.url : undefined
}

function StoreFormPreview({ control, files, logo, banner }: {
  control: Control<StoreValues>
  files: Partial<Record<MediaKind, File>>
  logo: string | null
  banner: string | null
}) {
  const [name, address, phone, socialLinks, hours, colors] = useWatch({
    control, name: ['name', 'address', 'phone', 'socialLinks', 'hours', 'colors'],
  })
  const localLogo = useLocalImage(files.logo)
  const localBanner = useLocalImage(files.banner)
  return (
    <section id="previa-da-loja" tabIndex={-1} aria-label="Prévia do perfil" className="flex scroll-mt-4 flex-col gap-2">
      <h2 className="font-semibold">Prévia do perfil</h2>
      <p className="text-sm text-muted-foreground">Veja suas alterações antes de salvar.</p>
      <StoreProfile preview name={name.trim() || 'Sua loja'} address={address.trim()} phone={phone.trim()}
        socialLinks={splitLinks(socialLinks)} hours={hours} colors={colors} logo={localLogo ?? logo} banner={localBanner ?? banner} />
    </section>
  )
}

const colorFields = {
  primary: 'Cor primária',
  secondary: 'Cor secundária',
  text: 'Cor do texto',
}

function StoreColorFields({ form, error }: {
  form: Pick<UseFormReturn<StoreValues>, 'control' | 'register' | 'setValue'>
  error?: string
}) {
  const colors = useWatch({ control: form.control, name: 'colors' })
  const errorId = useId()
  const message = colors ? storePaletteError(colors) : error
  return (
    <FieldSet aria-describedby={message ? errorId : undefined}>
      <FieldLegend>Cores do perfil</FieldLegend>
      <FieldDescription>Use #RRGGBB ou abra o seletor de cor. Campos vazios usam as cores do tema.</FieldDescription>
      <FieldGroup className="grid gap-3 lg:grid-cols-3">
        {storeColorKeys.map((key) => {
          const label = colorFields[key]
          const sample = defaultStoreProfileColors.light[key]
          const value = colors?.[key]?.trim() ?? ''
          return <FormField key={key} label={label} maxLength={7} placeholder={sample}
            spellCheck={false} {...form.register(`colors.${key}`)}
            suffix={<Input type="color" aria-label={`Escolher ${label.toLowerCase()}`}
              className="size-11 shrink-0 p-1" value={/^#[\da-f]{6}$/i.test(value) ? value : sample}
              onChange={(event) => form.setValue(`colors.${key}`, event.currentTarget.value, { shouldDirty: true, shouldValidate: true })} />} />
        })}
      </FieldGroup>
      {message && <FieldError id={errorId}>{message}</FieldError>}
    </FieldSet>
  )
}

export function StoreForm({ client, store, onSaved }: {
  client: AppClient; store: AdminStore | null; onSaved: (store: AdminStore) => void
}) {
  const form = useForm({
    resolver: zodResolver(storeSchema),
    defaultValues: defaultValues(store),
  })
  const { register, control, handleSubmit, reset, setError, setFocus, formState: { errors, isSubmitting } } = form
  const [files, setFiles] = useState<Partial<Record<MediaKind, File>>>({})
  const [fileKey, setFileKey] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [savingDraft, setSavingDraft] = useState(false)
  const storage = client.storage.from('store-media')

  function image(path: string | null | undefined, legacy?: string | null) {
    return path ? storage.getPublicUrl(path).data.publicUrl : legacy ?? null
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    if (isSubmitting) {
      event.preventDefault()
      return
    }
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
    const finish = !!store?.completed || submitter?.value !== 'draft'
    setSavingDraft(!finish)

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
              color_primary: values.colors?.primary ?? '',
              color_secondary: values.colors?.secondary ?? '',
              color_text: values.colors?.text ?? '',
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
        <a href="#previa-da-loja" className="inline-flex min-h-11 w-fit items-center text-link underline underline-offset-4">Ver prévia do perfil</a>
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={submit}>
          <FieldGroup>
            <FormField label="Nome da loja" required {...register('name')} error={errors.name?.message} />
            <FormField label="Endereço" autoComplete="street-address" required {...register('address')}
              error={errors.address?.message} />
            <StoreHoursFields form={form} error={errors.root?.hours?.message} />
            <FormField label="Slug" hint={store?.published
              ? 'Se ficar em branco, o endereço público atual será mantido.'
              : 'Se ficar em branco, usamos o nome para gerar o endereço público.'}
              {...register('slug')} error={errors.slug?.message} />
            <FormField label="Telefone da loja" type="tel" autoComplete="tel" {...register('phone')} />
            <Field data-invalid={!!errors.socialLinks}>
              <FieldLabel htmlFor="store-social-links">Redes sociais</FieldLabel>
              <textarea id="store-social-links" rows={3} aria-invalid={!!errors.socialLinks}
                aria-describedby="store-social-help"
                className="resize-y rounded-md border border-input bg-surface-container-lowest p-3"
                {...register('socialLinks')} />
              <FieldDescription id="store-social-help">Um link por linha.</FieldDescription>
              {errors.socialLinks?.message && <FieldError>{errors.socialLinks.message}</FieldError>}
            </Field>
            <FieldSet>
              <FieldLegend>Imagens</FieldLegend>
              <FieldDescription>Arquivos JPEG, PNG ou WebP de até 2 MB ficam públicos pelo link após o envio.</FieldDescription>
              <FieldGroup className="grid sm:grid-cols-2" key={fileKey}>
                <ImageField label="Logo"
                  onChange={(file) => setFiles((current) => ({ ...current, logo: file }))} />
                <ImageField label="Banner"
                  onChange={(file) => setFiles((current) => ({ ...current, banner: file }))} />
              </FieldGroup>
            </FieldSet>
            <StoreColorFields form={form} error={errors.colors?.message} />
            <StoreFormPreview control={control} files={files}
              logo={image(store?.logo_path, store?.logo_url)} banner={image(store?.banner_path)} />
            {feedback && <FormNotice tone="success">{feedback}</FormNotice>}
            {errors.root?.save?.message && <FormNotice error>{errors.root.save.message}</FormNotice>}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" value="finish" disabled={isSubmitting} aria-busy={isSubmitting && !savingDraft}>
                <ButtonProgressIcon pending={isSubmitting && !savingDraft} icon={Check} />
                {store?.completed ? 'Salvar alterações' : 'Concluir cadastro'}
              </Button>
              {!store?.completed && <Button type="submit" value="draft" variant="outline" disabled={isSubmitting}
                aria-busy={isSubmitting && savingDraft}>
                <ButtonProgressIcon pending={isSubmitting && savingDraft} /> Salvar rascunho
              </Button>}
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
