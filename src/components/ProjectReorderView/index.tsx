import React from 'react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Project } from '@/payload-types'
import { ProjectReorderClient, type ProjectReorderRow } from './ProjectReorderClient'

function toProjectReorderRow(project: Project): ProjectReorderRow {
  return {
    id: project.id,
    title: project.title || `Project ${project.id}`,
    sortOrder: project.sortOrder ?? null,
    createdAt: project.createdAt,
  }
}

export async function ProjectReorderView() {
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'projects',
    depth: 0,
    limit: 200,
    sort: ['sortOrder', '-createdAt'],
  })

  return <ProjectReorderClient initialProjects={result.docs.map(toProjectReorderRow)} />
}
