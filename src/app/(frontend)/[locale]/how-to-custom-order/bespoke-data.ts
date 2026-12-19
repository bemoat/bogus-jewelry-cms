import type { Locale } from '../../locale'

export const bespokeCopy = {
  th: {
    title: 'จากแบบแรกถึงวันส่งมอบ',
    subtitle: '7 ขั้นตอนของการสั่งทำกับโบกัส',
    ctaTitle: 'เริ่มคุยเรื่องแหวนของคุณ',
    cta: 'ปรึกษาโบกัสทาง LINE',
    slot: 'ช่องภาพ',
    steps: [
      ['ปรึกษาและประเมินราคา', 'คุยเรื่องแบบ วัสดุ และงบประมาณผ่าน LINE โบกัสจะช่วยแนะนำทางเลือกและแจ้งราคาเบื้องต้น', 'ปรึกษาผ่าน LINE'],
      ['ยืนยันรายละเอียดและมัดจำ 50%', 'สรุปแบบและรายละเอียดก่อนเริ่มงาน พร้อมชำระมัดจำ 50% เพื่อยืนยันคำสั่งทำ', 'ยืนยันรายละเอียด'],
      ['เลือกวิธีวัดไซซ์แหวน', 'เลือกวิธีวัดไซซ์ที่สะดวกสำหรับคุณ', 'การวัดไซซ์แหวน'],
      ['ตรวจและอนุมัติแบบ 3D', 'ดูรูปแบบและรายละเอียดจากแบบ 3D และยืนยันแบบก่อนเริ่มผลิต', 'แบบ 3D ของแหวน'],
      ['ช่างเริ่มผลิตชิ้นงาน', 'ใช้เวลาประมาณ 3 สัปดาห์หลังอนุมัติแบบ 3D ขึ้นอยู่กับคิวงานในช่วงนั้น', 'ช่างกำลังผลิตชิ้นงาน'],
      ['ตรวจงานและรับภาพชิ้นงานจริง', 'โบกัสตรวจสอบคุณภาพและส่งภาพชิ้นงานจริงให้คุณก่อนส่งมอบ', 'ภาพชิ้นงานหลังตรวจ'],
      ['จัดส่งหรือนัดส่งมอบ', 'เลือกจัดส่งหรือนัดรับกับทีม Bogus ชำระยอดคงเหลือก่อนจัดส่ง หรือในวันส่งมอบกับทีมตามกรณี', 'การส่งมอบชิ้นงาน'],
    ],
    sizing: ['วัดเองที่บ้าน', 'ชำระมัดจำก่อนส่งชุดวัดไซซ์', 'นัดวัดถึงที่', 'ฟรีในกรุงเทพฯ และปริมณฑล ชำระมัดจำวันนัดได้'],
  },
  en: {
    title: 'From first sketch to delivery',
    subtitle: 'Seven steps to your bespoke jewelry with Bogus',
    ctaTitle: 'Start a conversation about your ring',
    cta: 'Consult Bogus on LINE',
    slot: 'Image slot',
    steps: [
      ['Consultation and estimate', 'Discuss your design, materials and budget on LINE. Bogus will suggest options and provide an initial estimate.', 'LINE consultation'],
      ['Confirm and pay the 50% deposit', 'Confirm the design and details, then pay a 50% deposit to place your order.', 'Order confirmation'],
      ['Choose how to measure your ring', 'Choose the sizing option that works for you.', 'Ring sizing'],
      ['Review and approve the 3D design', 'Review the 3D design and approve the details before production begins.', '3D ring design'],
      ['Crafting your piece', 'Production takes approximately three weeks after 3D approval, depending on the current queue.', 'Jeweler at work'],
      ['Quality check and real photos', 'Bogus checks the finished piece and sends photos of the actual jewelry before delivery.', 'Finished jewelry'],
      ['Shipping or handover', 'Choose shipping or arrange a handover with the Bogus team. Pay the balance before shipping or on the handover day, as applicable.', 'Jewelry handover'],
    ],
    sizing: ['Measure at home', 'Pay the deposit before the sizing kit is sent.', 'Book an on-site visit', 'Free in Bangkok and surrounding areas. The deposit can be paid on the appointment day.'],
  },
} satisfies Record<Locale, unknown>

export const bespokeAssetKeys = [
  'bespoke-consultation',
  'bespoke-confirmation',
  'bespoke-sizing',
  'bespoke-3d-design',
  'bespoke-production',
  'bespoke-quality-check',
  'bespoke-handover',
] as const

export const bespokeAssets: Partial<Record<(typeof bespokeAssetKeys)[number], string>> = {}
