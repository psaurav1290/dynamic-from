'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import type { Model } from '@/lib/types'
import { getModels, saveModels, createModel, updateModel, deleteModel, addVersion, deleteVersion } from '@/lib/storage'
import { createDefaultConfig, stringifyYaml } from '@/lib/yaml-utils'
import { ModelCard } from '@/components/model-card'
import { CreateModelDialog, EditModelDialog, AddVersionDialog } from '@/components/model-dialogs'
import { Button } from '@/components/ui/button'
import { Empty } from '@/components/ui/empty'
import { Plus, Box } from 'lucide-react'

export function ModelListPage() {
  const router = useRouter()
  const [models, setModels] = useState<Model[]>([])
  const [isLoaded, setIsLoaded] = useState(false)
  
  // Dialog states
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [addVersionDialogOpen, setAddVersionDialogOpen] = useState(false)
  const [selectedModel, setSelectedModel] = useState<Model | null>(null)
  const [selectedModelId, setSelectedModelId] = useState<string | null>(null)

  useEffect(() => {
    const loadedModels = getModels()
    setModels(loadedModels)
    setIsLoaded(true)
  }, [])

  const handleCreateModel = (name: string, description: string) => {
    const newModel = createModel({ name, description, versions: [] })
    setModels((prev) => [...prev, newModel])
  }

  const handleEditModel = (model: Model) => {
    setSelectedModel(model)
    setEditDialogOpen(true)
  }

  const handleUpdateModel = (id: string, name: string, description: string) => {
    updateModel(id, { name, description })
    setModels((prev) =>
      prev.map((m) => (m.id === id ? { ...m, name, description } : m))
    )
  }

  const handleDeleteModel = (id: string) => {
    deleteModel(id)
    setModels((prev) => prev.filter((m) => m.id !== id))
  }

  const handleAddVersion = (modelId: string) => {
    setSelectedModelId(modelId)
    setAddVersionDialogOpen(true)
  }

  const handleCreateVersion = (modelId: string, version: string) => {
    const model = models.find((m) => m.id === modelId)
    if (!model) return

    const defaultYaml = stringifyYaml(createDefaultConfig(model.name, version))
    addVersion(modelId, version, defaultYaml)
    
    setModels((prev) =>
      prev.map((m) =>
        m.id === modelId
          ? { ...m, versions: [...m.versions, { version, configYaml: defaultYaml }] }
          : m
      )
    )
    
    // Navigate to configurer to edit the new version
    router.push(`/configurer?model=${modelId}&version=${version}`)
  }

  const handleEditVersion = (modelId: string, version: string) => {
    router.push(`/configurer?model=${modelId}&version=${version}`)
  }

  const handleDeleteVersion = (modelId: string, versionName: string) => {
    deleteVersion(modelId, versionName)
    setModels((prev) =>
      prev.map((m) =>
        m.id === modelId
          ? { ...m, versions: m.versions.filter((v) => v.version !== versionName) }
          : m
      )
    )
  }

  if (!isLoaded) {
    return (
      <div className="container py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-[200px] rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="container py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Models</h1>
          <p className="text-muted-foreground">Manage your model configurations</p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Model
        </Button>
      </div>

      {models.length === 0 ? (
        <Empty
          icon={Box}
          title="No models yet"
          description="Create your first model to get started."
          action={
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Model
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {models.map((model) => (
            <ModelCard
              key={model.id}
              model={model}
              onEdit={handleEditModel}
              onDelete={handleDeleteModel}
              onAddVersion={handleAddVersion}
              onEditVersion={handleEditVersion}
              onDeleteVersion={handleDeleteVersion}
            />
          ))}
        </div>
      )}

      <CreateModelDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSubmit={handleCreateModel}
      />

      <EditModelDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        model={selectedModel}
        onSubmit={handleUpdateModel}
      />

      <AddVersionDialog
        open={addVersionDialogOpen}
        onOpenChange={setAddVersionDialogOpen}
        modelId={selectedModelId}
        onSubmit={handleCreateVersion}
      />
    </div>
  )
}
