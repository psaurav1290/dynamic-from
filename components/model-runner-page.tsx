'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import type { Model, Parameter } from '@/lib/types'
import { getModels, runModel } from '@/lib/storage'
import { parseYaml } from '@/lib/yaml-utils'
import { DynamicForm } from '@/components/dynamic-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Empty } from '@/components/ui/empty'
import { CheckCircle2, Play, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

type FormValues = Record<string, string | number | boolean | string[]>

export function ModelRunnerPage() {
  const searchParams = useSearchParams()
  const preselectedModel = searchParams.get('model')
  const preselectedVersion = searchParams.get('version')

  const [models, setModels] = useState<Model[]>([])
  const [selectedModelId, setSelectedModelId] = useState<string>('')
  const [selectedVersion, setSelectedVersion] = useState<string>('')
  const [parameters, setParameters] = useState<Parameter[]>([])
  const [isLoaded, setIsLoaded] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [lastRun, setLastRun] = useState<{
    modelName: string
    version: string
    params: FormValues
  } | null>(null)

  useEffect(() => {
    const loadedModels = getModels()
    setModels(loadedModels)
    setIsLoaded(true)

    // Handle preselected model/version
    if (preselectedModel) {
      setSelectedModelId(preselectedModel)
      const model = loadedModels.find((m) => m.id === preselectedModel)
      if (model && preselectedVersion) {
        const version = model.versions.find((v) => v.version === preselectedVersion)
        if (version) {
          setSelectedVersion(preselectedVersion)
          const parsed = parseYaml(version.configYaml)
          if (parsed && parsed.params) {
            setParameters(parsed.params)
          }
        }
      }
    }
  }, [preselectedModel, preselectedVersion])

  const selectedModel = models.find((m) => m.id === selectedModelId)

  const handleModelChange = (modelId: string) => {
    setSelectedModelId(modelId)
    setSelectedVersion('')
    setParameters([])
    setLastRun(null)
  }

  const handleVersionChange = (version: string) => {
    setSelectedVersion(version)
    setLastRun(null)

    const model = models.find((m) => m.id === selectedModelId)
    if (!model) return

    const versionObj = model.versions.find((v) => v.version === version)
    if (!versionObj) return

    const parsed = parseYaml(versionObj.configYaml)
    if (parsed && parsed.params) {
      setParameters(parsed.params)
    } else {
      setParameters([])
    }
  }

  const handleSubmit = async (values: FormValues) => {
    if (!selectedModel) return

    setIsRunning(true)
    
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))
    
    runModel(selectedModel.name, selectedVersion, values)
    
    setLastRun({
      modelName: selectedModel.name,
      version: selectedVersion,
      params: values,
    })
    
    setIsRunning(false)
    toast.success('Model execution submitted')
  }

  if (!isLoaded) {
    return (
      <div className="container py-8">
        <div className="max-w-2xl mx-auto">
          <div className="h-[400px] rounded-lg bg-muted animate-pulse" />
        </div>
      </div>
    )
  }

  return (
    <div className="container py-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Run Model</h1>
          <p className="text-muted-foreground">
            Select a model and version to execute
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Model Selection</CardTitle>
            <CardDescription>Choose a model and version to run</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="model-select">Model</FieldLabel>
                <Select value={selectedModelId} onValueChange={handleModelChange}>
                  <SelectTrigger id="model-select">
                    <SelectValue placeholder="Select a model" />
                  </SelectTrigger>
                  <SelectContent>
                    {models.map((model) => (
                      <SelectItem key={model.id} value={model.id}>
                        {model.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              {selectedModel && (
                <Field>
                  <FieldLabel htmlFor="version-select">Version</FieldLabel>
                  <Select value={selectedVersion} onValueChange={handleVersionChange}>
                    <SelectTrigger id="version-select">
                      <SelectValue placeholder="Select a version" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedModel.versions.map((v) => (
                        <SelectItem key={v.version} value={v.version}>
                          {v.version}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}
            </FieldGroup>
          </CardContent>
        </Card>

        {selectedVersion && parameters.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Input Parameters</CardTitle>
                  <CardDescription>
                    Fill in the required parameters
                  </CardDescription>
                </div>
                <Badge variant="outline">
                  {parameters.length} parameter{parameters.length !== 1 ? 's' : ''}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {isRunning ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                  <p className="text-muted-foreground">Running model...</p>
                </div>
              ) : (
                <DynamicForm parameters={parameters} onSubmit={handleSubmit} />
              )}
            </CardContent>
          </Card>
        )}

        {selectedVersion && parameters.length === 0 && (
          <Empty
            icon={Play}
            title="No parameters"
            description="This model version has no input parameters configured."
          />
        )}

        {lastRun && (
          <Alert className="border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertTitle className="text-green-800 dark:text-green-200">
              Model Executed
            </AlertTitle>
            <AlertDescription className="text-green-700 dark:text-green-300">
              <p className="mb-2">
                {lastRun.modelName} v{lastRun.version} was submitted successfully.
              </p>
              <details className="mt-2">
                <summary className="cursor-pointer text-sm font-medium">
                  View submitted parameters
                </summary>
                <pre className="mt-2 text-xs bg-white dark:bg-green-900 rounded p-2 overflow-auto">
                  {JSON.stringify(lastRun.params, null, 2)}
                </pre>
              </details>
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  )
}
