'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import type { Parameter, ParsedConfig } from '@/lib/types'
import { getModel, updateVersion } from '@/lib/storage'
import { parseYaml, parametersToYaml } from '@/lib/yaml-utils'
import { InteractiveEditor } from '@/components/interactive-editor'
import { CodeEditor } from '@/components/code-editor'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Save, Play } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

export function ModelConfigurerPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const modelId = searchParams.get('model')
  const versionName = searchParams.get('version')

  const [modelName, setModelName] = useState('')
  const [parameters, setParameters] = useState<Parameter[]>([])
  const [yamlContent, setYamlContent] = useState('')
  const [activeTab, setActiveTab] = useState<'interactive' | 'code'>('interactive')
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    if (!modelId || !versionName) {
      router.push('/')
      return
    }

    const model = getModel(modelId)
    if (!model) {
      router.push('/')
      return
    }

    const version = model.versions.find((v) => v.version === versionName)
    if (!version) {
      router.push('/')
      return
    }

    setModelName(model.name)
    setYamlContent(version.configYaml)

    const parsed = parseYaml(version.configYaml)
    if (parsed && parsed.params) {
      setParameters(parsed.params)
    }

    setIsLoaded(true)
  }, [modelId, versionName, router])

  // Sync parameters to YAML when in interactive mode
  const handleParametersChange = useCallback(
    (newParams: Parameter[]) => {
      setParameters(newParams)
      setHasChanges(true)
      if (activeTab === 'interactive' && versionName) {
        const newYaml = parametersToYaml(modelName, versionName, newParams)
        setYamlContent(newYaml)
      }
    },
    [activeTab, modelName, versionName]
  )

  // Sync YAML to parameters when switching from code mode
  const handleYamlChange = useCallback((newYaml: string) => {
    setYamlContent(newYaml)
    setHasChanges(true)
  }, [])

  // When switching tabs, sync the data
  const handleTabChange = (tab: string) => {
    if (tab === 'interactive') {
      const parsed = parseYaml(yamlContent)
      if (parsed && parsed.params) {
        setParameters(parsed.params)
      }
    } else if (tab === 'code' && versionName) {
      const newYaml = parametersToYaml(modelName, versionName, parameters)
      setYamlContent(newYaml)
    }
    setActiveTab(tab as 'interactive' | 'code')
  }

  const handleSave = () => {
    if (!modelId || !versionName) return

    // Make sure YAML is in sync with parameters
    let finalYaml = yamlContent
    if (activeTab === 'interactive') {
      finalYaml = parametersToYaml(modelName, versionName, parameters)
    }

    const success = updateVersion(modelId, versionName, finalYaml)
    if (success) {
      setHasChanges(false)
      toast.success('Configuration saved successfully')
    } else {
      toast.error('Failed to save configuration')
    }
  }

  if (!isLoaded) {
    return (
      <div className="container py-8">
        <div className="h-[600px] rounded-lg bg-muted animate-pulse" />
      </div>
    )
  }

  return (
    <div className="container py-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{modelName}</h1>
            <p className="text-muted-foreground">Version {versionName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/runner?model=${modelId}&version=${versionName}`}>
            <Button variant="outline">
              <Play className="mr-2 h-4 w-4" />
              Run
            </Button>
          </Link>
          <Button onClick={handleSave} disabled={!hasChanges}>
            <Save className="mr-2 h-4 w-4" />
            Save
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={handleTabChange}>
            <TabsList className="mb-4">
              <TabsTrigger value="interactive">Interactive</TabsTrigger>
              <TabsTrigger value="code">Code</TabsTrigger>
            </TabsList>
            <TabsContent value="interactive">
              <InteractiveEditor
                parameters={parameters}
                onChange={handleParametersChange}
              />
            </TabsContent>
            <TabsContent value="code">
              <CodeEditor value={yamlContent} onChange={handleYamlChange} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
