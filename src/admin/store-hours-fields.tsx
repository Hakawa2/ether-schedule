import { Copy } from 'lucide-react'
import { useId, useState } from 'react'
import { useFormState, useWatch, type UseFormReturn } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { FieldDescription, FieldError, FieldLegend, FieldSet } from '@/components/ui/field'
import { FormField } from './form-field'
import { normalizeStoreTime, weekdays } from '@/agenda/store-details'
import type { StoreValues } from './schemas'

type HoursForm = Pick<UseFormReturn<StoreValues>, 'control' | 'register' | 'getValues' | 'setValue' | 'clearErrors'>

function DayHours({ index, form }: { index: number; form: HoursForm }) {
  const closed = useWatch({ control: form.control, name: `hours.${index}.closed` })
  const { errors } = useFormState({ control: form.control, name: `hours.${index}` })
  const day = weekdays[index]

  function timeInput(kind: 'opens' | 'closes', label: string) {
    const name = `hours.${index}.${kind}` as const
    const input = form.register(name)
    return <FormField {...input} label={label} aria-label={`${day} · ${label}`} inputMode="numeric" maxLength={5}
      placeholder="HH:mm" disabled={closed} error={errors.hours?.[index]?.[kind]?.message} onBlur={(event) => {
        const value = normalizeStoreTime(event.currentTarget.value)
        if (value !== event.currentTarget.value) form.setValue(name, value, { shouldDirty: true })
        void input.onBlur(event)
      }} />
  }

  return (
    <div className="grid gap-2 border-b py-3 last:border-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] sm:items-center">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <span className="font-medium">{day}</span>
        <label className="flex min-h-11 items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" aria-label={`${day} · Fechado`} className="size-4 accent-link"
            {...form.register(`hours.${index}.closed`)} /> Fechado
        </label>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {timeInput('opens', 'Abre às')}
        {timeInput('closes', 'Fecha às')}
      </div>
    </div>
  )
}

export function StoreHoursFields({ form, error }: { form: HoursForm; error?: string }) {
  const sourceId = useId()
  const [source, setSource] = useState(0)
  const [targets, setTargets] = useState<number[]>([])
  const [notice, setNotice] = useState('')

  function copyHours() {
    const interval = form.getValues(`hours.${source}`)
    for (const day of targets) {
      form.setValue(`hours.${day}`, { ...interval }, { shouldDirty: true, shouldValidate: true })
    }
    form.clearErrors('root.hours')
    setNotice(`Horário copiado para ${targets.map((day) => weekdays[day]).join(', ')}.`)
    setTargets([])
  }

  return (
    <FieldSet>
      <FieldLegend>Horário de funcionamento</FieldLegend>
      <FieldDescription>Use 24 horas, como 08:30 e 18:00, ou marque o dia como fechado.</FieldDescription>
      <details className="rounded-lg border bg-muted/50 px-4">
        <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-medium">
          <Copy className="size-4" aria-hidden="true" /> Copiar horário para outros dias
        </summary>
        <div className="flex flex-col items-start gap-3 pb-4">
          <div className="flex w-full max-w-xs flex-col gap-1 text-sm font-medium">
            <label htmlFor={sourceId}>Copiar de</label>
            <select id={sourceId} value={source} className="w-full min-w-0 rounded-md border border-input bg-surface-container-lowest px-2"
              onChange={(event) => {
                setSource(Number(event.currentTarget.value))
                setTargets([])
                setNotice('')
              }}>
              {weekdays.map((day, index) => <option key={day} value={index}>{day}</option>)}
            </select>
          </div>
          <fieldset className="w-full">
            <legend className="text-sm font-medium">Copiar para</legend>
            <div className="grid gap-x-4 sm:grid-cols-2">
              {weekdays.map((day, index) => index !== source && (
                <label key={day} className="flex min-h-11 items-center gap-2">
                  <input type="checkbox" className="size-4 accent-link" checked={targets.includes(index)}
                    onChange={(event) => {
                      const checked = event.currentTarget.checked
                      setTargets((previous) => checked ? [...previous, index] : previous.filter((target) => target !== index))
                      setNotice('')
                    }} /> {day}
                </label>
              ))}
            </div>
          </fieldset>
          <Button type="button" variant="outline" disabled={targets.length === 0} onClick={copyHours}>
            Aplicar aos dias selecionados
          </Button>
          {notice && <p role="status">{notice}</p>}
        </div>
      </details>
      <div>{weekdays.map((day, index) => <DayHours key={day} index={index} form={form} />)}</div>
      {error && <FieldError>{error}</FieldError>}
    </FieldSet>
  )
}
