'use client'

import { useState } from 'react'
import type { Parameter, UIType, ConditionalRule, ValidationRules } from '@/lib/types'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const UI_TYPES: { value: UIType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'multiline', label: 'Multiline Text' },
  { value: 'select', label: 'Select' },
  { value: 'multi-select', label: 'Multi-Select' },
  { value: 'boolean', label: 'Boolean' },
  { value: 'date', label: 'Date' },
  { value: 'time', label: 'Time' },
  { value: 'datetime', label: 'Date & Time' },
]

interface ParameterEditorProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  parameter?: Parameter | null
  onSubmit: (param: Parameter) => void
  existingNames: string[]
}

function createEmptyParameter(): Parameter {
  return {
    name: '',
    label: '',
    type: 'text',
    required: false,
  }
}

export function ParameterEditor({
  open,
  onOpenChange,
  parameter,
  onSubmit,
  existingNames,
}: ParameterEditorProps) {
  const isEditing = !!parameter
  const [param, setParam] = useState<Parameter>(parameter || createEmptyParameter())
  const [optionsText, setOptionsText] = useState(parameter?.options?.join('\n') || '')
  
  const handleOpenChange = (newOpen: boolean) => {
    if (newOpen) {
      setParam(parameter || createEmptyParameter())
      setOptionsText(parameter?.options?.join('\n') || '')
    }
    onOpenChange(newOpen)
  }

  const updateParam = <K extends keyof Parameter>(key: K, value: Parameter[K]) => {
    setParam((prev) => ({ ...prev, [key]: value }))
  }

  const updateValidation = (key: keyof ValidationRules, value: string | number | boolean) => {
    setParam((prev) => ({
      ...prev,
      validation: { ...prev.validation, [key]: value },
    }))
  }

  const updateVisibility = (key: keyof ConditionalRule, value: string) => {
    if (!value) {
      setParam((prev) => {
        const { visibleIf, ...rest } = prev
        return rest as Parameter
      })
      return
    }
    setParam((prev) => ({
      ...prev,
      visibleIf: { ...prev.visibleIf, field: prev.visibleIf?.field || '', [key]: value },
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const finalParam = { ...param }
    
    // Parse options for select/multi-select
    if (param.type === 'select' || param.type === 'multi-select') {
      finalParam.options = optionsText
        .split('\n')
        .map((o) => o.trim())
        .filter((o) => o.length > 0)
    }
    
    // Clean up validation
    if (finalParam.validation) {
      const { min, max, required, regex, allowedValues } = finalParam.validation
      if (min === undefined && max === undefined && !required && !regex && !allowedValues?.length) {
        delete finalParam.validation
      }
    }
    
    onSubmit(finalParam)
    onOpenChange(false)
  }

  const nameError =
    !isEditing &&
    param.name &&
    existingNames.includes(param.name)
      ? 'A parameter with this name already exists'
      : null

  const needsOptions = param.type === 'select' || param.type === 'multi-select'
  const isNumberType = param.type === 'number'

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Edit Parameter' : 'Add Parameter'}</DialogTitle>
            <DialogDescription>
              {isEditing
                ? 'Update parameter configuration'
                : 'Configure a new parameter for your model'}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="basic" className="mt-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">Basic</TabsTrigger>
              <TabsTrigger value="validation">Validation</TabsTrigger>
              <TabsTrigger value="conditions">Conditions</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 mt-4">
              <FieldGroup>
                <div className="grid grid-cols-2 gap-4">
                  <Field>
                    <FieldLabel htmlFor="param-name">Name</FieldLabel>
                    <Input
                      id="param-name"
                      value={param.name}
                      onChange={(e) => updateParam('name', e.target.value)}
                      placeholder="e.g., age"
                      required
                      disabled={isEditing}
                    />
                    {nameError && (
                      <p className="text-sm text-destructive mt-1">{nameError}</p>
                    )}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="param-label">Label</FieldLabel>
                    <Input
                      id="param-label"
                      value={param.label}
                      onChange={(e) => updateParam('label', e.target.value)}
                      placeholder="e.g., Age"
                      required
                    />
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="param-type">Type</FieldLabel>
                  <Select
                    value={param.type}
                    onValueChange={(value) => updateParam('type', value as UIType)}
                  >
                    <SelectTrigger id="param-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {UI_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                {needsOptions && (
                  <Field>
                    <FieldLabel htmlFor="param-options">Options (one per line)</FieldLabel>
                    <Textarea
                      id="param-options"
                      value={optionsText}
                      onChange={(e) => setOptionsText(e.target.value)}
                      placeholder="Option 1&#10;Option 2&#10;Option 3"
                      rows={4}
                    />
                  </Field>
                )}
                <Field>
                  <FieldLabel htmlFor="param-default">Default Value</FieldLabel>
                  <Input
                    id="param-default"
                    value={String(param.defaultValue || '')}
                    onChange={(e) => updateParam('defaultValue', e.target.value)}
                    placeholder="Optional default value"
                  />
                </Field>
                <div className="flex items-center gap-2">
                  <Switch
                    id="param-required"
                    checked={param.required || false}
                    onCheckedChange={(checked) => updateParam('required', checked)}
                  />
                  <FieldLabel htmlFor="param-required" className="mb-0">Required</FieldLabel>
                </div>
              </FieldGroup>
            </TabsContent>

            <TabsContent value="validation" className="space-y-4 mt-4">
              <FieldGroup>
                {isNumberType && (
                  <div className="grid grid-cols-2 gap-4">
                    <Field>
                      <FieldLabel htmlFor="validation-min">Minimum</FieldLabel>
                      <Input
                        id="validation-min"
                        type="number"
                        value={param.validation?.min ?? ''}
                        onChange={(e) =>
                          updateValidation('min', e.target.value ? Number(e.target.value) : undefined as unknown as number)
                        }
                        placeholder="No minimum"
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="validation-max">Maximum</FieldLabel>
                      <Input
                        id="validation-max"
                        type="number"
                        value={param.validation?.max ?? ''}
                        onChange={(e) =>
                          updateValidation('max', e.target.value ? Number(e.target.value) : undefined as unknown as number)
                        }
                        placeholder="No maximum"
                      />
                    </Field>
                  </div>
                )}
                <Field>
                  <FieldLabel htmlFor="validation-regex">Regex Pattern</FieldLabel>
                  <Input
                    id="validation-regex"
                    value={param.validation?.regex || ''}
                    onChange={(e) => updateValidation('regex', e.target.value)}
                    placeholder="e.g., ^[A-Z]{3}$"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Regular expression for validation (text fields only)
                  </p>
                </Field>
              </FieldGroup>
            </TabsContent>

            <TabsContent value="conditions" className="space-y-4 mt-4">
              <FieldGroup>
                <p className="text-sm text-muted-foreground">
                  Make this field visible only when another field has a specific value.
                </p>
                <Field>
                  <FieldLabel htmlFor="visible-field">Visible If Field</FieldLabel>
                  <Input
                    id="visible-field"
                    value={param.visibleIf?.field || ''}
                    onChange={(e) => updateVisibility('field', e.target.value)}
                    placeholder="e.g., country"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="visible-equals">Equals Value</FieldLabel>
                  <Input
                    id="visible-equals"
                    value={String(param.visibleIf?.equals || '')}
                    onChange={(e) => updateVisibility('equals', e.target.value)}
                    placeholder="e.g., US"
                  />
                </Field>
              </FieldGroup>
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!param.name || !param.label || !!nameError}>
              {isEditing ? 'Save Changes' : 'Add Parameter'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
