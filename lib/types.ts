// Validation rules for parameters
export interface ValidationRules {
  min?: number
  max?: number
  required?: boolean
  regex?: string
  allowedValues?: string[]
}

// Conditional visibility/enable rules
export interface ConditionalRule {
  field: string
  equals?: string | number | boolean
  notEquals?: string | number | boolean
}

// UI types for parameters
export type UIType =
  | 'number'
  | 'select'
  | 'multi-select'
  | 'boolean'
  | 'text'
  | 'multiline'
  | 'date'
  | 'time'
  | 'datetime'

// Parameter definition
export interface Parameter {
  name: string
  label: string
  type: UIType
  defaultValue?: string | number | boolean | string[]
  required?: boolean
  validation?: ValidationRules
  options?: string[]
  visibleIf?: ConditionalRule
  enabledIf?: ConditionalRule
  disabledIf?: ConditionalRule
}

// Model version configuration
export interface ModelVersion {
  version: string
  configYaml: string
}

// Model definition
export interface Model {
  id: string
  name: string
  description: string
  versions: ModelVersion[]
}

// Parsed YAML config
export interface ParsedConfig {
  modelName: string
  version: string | number
  params: Parameter[]
}
