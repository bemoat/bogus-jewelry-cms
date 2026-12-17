import type { GlobalConfig, Validate } from 'payload'

const validateMediaType =
  (pattern: RegExp, message: string): Validate =>
  async (value, { req }) => {
    if (value == null) return true

    const id = typeof value === 'object' ? value.id : value
    const media = await req.payload.findByID({
      collection: 'media',
      id,
      depth: 0,
      overrideAccess: true,
    })

    return pattern.test(media.mimeType ?? '') || message
  }

const videoType = validateMediaType(/^video\/mp4$/i, 'Select an MP4 video.')
const posterType = validateMediaType(/^image\//i, 'Select an image poster.')

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'mainPage',
      type: 'group',
      label: 'Main Page Settings',
      fields: [
        {
          name: 'socialProof',
          type: 'group',
          label: { en: 'Client testimonials', th: 'คำชมจากลูกค้า' },
          fields: [
            { name: 'enabled', type: 'checkbox', defaultValue: false },
            { name: 'heading', type: 'text', localized: true },
            {
              name: 'testimonials',
              type: 'array',
              admin: { description: 'Publish only genuine testimonials with client permission.' },
              fields: [
                { name: 'message', type: 'textarea', localized: true, required: true },
                { name: 'clientName', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          name: 'heroSection',
          type: 'group',
          label: 'Hero Section',
          fields: [
            {
              name: 'desktopVideo',
              type: 'upload',
              relationTo: 'media',
              label: 'Desktop Video (MP4)',
              filterOptions: { mimeType: { equals: 'video/mp4' } },
              validate: videoType,
            },
            {
              name: 'mobileVideo',
              type: 'upload',
              relationTo: 'media',
              label: 'Mobile Video (MP4)',
              filterOptions: { mimeType: { equals: 'video/mp4' } },
              validate: videoType,
            },
            {
              name: 'desktopPoster',
              type: 'upload',
              relationTo: 'media',
              label: 'Desktop Poster Image',
              filterOptions: { mimeType: { contains: 'image/' } },
              validate: posterType,
            },
            {
              name: 'mobilePoster',
              type: 'upload',
              relationTo: 'media',
              label: 'Mobile Poster Image',
              filterOptions: { mimeType: { contains: 'image/' } },
              validate: posterType,
            },
          ],
        },
      ],
    },
  ],
}
