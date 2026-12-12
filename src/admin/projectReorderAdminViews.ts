import type { AdminViewConfig } from 'payload'

export const projectReorderAdminViews = {
  projectsReorder: {
    Component: '/components/ProjectReorderView#ProjectReorderView',
    path: '/projects/reorder',
  },
} satisfies Record<string, AdminViewConfig>
