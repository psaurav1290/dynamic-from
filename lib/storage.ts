import type { Model } from './types'
import { demoModels } from './demo-data'

const STORAGE_KEY = 'model-runner-models'

export function initializeStorage(): Model[] {
  if (typeof window === 'undefined') return demoModels
  
  const stored = localStorage.getItem(STORAGE_KEY)
  
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoModels))
    return demoModels
  }
  
  try {
    return JSON.parse(stored)
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoModels))
    return demoModels
  }
}

export function getModels(): Model[] {
  if (typeof window === 'undefined') return demoModels
  
  const stored = localStorage.getItem(STORAGE_KEY)
  
  if (!stored) {
    return initializeStorage()
  }
  
  try {
    return JSON.parse(stored)
  } catch {
    return initializeStorage()
  }
}

export function saveModels(models: Model[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(models))
}

export function getModel(id: string): Model | undefined {
  const models = getModels()
  return models.find((m) => m.id === id)
}

export function createModel(model: Omit<Model, 'id'>): Model {
  const models = getModels()
  const newModel: Model = {
    ...model,
    id: `model-${Date.now()}`,
  }
  models.push(newModel)
  saveModels(models)
  return newModel
}

export function updateModel(id: string, updates: Partial<Model>): Model | null {
  const models = getModels()
  const index = models.findIndex((m) => m.id === id)
  
  if (index === -1) return null
  
  models[index] = { ...models[index], ...updates }
  saveModels(models)
  return models[index]
}

export function deleteModel(id: string): boolean {
  const models = getModels()
  const filtered = models.filter((m) => m.id !== id)
  
  if (filtered.length === models.length) return false
  
  saveModels(filtered)
  return true
}

export function addVersion(
  modelId: string,
  version: string,
  configYaml: string
): boolean {
  const models = getModels()
  const model = models.find((m) => m.id === modelId)
  
  if (!model) return false
  
  model.versions.push({ version, configYaml })
  saveModels(models)
  return true
}

export function updateVersion(
  modelId: string,
  versionName: string,
  configYaml: string
): boolean {
  const models = getModels()
  const model = models.find((m) => m.id === modelId)
  
  if (!model) return false
  
  const version = model.versions.find((v) => v.version === versionName)
  
  if (!version) return false
  
  version.configYaml = configYaml
  saveModels(models)
  return true
}

export function deleteVersion(modelId: string, versionName: string): boolean {
  const models = getModels()
  const model = models.find((m) => m.id === modelId)
  
  if (!model) return false
  
  model.versions = model.versions.filter((v) => v.version !== versionName)
  saveModels(models)
  return true
}

// Placeholder API function for model execution
export function runModel(
  modelName: string,
  version: string,
  params: Record<string, unknown>
): void {
  console.log('POST /run-model')
  console.log(JSON.stringify({ modelName, version, params }, null, 2))
  
  // Simulated API call - to be implemented with actual backend
  console.log('Model execution submitted successfully (simulated)')
}
