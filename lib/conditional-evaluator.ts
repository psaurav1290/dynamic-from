import type { ConditionalRule, Parameter } from './types'

type FormValues = Record<string, string | number | boolean | string[]>

export function evaluateCondition(
  rule: ConditionalRule | undefined,
  formValues: FormValues
): boolean {
  if (!rule) return true

  const fieldValue = formValues[rule.field]

  if (rule.equals !== undefined) {
    // Handle array comparison for multi-select
    if (Array.isArray(fieldValue)) {
      return fieldValue.includes(String(rule.equals))
    }
    // Handle boolean comparison
    if (typeof rule.equals === 'boolean') {
      return fieldValue === rule.equals
    }
    return String(fieldValue) === String(rule.equals)
  }

  if (rule.notEquals !== undefined) {
    if (Array.isArray(fieldValue)) {
      return !fieldValue.includes(String(rule.notEquals))
    }
    if (typeof rule.notEquals === 'boolean') {
      return fieldValue !== rule.notEquals
    }
    return String(fieldValue) !== String(rule.notEquals)
  }

  return true
}

export function isFieldVisible(
  param: Parameter,
  formValues: FormValues
): boolean {
  return evaluateCondition(param.visibleIf, formValues)
}

export function isFieldEnabled(
  param: Parameter,
  formValues: FormValues
): boolean {
  // Check enabledIf (if defined, field is enabled when condition is true)
  if (param.enabledIf) {
    return evaluateCondition(param.enabledIf, formValues)
  }
  
  // Check disabledIf (if defined, field is disabled when condition is true)
  if (param.disabledIf) {
    return !evaluateCondition(param.disabledIf, formValues)
  }
  
  return true
}

export function validateField(
  param: Parameter,
  value: string | number | boolean | string[] | undefined
): string | null {
  // Check required
  if (param.required || param.validation?.required) {
    if (value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) {
      return `${param.label} is required`
    }
  }

  // Skip other validations if value is empty and not required
  if (value === undefined || value === '') return null

  const validation = param.validation

  if (!validation) return null

  // Number validation
  if (param.type === 'number' && typeof value === 'number') {
    if (validation.min !== undefined && value < validation.min) {
      return `${param.label} must be at least ${validation.min}`
    }
    if (validation.max !== undefined && value > validation.max) {
      return `${param.label} must be at most ${validation.max}`
    }
  }

  // Regex validation for text
  if ((param.type === 'text' || param.type === 'multiline') && validation.regex) {
    const regex = new RegExp(validation.regex)
    if (!regex.test(String(value))) {
      return `${param.label} has an invalid format`
    }
  }

  // Allowed values validation
  if (validation.allowedValues && validation.allowedValues.length > 0) {
    const allowedSet = new Set(validation.allowedValues)
    if (Array.isArray(value)) {
      const invalid = value.filter((v) => !allowedSet.has(v))
      if (invalid.length > 0) {
        return `${param.label} contains invalid values: ${invalid.join(', ')}`
      }
    } else if (!allowedSet.has(String(value))) {
      return `${param.label} must be one of: ${validation.allowedValues.join(', ')}`
    }
  }

  return null
}
