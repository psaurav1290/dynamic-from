'use client'

import { useState, useEffect } from 'react'
import type { Parameter } from '@/lib/types'
import { isFieldVisible, isFieldEnabled, validateField } from '@/lib/conditional-evaluator'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'
import { CalendarIcon, Clock } from 'lucide-react'

type FormValues = Record<string, string | number | boolean | string[]>

interface DynamicFormProps {
  parameters: Parameter[]
  onSubmit: (values: FormValues) => void
}

export function DynamicForm({ parameters, onSubmit }: DynamicFormProps) {
  const [values, setValues] = useState<FormValues>({})
  const [errors, setErrors] = useState<Record<string, string | null>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  // Initialize default values
  useEffect(() => {
    const defaults: FormValues = {}
    parameters.forEach((param) => {
      if (param.defaultValue !== undefined) {
        defaults[param.name] = param.defaultValue
      } else if (param.type === 'boolean') {
        defaults[param.name] = false
      } else if (param.type === 'multi-select') {
        defaults[param.name] = []
      }
    })
    setValues(defaults)
  }, [parameters])

  const updateValue = (name: string, value: string | number | boolean | string[]) => {
    setValues((prev) => ({ ...prev, [name]: value }))
    setTouched((prev) => ({ ...prev, [name]: true }))

    // Validate on change
    const param = parameters.find((p) => p.name === name)
    if (param) {
      const error = validateField(param, value)
      setErrors((prev) => ({ ...prev, [name]: error }))
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validate all visible fields
    const newErrors: Record<string, string | null> = {}
    let hasErrors = false

    parameters.forEach((param) => {
      if (isFieldVisible(param, values)) {
        const error = validateField(param, values[param.name])
        newErrors[param.name] = error
        if (error) hasErrors = true
      }
    })

    setErrors(newErrors)
    setTouched(
      Object.fromEntries(parameters.map((p) => [p.name, true]))
    )

    if (!hasErrors) {
      // Only submit visible field values
      const submitValues: FormValues = {}
      parameters.forEach((param) => {
        if (isFieldVisible(param, values) && values[param.name] !== undefined) {
          submitValues[param.name] = values[param.name]
        }
      })
      onSubmit(submitValues)
    }
  }

  const renderField = (param: Parameter) => {
    const visible = isFieldVisible(param, values)
    const enabled = isFieldEnabled(param, values)
    const error = touched[param.name] ? errors[param.name] : null
    const value = values[param.name]

    if (!visible) return null

    const commonProps = {
      disabled: !enabled,
      'aria-invalid': !!error,
    }

    const renderInput = () => {
      switch (param.type) {
        case 'number':
          return (
            <Input
              type="number"
              value={value !== undefined ? String(value) : ''}
              onChange={(e) => updateValue(param.name, e.target.value ? Number(e.target.value) : '')}
              min={param.validation?.min}
              max={param.validation?.max}
              {...commonProps}
            />
          )

        case 'text':
          return (
            <Input
              type="text"
              value={String(value || '')}
              onChange={(e) => updateValue(param.name, e.target.value)}
              {...commonProps}
            />
          )

        case 'multiline':
          return (
            <Textarea
              value={String(value || '')}
              onChange={(e) => updateValue(param.name, e.target.value)}
              rows={4}
              {...commonProps}
            />
          )

        case 'select':
          return (
            <Select
              value={String(value || '')}
              onValueChange={(v) => updateValue(param.name, v)}
              disabled={!enabled}
            >
              <SelectTrigger className={cn(!enabled && 'opacity-50')}>
                <SelectValue placeholder="Select an option" />
              </SelectTrigger>
              <SelectContent>
                {param.options?.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )

        case 'multi-select': {
          const selectedValues = Array.isArray(value) ? value : []
          return (
            <div className="flex flex-wrap gap-2">
              {param.options?.map((opt) => (
                <label
                  key={opt}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2 rounded-md border cursor-pointer transition-colors',
                    selectedValues.includes(opt)
                      ? 'bg-primary/10 border-primary'
                      : 'bg-background border-input hover:bg-muted',
                    !enabled && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  <Checkbox
                    checked={selectedValues.includes(opt)}
                    onCheckedChange={(checked) => {
                      const newValue = checked
                        ? [...selectedValues, opt]
                        : selectedValues.filter((v) => v !== opt)
                      updateValue(param.name, newValue)
                    }}
                    disabled={!enabled}
                  />
                  <span className="text-sm">{opt}</span>
                </label>
              ))}
            </div>
          )
        }

        case 'boolean':
          return (
            <div className="flex items-center gap-2">
              <Checkbox
                id={param.name}
                checked={Boolean(value)}
                onCheckedChange={(checked) => updateValue(param.name, Boolean(checked))}
                disabled={!enabled}
              />
              <label
                htmlFor={param.name}
                className={cn('text-sm', !enabled && 'opacity-50')}
              >
                {param.label}
              </label>
            </div>
          )

        case 'date':
          return (
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !value && 'text-muted-foreground'
                  )}
                  disabled={!enabled}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {value ? format(new Date(String(value)), 'PPP') : 'Pick a date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={value ? new Date(String(value)) : undefined}
                  onSelect={(date) => updateValue(param.name, date ? format(date, 'yyyy-MM-dd') : '')}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          )

        case 'time':
          return (
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="time"
                value={String(value || '')}
                onChange={(e) => updateValue(param.name, e.target.value)}
                className="pl-10"
                {...commonProps}
              />
            </div>
          )

        case 'datetime':
          return (
            <Input
              type="datetime-local"
              value={String(value || '')}
              onChange={(e) => updateValue(param.name, e.target.value)}
              {...commonProps}
            />
          )

        default:
          return (
            <Input
              type="text"
              value={String(value || '')}
              onChange={(e) => updateValue(param.name, e.target.value)}
              {...commonProps}
            />
          )
      }
    }

    // Boolean fields render differently
    if (param.type === 'boolean') {
      return (
        <div key={param.name} className="py-2">
          {renderInput()}
          {error && <p className="text-sm text-destructive mt-1">{error}</p>}
        </div>
      )
    }

    return (
      <Field key={param.name}>
        <FieldLabel htmlFor={param.name}>
          {param.label}
          {param.required && <span className="text-destructive ml-1">*</span>}
        </FieldLabel>
        {renderInput()}
        {error && <p className="text-sm text-destructive mt-1">{error}</p>}
      </Field>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup className="mb-6">
        {parameters.map(renderField)}
      </FieldGroup>
      <Button type="submit" className="w-full">
        Run Model
      </Button>
    </form>
  )
}
