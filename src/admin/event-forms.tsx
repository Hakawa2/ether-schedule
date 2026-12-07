import { zodResolver } from '@hookform/resolvers/zod'
import { useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { Button } from '@/components/ui/button'
import { ButtonProgressIcon } from '@/components/ui/button-progress-icon'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import type { AppClient } from '@/lib/supabase'
import { eventSeriesSchema, priceToCents, rescheduleEventSchema } from './event-schemas'
import type { EventSeries, EventStage } from './events-types'
import { FormField, FormNotice } from './form-field'

export const eventSelectClass = 'rounded-md border border-input bg-surface-container-lowest px-2'
const textAreaClass = 'resize-y rounded-md border border-input bg-surface-container-lowest p-3'

interface FormActions {
  client: AppClient
  onCancel: () => void
  onSaved: (message: string) => void
}

export function EventSeriesForm({ client, series, onCancel, onSaved }: FormActions & { series?: EventSeries }) {
  const [idempotencyId] = useState(() => crypto.randomUUID())
  const id = useId()
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<z.infer<typeof eventSeriesSchema>>({
    resolver: zodResolver(eventSeriesSchema),
    defaultValues: {
      title: series?.title ?? '',
      cadence: series?.cadence_days === 14 ? '14' : '7',
      firstOn: series?.first_on ?? '',
      startsTime: series?.starts_time.slice(0, 5) ?? '',
      description: series?.description ?? '',
      price: series ? (series.price_cents / 100).toFixed(2).replace('.', ',') : '',
      prizes: series?.prizes ?? '',
    },
  })

  const submit = handleSubmit(async (values) => {
    try {
      const { error } = await client.rpc('admin_save_event_series', {
        event_id: series?.id ?? idempotencyId,
        expected_revision: series?.revision ?? null,
        details: {
          title: values.title, cadence_days: Number(values.cadence), first_on: values.firstOn,
          starts_time: values.startsTime, description: values.description, price_cents: priceToCents(values.price),
          prizes: values.prizes,
        },
      })
      if (!error) onSaved(series ? 'Série atualizada.' : 'Série cadastrada.')
      else if (error.code === '22023') setError('firstOn', { message: 'A primeira etapa da programação precisa começar no futuro.' })
      else if (error.code === '40001') setError('root', { message: 'A série foi alterada. Feche o formulário e carregue os dados atualizados.' })
      else if (error.code === '42501') setError('root', { message: 'Você precisa de uma loja vinculada com cadastro concluído.' })
      else setError('root', { message: 'Não foi possível salvar a série. Tente novamente.' })
    } catch {
      setError('root', { message: 'Não foi possível conectar. Tente novamente.' })
    }
  })

  return (
    <Card>
      <CardHeader><CardTitle>{series ? 'Editar série' : 'Nova série'}</CardTitle></CardHeader>
      <CardContent>
        <form noValidate onSubmit={submit}>
          <FieldGroup>
            <FormField label="Título" required {...register('title')} error={errors.title?.message} />
            <FieldGroup className="grid sm:grid-cols-3">
              <Field>
                <FieldLabel htmlFor={id + '-cadence'}>Frequência</FieldLabel>
                <select id={id + '-cadence'} className={eventSelectClass} {...register('cadence')}>
                  <option value="7">Semanal</option>
                  <option value="14">Quinzenal</option>
                </select>
              </Field>
              <FormField label="Data inicial" type="date" required {...register('firstOn')}
                error={errors.firstOn?.message} hint={series ? 'Alterar a data remarca a primeira etapa futura.' : undefined} />
              <FormField label="Horário" type="time" required {...register('startsTime')} error={errors.startsTime?.message} />
            </FieldGroup>
            <FormField label="Preço (R$)" inputMode="decimal" hint="Deixe em branco para eventos gratuitos."
              {...register('price')} error={errors.price?.message} />
            <Field data-invalid={!!errors.description}>
              <FieldLabel htmlFor={id + '-description'}>Descrição</FieldLabel>
              <textarea id={id + '-description'} rows={3} maxLength={4000} aria-invalid={!!errors.description}
                aria-describedby={errors.description ? id + '-description-error' : undefined}
                className={textAreaClass} {...register('description')} />
              {errors.description && <FieldError id={id + '-description-error'}>{errors.description.message}</FieldError>}
            </Field>
            <Field data-invalid={!!errors.prizes}>
              <FieldLabel htmlFor={id + '-prizes'}>Premiações</FieldLabel>
              <textarea id={id + '-prizes'} rows={2} maxLength={4000} aria-invalid={!!errors.prizes}
                aria-describedby={errors.prizes ? id + '-prizes-error' : undefined}
                className={textAreaClass} {...register('prizes')} />
              {errors.prizes && <FieldError id={id + '-prizes-error'}>{errors.prizes.message}</FieldError>}
            </Field>
            {errors.root?.message && <FormNotice error>{errors.root.message}</FormNotice>}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
                <ButtonProgressIcon pending={isSubmitting} /> Salvar série
              </Button>
              <Button type="button" variant="outline" disabled={isSubmitting} onClick={onCancel}>Cancelar</Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}

export function RescheduleEventForm({ client, stage, onCancel, onSaved }: FormActions & { stage: EventStage }) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(rescheduleEventSchema),
    defaultValues: { date: stage.starts_on },
  })
  const submit = handleSubmit(async ({ date }) => {
    try {
      const { error } = await client.rpc('admin_reschedule_event_stage', {
        stage_id: stage.id, expected_revision: stage.series_revision, new_date: date,
      })
      if (!error) onSaved('Etapa remarcada.')
      else if (error.code === '22023') setError('date', { message: 'Escolha uma data futura que respeite a ordem das etapas.' })
      else if (error.code === '40001') setError('root', { message: 'A série foi alterada. Feche o formulário e carregue os dados atualizados.' })
      else setError('root', { message: 'Não foi possível remarcar a etapa. Confira o seu acesso e tente novamente.' })
    } catch {
      setError('root', { message: 'Não foi possível conectar. Tente novamente.' })
    }
  })

  return (
    <Card>
      <CardHeader><CardTitle>Remarcar {stage.title}</CardTitle></CardHeader>
      <CardContent>
        <form noValidate onSubmit={submit}>
          <FieldGroup>
            <FormField label="Nova data" type="date" required {...register('date')} error={errors.date?.message}
              hint="As próximas etapas da série passam a seguir esta data. As etapas anteriores permanecem no calendário." />
            {errors.root?.message && <FormNotice error>{errors.root.message}</FormNotice>}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
                <ButtonProgressIcon pending={isSubmitting} /> Confirmar remarcação
              </Button>
              <Button type="button" variant="outline" disabled={isSubmitting} onClick={onCancel}>Cancelar</Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
