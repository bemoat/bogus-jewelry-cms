import { validations, type CollectionConfig, type TextFieldSingleValidation } from 'payload'

const validateOptionalAlt: TextFieldSingleValidation = (value, options) =>
  validations.text(value, { ...options, required: false })

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      // Keep the existing non-null D1 column; omitted alt is stored as an empty string.
      required: true,
      validate: validateOptionalAlt,
      hooks: { beforeValidate: [({ value }) => value ?? ''] },
      admin: { components: { Field: '/components/OptionalMediaAlt#OptionalMediaAlt' } },
    },
  ],
  upload: {
    mimeTypes: ['image/*', 'video/mp4'],
    // These are not supported on Workers yet due to lack of sharp
    crop: false,
    focalPoint: false,
  },
}
