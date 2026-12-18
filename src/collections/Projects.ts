import type { CollectionConfig } from 'payload'
import { GEMSTONE_CONSTANTS } from '../constants/gemstones'
import {
  applyProjectReorder,
  normalizeProjectReorderItems,
  ProjectReorderAccessError,
} from '../lib/projects/reorderProjects'

const gemstoneOptions = [
  { label: 'Diamond (CVD/Lab-Grown)', value: 'cvd-diamond' },
  { label: 'Diamond (Natural)', value: 'natural-diamond' },
  { label: 'Sapphire', value: 'sapphire' },
  { label: 'Ruby', value: 'ruby' },
  { label: 'Emerald', value: 'emerald' },
  { label: 'Aquamarine', value: 'aquamarine' },
  { label: 'Morganite', value: 'morganite' },
  { label: 'Amethyst', value: 'amethyst' },
  { label: 'Topaz', value: 'topaz' },
  { label: 'Garnet', value: 'garnet' },
  { label: 'Opal', value: 'opal' },
  { label: 'Pearl', value: 'pearl' },
  { label: 'Moissanite', value: 'moissanite' },
  { label: 'Spinel', value: 'spinel' },
  { label: 'Tourmaline', value: 'tourmaline' },
  { label: 'Zircon', value: 'zircon' },
  { label: 'Peridot', value: 'peridot' },
  { label: 'Jade', value: 'jade' },
  { label: 'Tsavorite', value: 'tsavorite' },
  { label: 'Tanzanite', value: 'tanzanite' },
];

const shapeOptions = [
  { label: 'Round', value: 'round' },
  { label: 'Oval', value: 'oval' },
  { label: 'Marquise', value: 'marquise' },
  { label: 'Pear', value: 'pear' },
  { label: 'Princess', value: 'princess' },
  { label: 'Emerald Cut', value: 'emerald-shape' },
  { label: 'Asscher', value: 'asscher' },
  { label: 'Cushion', value: 'cushion' },
  { label: 'Radiant', value: 'radiant' },
  { label: 'Heart', value: 'heart' },
  { label: 'Baguette', value: 'baguette' },
  { label: 'Triangle / Trillion', value: 'trillion' },
  { label: 'Cabochon', value: 'cabochon' },
];

const fourCsGroupFields: CollectionConfig['fields'] = [
  {
    type: 'row',
    fields: [
      {
        name: 'colorDiamond',
        type: 'select',
        label: { en: 'Color Grade', th: 'เกรดสีเพชร (น้ำ)' },
        options: GEMSTONE_CONSTANTS.COLOR.DIAMOND.GRADES.map((g) => ({ label: g, value: g })),
        admin: { condition: (_, siblingData) => siblingData.gemstone === 'cvd-diamond' || siblingData.gemstone === 'natural-diamond' },
      },
      {
        name: 'clarityDiamond',
        type: 'select',
        label: { en: 'Clarity (Diamond)', th: 'ความสะอาด (Clarity)' },
        options: GEMSTONE_CONSTANTS.CLARITY.DIAMOND.map((c) => ({ label: c, value: c })),
        admin: { condition: (_, siblingData) => siblingData.gemstone === 'cvd-diamond' || siblingData.gemstone === 'natural-diamond' },
      },
      {
        name: 'cutGrading',
        type: 'select',
        label: { en: 'Cut Grading', th: 'เกรดการเจียระไน (Cut)' },
        options: GEMSTONE_CONSTANTS.CUT.GRADING.map((c) => ({ label: c, value: c })),
      },
    ]
  },
  {
    type: 'row',
    fields: [
      {
        name: 'colorColoredStoneHue',
        type: 'select',
        label: { en: 'Color Hue', th: 'เฉดสีพลอย' },
        options: GEMSTONE_CONSTANTS.COLOR.COLORED_STONE.HUES.map((h) => ({ label: h, value: h })),
        admin: { condition: (_, siblingData) => !!siblingData.gemstone && siblingData.gemstone !== 'cvd-diamond' && siblingData.gemstone !== 'natural-diamond' },
      },
      {
        name: 'colorColoredStoneTone',
        type: 'select',
        label: { en: 'Color Tone', th: 'ความสว่าง/มืด (Tone)' },
        options: GEMSTONE_CONSTANTS.COLOR.COLORED_STONE.TONE.map((t) => ({ label: t, value: t })),
        admin: { condition: (_, siblingData) => !!siblingData.gemstone && siblingData.gemstone !== 'cvd-diamond' && siblingData.gemstone !== 'natural-diamond' },
      },
      {
        name: 'colorColoredStoneSaturation',
        type: 'select',
        label: { en: 'Color Saturation', th: 'ความสดของสี (Saturation)' },
        options: GEMSTONE_CONSTANTS.COLOR.COLORED_STONE.SATURATION.map((s) => ({ label: s, value: s })),
        admin: { condition: (_, siblingData) => !!siblingData.gemstone && siblingData.gemstone !== 'cvd-diamond' && siblingData.gemstone !== 'natural-diamond' },
      },
    ]
  },
  {
    type: 'row',
    fields: [
      {
        name: 'clarityColoredStone',
        type: 'select',
        label: { en: 'Clarity (Colored)', th: 'ความสะอาด (Clarity)' },
        options: [
          { label: GEMSTONE_CONSTANTS.CLARITY.COLORED_STONE.TYPE_1, value: 'type_1' },
          { label: GEMSTONE_CONSTANTS.CLARITY.COLORED_STONE.TYPE_2, value: 'type_2' },
          { label: GEMSTONE_CONSTANTS.CLARITY.COLORED_STONE.TYPE_3, value: 'type_3' },
        ],
        admin: { condition: (_, siblingData) => !!siblingData.gemstone && siblingData.gemstone !== 'cvd-diamond' && siblingData.gemstone !== 'natural-diamond' },
      },
      {
        name: 'origin',
        type: 'select',
        label: { en: 'Origin', th: 'แหล่งกำเนิด (Origin)' },
        options: GEMSTONE_CONSTANTS.ORIGIN.SOURCES.map((s) => ({ label: s, value: s })),
        admin: { condition: (_, siblingData) => !!siblingData.gemstone && siblingData.gemstone !== 'cvd-diamond' && siblingData.gemstone !== 'natural-diamond' },
      },
    ]
  },
  {
    type: 'row',
    fields: [
      {
        name: 'treatmentDiamond',
        type: 'select',
        label: { en: 'Treatment (Diamond)', th: 'การปรับปรุงคุณภาพ (Treatment)' },
        options: GEMSTONE_CONSTANTS.TREATMENT.DIAMOND.map((t) => ({ label: t, value: t })),
        admin: { condition: (_, siblingData) => siblingData.gemstone === 'cvd-diamond' || siblingData.gemstone === 'natural-diamond' },
      },
      {
        name: 'treatmentColoredStone',
        type: 'select',
        label: { en: 'Treatment (Colored)', th: 'การปรับปรุงคุณภาพ (Treatment)' },
        options: GEMSTONE_CONSTANTS.TREATMENT.COLORED_STONE.map((t) => ({ label: t.value !== 'No Heat' ? `${t.value} - ${t.label_th}` : t.value, value: t.key })),
        admin: { condition: (_, siblingData) => !!siblingData.gemstone && siblingData.gemstone !== 'cvd-diamond' && siblingData.gemstone !== 'natural-diamond' },
      },
    ]
  }
];

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'sortOrder', 'jewelryType', 'category', 'updatedAt'],
    components: {
      beforeList: ['/components/ProjectReorderLink#ProjectReorderLink'],
    },
  },
  access: {
    read: () => true,
  },
  endpoints: [
    {
      path: '/reorder',
      method: 'post',
      handler: async (req) => {
        if (!req.user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

        try {
          const body = await req.json?.()
          const items = normalizeProjectReorderItems(body)
          await applyProjectReorder({
            items,
            payload: req.payload,
            req,
            user: req.user,
          })
          return Response.json({ ok: true })
        } catch (error) {
          return Response.json(
            { error: error instanceof Error ? error.message : 'Failed to reorder projects' },
            { status: error instanceof ProjectReorderAccessError ? 403 : 400 },
          )
        }
      },
    },
  ],
  fields: [
    {
      name: 'jewelryType',
      type: 'select',
      label: { en: 'Jewelry Type', th: 'ประเภทเครื่องประดับ' },
      defaultValue: 'ring-center',
      options: [
        { label: 'Ring (with Center Stone)', value: 'ring-center' },
        { label: 'Band / Ring (No Center)', value: 'ring-band' },
        { label: 'Necklace / Pendant', value: 'necklace' },
        { label: 'Bracelet / Bangle', value: 'bracelet' },
        { label: 'Earrings', value: 'earrings' }
      ],
      admin: {
        position: 'sidebar',
      },
      required: true,
    },
    {
      name: 'jewelrySex',
      type: 'select',
      label: { en: 'Gender', th: 'เพศ' },
      defaultValue: 'unisex',
      options: [
        { label: 'Male', value: 'male' },
        { label: 'Female', value: 'female' },
        { label: 'Unisex', value: 'unisex' },
      ],
      admin: {
        position: 'sidebar',
      },
      required: true,
    },
    {
      name: 'isFeaturedOnHome',
      type: 'checkbox',
      label: { en: 'Featured on Homepage', th: 'แสดงบนหน้าแรก' },
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: { en: 'Show this project in the minimal featured grid on the homepage.', th: 'ปักหมุดโปรเจกต์นี้โชว์ในกล่องหน้าแรก (แสดง 6 ชิ้นใหม่ล่าสุด)' }
      },
    },
    {
      name: 'sortOrder',
      type: 'number',
      label: { en: 'Projects Page Sort Order', th: 'ลำดับหน้า Projects' },
      admin: {
        position: 'sidebar',
        description: {
          en: 'Lower numbers appear first on the Projects page. Use spaced values like 10, 20, 30.',
          th: 'เลขน้อยแสดงก่อนในหน้า Projects แนะนำใช้ระยะห่าง เช่น 10, 20, 30',
        },
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: { en: 'General Details', th: 'ข้อมูลทั่วไป' },
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              localized: true,
            },
            {
              name: 'description',
              type: 'textarea',
              required: false,
              localized: true,
            },
            {
              name: 'customerQuote',
              type: 'group',
              label: { en: 'Customer Quote', th: 'คำรีวิวจากลูกค้า' },
              fields: [
                {
                  name: 'message',
                  type: 'textarea',
                  label: { en: 'Quote', th: 'ข้อความรีวิว' },
                  localized: true,
                  admin: {
                    description: {
                      en: 'Use only an approved quote about this project. Leave blank to hide it in this language.',
                      th: 'ใส่เฉพาะรีวิวที่ได้รับอนุญาตและตรงกับชิ้นงานนี้ เว้นว่างเพื่อไม่แสดงในภาษานี้',
                    },
                  },
                },
                {
                  name: 'attribution',
                  type: 'text',
                  label: { en: 'Public attribution (optional)', th: 'ชื่อที่อนุญาตให้แสดง (ไม่บังคับ)' },
                  localized: true,
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'totalCaratWeight',
                  type: 'text',
                  label: { en: 'Total Carat Weight (tcw)', th: 'น้ำหนักกะรัตรวมสุทธิ (tcw)' },
                  admin: {
                    components: {
                      Field: '/components/TotalCaratWeightField#TotalCaratWeightField',
                    },
                  },
                },
                {
                  name: 'material',
                  type: 'select',
                  label: { en: 'Material', th: 'วัสดุตัวเรือน' },
                  options: [
                    { label: '18K White Gold', value: '18k-white-gold' },
                    { label: '18K Yellow Gold', value: '18k-yellow-gold' },
                    { label: '18K Rose Gold', value: '18k-rose-gold' },
                    { label: '14K White Gold', value: '14k-white-gold' },
                    { label: '14K Yellow Gold', value: '14k-yellow-gold' },
                    { label: '14K Rose Gold', value: '14k-rose-gold' },
                    { label: '9K White Gold', value: '9k-white-gold' },
                    { label: '9K Yellow Gold', value: '9k-yellow-gold' },
                    { label: '9K Rose Gold', value: '9k-rose-gold' },
                    { label: 'Platinum', value: 'platinum' },
                    { label: 'Silver', value: 'silver' },
                  ],
                },
              ]
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'category',
                  type: 'relationship',
                  relationTo: 'categories',
                  required: true,
                },
                {
                  name: 'tags',
                  type: 'relationship',
                  relationTo: 'tags',
                  hasMany: true,
                },
              ]
            },
            {
              name: 'coverImage',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { mimeType: { like: 'image/%' } },
              required: true,
            },
            {
              name: 'images',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              required: true,
            },
            {
              name: 'heroVideo',
              type: 'upload',
              relationTo: 'media',
              required: false,
              label: { en: 'Hero Video (Optional)', th: 'วิดีโอหลัก (ถ้ามี)' },
              admin: {
                description: {
                  en: 'Optional .mp4 video that will play first in the project detail gallery.',
                  th: 'ไฟล์วิดีโอ .mp4 ที่จะเล่นเป็นลำดับแรกเมื่อเปิดแกลเลอรี'
                }
              }
            },
            {
              name: 'chainDetails',
              type: 'group',
              label: { en: 'Chain / Dimensions', th: 'รายละเอียดสร้อยและขนาด' },
              admin: {
                condition: (_, siblingData) => 
                  siblingData?.jewelryType === 'necklace' || 
                  siblingData?.jewelryType === 'bracelet',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'chainStyle',
                      type: 'select',
                      label: { en: 'Chain Style', th: 'รูปแบบสร้อย' },
                      options: [
                        { label: 'Cuban', value: 'cuban' },
                        { label: 'Tennis', value: 'tennis' },
                        { label: 'Rope', value: 'rope' },
                        { label: 'Snake', value: 'snake' },
                        { label: 'Cable', value: 'cable' },
                        { label: 'Curb', value: 'curb' },
                        { label: 'Box', value: 'box' },
                        { label: 'Figaro', value: 'figaro' },
                        { label: 'Other', value: 'other' },
                      ],
                    },
                    {
                      name: 'chainLength',
                      type: 'text',
                      label: { en: 'Length', th: 'ความยาว' },
                      admin: {
                        placeholder: 'e.g. 18 inches, 45 cm',
                      },
                    },
                    {
                      name: 'chainWidth',
                      type: 'text',
                      label: { en: 'Width / Thickness', th: 'หน้ากว้าง / ความหนา' },
                      admin: {
                        placeholder: 'e.g. 5 mm, 8 mm',
                      },
                    },
                  ],
                },
              ],
            },
          ]
        },
        {
          label: { en: 'Main Stones', th: 'อัญมณีหลัก (Main Stones)' },
          admin: {
            condition: (data) => !['ring-band', 'necklace', 'bracelet'].includes(data.jewelryType),
          },
          fields: [
            {
              name: 'mainStones',
              type: 'array',
              label: { en: 'Main Stones', th: 'รายการอัญมณีหลัก (เม็ดชู)' },
              labels: { singular: 'Main Stone', plural: 'Main Stones' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'gemstone', type: 'select', label: { en: 'Gemstone', th: 'ชนิดอัญมณี' }, options: gemstoneOptions, required: true },
                    { name: 'shape', type: 'select', label: { en: 'Shape', th: 'รูปทรง (Shape)' }, options: shapeOptions },
                  ]
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'caratWeight', type: 'text', label: { en: 'Carat Weight (ct)', th: 'น้ำหนักกะรัต' } },
                    { name: 'settingStyle', type: 'select', label: { en: 'Setting Style', th: 'รูปแบบการฝังเม็ดชู' },
                      options: [
                        { label: '3-Prong', value: '3-prong' },
                        { label: '4-Prong', value: '4-prong' },
                        { label: '6-Prong', value: '6-prong' },
                        { label: 'Bezel', value: 'bezel' },
                        { label: 'Tension', value: 'tension' },
                        { label: 'Hidden Prong', value: 'hidden-prong' },
                        { label: 'Cup', value: 'cup' },
                        { label: 'Other', value: 'other' },
                      ] 
                    },
                  ]
                },
                {
                  type: 'collapsible',
                  label: { en: '4Cs & Details', th: 'รายละเอียด 4Cs' },
                  admin: { initCollapsed: true },
                  fields: fourCsGroupFields,
                }
              ]
            }
          ]
        },
        {
          label: { en: 'Side Stones', th: 'อัญมณีรอง (Side Stones)' },
          admin: {
            condition: (data) => !['necklace', 'bracelet'].includes(data.jewelryType),
          },
          fields: [
            {
              name: 'sideStones',
              type: 'array',
              label: { en: 'Side / Pave Stones', th: 'รายการอัญมณีรอง (ล้อม/บ่าข้าง)' },
              labels: { singular: 'Side Stone Set', plural: 'Side Stones' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'gemstone', type: 'select', label: { en: 'Gemstone', th: 'ชนิดอัญมณี' }, options: gemstoneOptions, required: true },
                    { name: 'shape', type: 'select', label: { en: 'Shape', th: 'รูปทรง (Shape)' }, options: shapeOptions },
                  ]
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'caratWeight', type: 'text', label: { en: 'Carat Weight (ct)', th: 'น้ำหนักกะรัต' } },
                    { name: 'settingStyle', type: 'select', label: { en: 'Setting Style', th: 'รูปแบบการฝัง' },
                      options: [
                        { label: 'Pavé', value: 'pave' },
                        { label: 'Micro-Pavé', value: 'micro-pave' },
                        { label: 'Channel', value: 'channel' },
                        { label: 'Halo', value: 'halo' },
                        { label: 'Double Halo', value: 'double-halo' },
                        { label: 'Hidden Halo', value: 'hidden-halo' },
                        { label: '3-Prong', value: '3-prong' },
                        { label: 'Prong (Shared/U-Cut)', value: 'prong' },
                        { label: 'Bezel', value: 'bezel' },
                        { label: 'Flush / Gypsy', value: 'flush' },
                        { label: 'Other', value: 'other' },
                      ] 
                    },
                  ]
                },
                {
                  type: 'collapsible',
                  label: { en: '4Cs & Details', th: 'รายละเอียด 4Cs' },
                  admin: { initCollapsed: true },
                  fields: fourCsGroupFields,
                }
              ]
            }
          ]
        },
        {
          label: { en: 'Stones', th: 'รายการอัญมณี (Stones)' },
          admin: {
            condition: (data) => ['necklace', 'bracelet'].includes(data.jewelryType),
          },
          fields: [
            {
              name: 'stones',
              type: 'array',
              label: { en: 'Stones (Necklace/Bracelet)', th: 'รายการอัญมณี (สำหรับสร้อย)' },
              labels: { singular: 'Stone', plural: 'Stones' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'gemstone', type: 'select', label: { en: 'Gemstone', th: 'ชนิดอัญมณี' }, options: gemstoneOptions, required: true },
                    { name: 'shape', type: 'select', label: { en: 'Shape', th: 'รูปทรง (Shape)' }, options: shapeOptions },
                  ]
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'caratWeight', type: 'text', label: { en: 'Carat Weight (ct)', th: 'น้ำหนักกะรัต' } },
                    { name: 'settingStyle', type: 'select', label: { en: 'Setting Style', th: 'รูปแบบการฝัง' },
                      options: [
                        { label: '3-Prong', value: '3-prong' },
                        { label: '4-Prong', value: '4-prong' },
                        { label: '6-Prong', value: '6-prong' },
                        { label: 'Pavé', value: 'pave' },
                        { label: 'Channel', value: 'channel' },
                        { label: 'Bezel', value: 'bezel' },
                        { label: 'Flush / Gypsy', value: 'flush' },
                        { label: 'Other', value: 'other' },
                      ] 
                    },
                  ]
                },
                {
                  type: 'collapsible',
                  label: { en: '4Cs & Details', th: 'รายละเอียด 4Cs' },
                  admin: { initCollapsed: true },
                  fields: fourCsGroupFields,
                }
              ]
            }
          ]
        }
      ]
    }
  ],
}
