'use client'

import { useState } from 'react'
import type { Parameter } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Empty } from '@/components/ui/empty'
import { ParameterEditor } from '@/components/parameter-editor'
import { Plus, Pencil, Trash2, GripVertical, Settings } from 'lucide-react'

interface InteractiveEditorProps {
  parameters: Parameter[]
  onChange: (params: Parameter[]) => void
}

export function InteractiveEditor({ parameters, onChange }: InteractiveEditorProps) {
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingParam, setEditingParam] = useState<Parameter | null>(null)
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)

  const handleAddParameter = () => {
    setEditingParam(null)
    setEditorOpen(true)
  }

  const handleEditParameter = (param: Parameter) => {
    setEditingParam(param)
    setEditorOpen(true)
  }

  const handleDeleteParameter = (name: string) => {
    onChange(parameters.filter((p) => p.name !== name))
  }

  const handleSubmitParameter = (param: Parameter) => {
    if (editingParam) {
      // Update existing
      onChange(
        parameters.map((p) => (p.name === editingParam.name ? param : p))
      )
    } else {
      // Add new
      onChange([...parameters, param])
    }
  }

  const handleDragStart = (index: number) => {
    setDraggedIndex(index)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (draggedIndex === null || draggedIndex === index) return

    const newParams = [...parameters]
    const draggedItem = newParams[draggedIndex]
    newParams.splice(draggedIndex, 1)
    newParams.splice(index, 0, draggedItem)
    onChange(newParams)
    setDraggedIndex(index)
  }

  const handleDragEnd = () => {
    setDraggedIndex(null)
  }

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'text': 'Text',
      'number': 'Number',
      'multiline': 'Multiline',
      'select': 'Select',
      'multi-select': 'Multi-Select',
      'boolean': 'Boolean',
      'date': 'Date',
      'time': 'Time',
      'datetime': 'DateTime',
    }
    return labels[type] || type
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Parameters</h3>
        <Button onClick={handleAddParameter} size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Add Parameter
        </Button>
      </div>

      {parameters.length === 0 ? (
        <Empty
          icon={Settings}
          title="No parameters"
          description="Add parameters to define your model inputs."
          action={
            <Button onClick={handleAddParameter} size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Parameter
            </Button>
          }
        />
      ) : (
        <div className="space-y-2">
          {parameters.map((param, index) => (
            <Card
              key={param.name}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={`cursor-move transition-opacity ${
                draggedIndex === index ? 'opacity-50' : ''
              }`}
            >
              <CardContent className="flex items-center gap-4 p-4">
                <GripVertical className="h-5 w-5 text-muted-foreground shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium truncate">{param.label}</span>
                    <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
                      {param.name}
                    </code>
                    {param.required && (
                      <Badge variant="secondary" className="text-xs">
                        Required
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className="text-xs">
                      {getTypeLabel(param.type)}
                    </Badge>
                    {param.visibleIf && (
                      <span className="text-xs text-muted-foreground">
                        Visible if {param.visibleIf.field} = {String(param.visibleIf.equals)}
                      </span>
                    )}
                    {param.options && param.options.length > 0 && (
                      <span className="text-xs text-muted-foreground">
                        {param.options.length} options
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleEditParameter(param)}
                  >
                    <Pencil className="h-4 w-4" />
                    <span className="sr-only">Edit {param.name}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => handleDeleteParameter(param.name)}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete {param.name}</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ParameterEditor
        open={editorOpen}
        onOpenChange={setEditorOpen}
        parameter={editingParam}
        onSubmit={handleSubmitParameter}
        existingNames={parameters.filter((p) => p.name !== editingParam?.name).map((p) => p.name)}
      />
    </div>
  )
}
