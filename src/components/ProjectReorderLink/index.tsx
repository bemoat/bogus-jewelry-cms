'use client'

import React from 'react'
import { Button, Gutter } from '@payloadcms/ui'

export function ProjectReorderLink() {
  return (
    <Gutter className="project-reorder-link">
      <Button buttonStyle="secondary" el="anchor" size="medium" url="/admin/projects/reorder">
        Reorder Projects
      </Button>
    </Gutter>
  )
}
