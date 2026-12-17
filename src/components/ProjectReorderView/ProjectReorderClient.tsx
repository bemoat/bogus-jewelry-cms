'use client'

import React, { useMemo, useState } from 'react'
import { Button } from '@payloadcms/ui'
import { GripVertical, RefreshCw, Save } from 'lucide-react'

export type ProjectReorderRow = {
  id: number
  title: string
  sortOrder: number | null
  createdAt: string
}

type SaveState = 'idle' | 'saving' | 'saved' | 'error'

export function ProjectReorderClient({ initialProjects }: { initialProjects: ProjectReorderRow[] }) {
  const [projects, setProjects] = useState(initialProjects)
  const [draggedId, setDraggedId] = useState<number | null>(null)
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [error, setError] = useState('')

  const hasChanges = useMemo(
    () => projects.some((project, index) => project.id !== initialProjects[index]?.id),
    [initialProjects, projects],
  )

  const moveProject = (fromId: number, toId: number) => {
    setProjects((current) => {
      const fromIndex = current.findIndex((project) => project.id === fromId)
      const toIndex = current.findIndex((project) => project.id === toId)

      if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
        return current
      }

      const next = [...current]
      const [moved] = next.splice(fromIndex, 1)
      next.splice(toIndex, 0, moved)
      return next
    })
  }

  const saveOrder = async () => {
    setSaveState('saving')
    setError('')

    try {
      const response = await fetch('/api/projects/reorder', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: projects.map((project) => ({ id: project.id })),
        }),
      })

      if (!response.ok) {
        const data = (await response.json().catch((): null => null)) as { error?: string } | null
        throw new Error(data?.error || 'Failed to save project order')
      }

      setProjects((current) =>
        current.map((project, index) => ({
          ...project,
          sortOrder: (index + 1) * 10,
        })),
      )
      setSaveState('saved')
    } catch (caughtError) {
      setSaveState('error')
      setError(caughtError instanceof Error ? caughtError.message : 'Failed to save project order')
    }
  }

  return (
    <main className="project-reorder-view">
      <header className="project-reorder-view__header">
        <div>
          <p className="project-reorder-view__eyebrow">Projects</p>
          <h1>Reorder Projects</h1>
        </div>
        <div className="project-reorder-view__actions">
          <Button buttonStyle="secondary" el="anchor" size="medium" url="/admin/collections/projects">
            Back to Projects
          </Button>
          <Button buttonStyle="primary" disabled={!hasChanges || saveState === 'saving'} onClick={saveOrder} size="medium">
            {saveState === 'saving' ? (
              <>
                <RefreshCw size={16} /> Saving
              </>
            ) : (
              <>
                <Save size={16} /> Save order
              </>
            )}
          </Button>
        </div>
      </header>

      <section className="project-reorder-view__panel">
        <div className="project-reorder-view__table" role="table">
          <div className="project-reorder-view__row project-reorder-view__row--head" role="row">
            <div role="columnheader">Move</div>
            <div role="columnheader">Project</div>
            <div role="columnheader">Current order</div>
            <div role="columnheader">New order</div>
          </div>

          {projects.map((project, index) => (
            <div
              className={[
                'project-reorder-view__row',
                draggedId === project.id ? 'project-reorder-view__row--dragging' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              draggable
              key={project.id}
              onDragEnd={() => setDraggedId(null)}
              onDragOver={(event) => {
                event.preventDefault()
                if (draggedId !== null) {
                  moveProject(draggedId, project.id)
                }
              }}
              onDragStart={(event) => {
                setDraggedId(project.id)
                event.dataTransfer.effectAllowed = 'move'
              }}
              role="row"
            >
              <div className="project-reorder-view__handle" role="cell">
                <GripVertical aria-hidden size={18} />
              </div>
              <div role="cell">
                <a href={`/admin/collections/projects/${project.id}`}>{project.title}</a>
              </div>
              <div role="cell">{project.sortOrder ?? 'Unset'}</div>
              <div role="cell">{(index + 1) * 10}</div>
            </div>
          ))}
        </div>

        {projects.length === 0 ? <p className="project-reorder-view__empty">No projects to reorder.</p> : null}
      </section>

      <p aria-live="polite" className="project-reorder-view__status">
        {saveState === 'saved' ? 'Project order saved.' : null}
        {saveState === 'error' ? error : null}
      </p>
    </main>
  )
}
