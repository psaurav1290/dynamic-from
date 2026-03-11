'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { Model } from '@/lib/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { MoreHorizontal, Pencil, Trash2, Plus, Play } from 'lucide-react'

interface ModelCardProps {
  model: Model
  onEdit: (model: Model) => void
  onDelete: (id: string) => void
  onAddVersion: (modelId: string) => void
  onEditVersion: (modelId: string, version: string) => void
  onDeleteVersion: (modelId: string, version: string) => void
}

export function ModelCard({
  model,
  onEdit,
  onDelete,
  onAddVersion,
  onEditVersion,
  onDeleteVersion,
}: ModelCardProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [versionToDelete, setVersionToDelete] = useState<string | null>(null)

  return (
    <>
      <Card className="flex flex-col">
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
          <div className="space-y-1">
            <CardTitle className="text-lg">{model.name}</CardTitle>
            <CardDescription className="text-sm">{model.description}</CardDescription>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Open menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(model)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit Model
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddVersion(model.id)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Version
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setDeleteDialogOpen(true)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Model
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardHeader>
        <CardContent className="flex-1">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">Versions</span>
              <Badge variant="secondary" className="text-xs">
                {model.versions.length}
              </Badge>
            </div>
            <div className="space-y-2">
              {model.versions.map((version) => (
                <div
                  key={version.version}
                  className="flex items-center justify-between rounded-md border p-2 text-sm"
                >
                  <span className="font-mono">{version.version}</span>
                  <div className="flex items-center gap-1">
                    <Link href={`/runner?model=${model.id}&version=${version.version}`}>
                      <Button variant="ghost" size="icon" className="h-7 w-7">
                        <Play className="h-3.5 w-3.5" />
                        <span className="sr-only">Run version {version.version}</span>
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => onEditVersion(model.id, version.version)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span className="sr-only">Edit version {version.version}</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={() => setVersionToDelete(version.version)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span className="sr-only">Delete version {version.version}</span>
                    </Button>
                  </div>
                </div>
              ))}
              {model.versions.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-2">
                  No versions yet
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delete Model Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Model</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{model.name}&quot;? This action cannot be undone
              and will remove all versions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => onDelete(model.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Version Dialog */}
      <AlertDialog
        open={versionToDelete !== null}
        onOpenChange={(open) => !open && setVersionToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Version</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete version &quot;{versionToDelete}&quot; from &quot;{model.name}
              &quot;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (versionToDelete) {
                  onDeleteVersion(model.id, versionToDelete)
                  setVersionToDelete(null)
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
