import yaml from 'js-yaml'
import type { ParsedConfig, Parameter } from './types'

export function parseYaml(yamlString: string): ParsedConfig | null {
  try {
    const parsed = yaml.load(yamlString) as ParsedConfig
    return parsed
  } catch {
    return null
  }
}

export function stringifyYaml(config: ParsedConfig): string {
  return yaml.dump(config, {
    indent: 2,
    lineWidth: -1,
    noRefs: true,
    sortKeys: false,
  })
}

export function createDefaultConfig(modelName: string, version: string): ParsedConfig {
  return {
    modelName,
    version,
    params: [],
  }
}

export function parametersToYaml(
  modelName: string,
  version: string,
  params: Parameter[]
): string {
  const config: ParsedConfig = {
    modelName,
    version,
    params,
  }
  return stringifyYaml(config)
}

export function yamlToParameters(yamlString: string): Parameter[] {
  const parsed = parseYaml(yamlString)
  if (!parsed || !parsed.params) return []
  return parsed.params
}
