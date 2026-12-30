import type { CoverArt } from '../components/NewsCover'
import { OFFERS } from './billing'
import type { Offer } from './billing'

// เนื้อหาทั้งหมดของ landing page อยู่ที่นี่ แก้ข้อความได้โดยไม่ต้องแตะ component
// ข้อความใน [ ] คือ placeholder ที่รอข้อมูลจริง

// TODO: เปลี่ยนเป็น URL จริงเมื่อมีหน้าปลายทาง
export const LINKS = {
  login: '/login.html',
  startFree: '/login.html',
  bookDemo: '#cta',
  contactSales: '#cta',
  apiDocs: '#developers',
  allNews: '#news',
  releaseNotes: '#developers',
  legacyChatbot: '#top',
  privacy: '#top',
}

// บัญชีทดลองสำหรับ mockup เท่านั้น ทุกคนเห็นได้ในโค้ดหน้าเว็บ ห้ามใส่บัญชีจริง
export const DEMO_ACCOUNT = {
  email: 'demo@botnoi.test',
  password: 'demo1234',
}

export interface LinkItem {
  label: string
  href: string
}

export const NAV_ITEMS: LinkItem[] = [
  { label: 'ผลิตภัณฑ์', href: '#features' },
  { label: 'โซลูชัน', href: '#industry' },
  { label: 'ราคา', href: '#pricing' },
  { label: 'นักพัฒนา', href: '#developers' },
  { label: 'ข่าวสาร', href: '#news' },
]

export type HeroLanguage = 'th' | 'en'

export const HERO_LANGUAGES: { id: HeroLanguage; label: string }[] = [
  { id: 'th', label: 'ไทย' },
  { id: 'en', label: 'English' },
]

/** บทสนทนาตัวอย่างใน Hero แยกตาม id ของ INDUSTRIES สลับกันพูด เริ่มจาก AI */
export const HERO_DEMOS: Record<string, Record<HeroLanguage, string[]>> = {
  insurance: {
    th: [
      'สวัสดีค่ะ ต้องการต่ออายุประกันรถใช่ไหมคะ',
      'ใช่ครับ ขอเช็กเบี้ยปีนี้หน่อย',
      'ได้ค่ะ ขอทะเบียนรถเพื่อตรวจสอบกรมธรรม์นะคะ',
      'ช่วยส่งต่อให้ตัวแทนเลยครับ',
    ],
    en: [
      'Hello! Are you calling to renew your car insurance?',
      'Yes, I would like to check this year’s premium.',
      'Sure. May I have your plate number to look up the policy?',
      'Please put me through to an agent.',
    ],
  },
  banking: {
    th: [
      'สวัสดีค่ะ วันนี้ให้ช่วยเรื่องบัญชีหรือบัตรดีคะ',
      'ทำบัตรหายครับ อยากอายัดก่อน',
      'รับทราบค่ะ ขอยืนยันตัวตนสั้น ๆ แล้วส่งต่อเจ้าหน้าที่ทันทีนะคะ',
      'ได้เลยครับ',
    ],
    en: [
      'Hello! Is this about your account or your card?',
      'I lost my card. I want to block it first.',
      'Understood. I will verify you quickly, then transfer you to our staff.',
      'Okay, go ahead.',
    ],
  },
  hospital: {
    th: [
      'สวัสดีค่ะ โทรมายืนยันนัดตรวจสุขภาพพรุ่งนี้เก้าโมงค่ะ',
      'ขอเลื่อนเป็นช่วงบ่ายได้ไหมคะ',
      'ได้ค่ะ มีว่างบ่ายสองโมง สะดวกไหมคะ',
      'สะดวกค่ะ ขอบคุณนะคะ',
    ],
    en: [
      'Hello! I am calling to confirm your check-up tomorrow at 9 a.m.',
      'Could I move it to the afternoon?',
      'Of course. 2 p.m. is available. Does that work?',
      'That works. Thank you!',
    ],
  },
  retail: {
    th: [
      'สวัสดีค่ะ สอบถามเรื่องสินค้าหรือการจัดส่งดีคะ',
      'ของที่สั่งไว้ถึงไหนแล้วครับ',
      'ขอเลขออร์เดอร์ด้วยค่ะ เดี๋ยวเช็กสถานะให้เลย',
      'หนึ่งศูนย์สองสี่ครับ',
    ],
    en: [
      'Hello! Is this about a product or a delivery?',
      'Where is my order?',
      'May I have your order number? I will check it right away.',
      'One zero two four.',
    ],
  },
}

export const CHANNELS = [
  'โทรศัพท์',
  'LINE',
  'Facebook',
  'Website',
  'Genesys Cloud',
  'Developer API',
] as const

/** guide = คำพูดของหุ่นยนต์ในขั้นนั้น */
export const STEPS = [
  { title: 'สร้าง Agent', description: 'ชื่อ บทบาท บุคลิก ภาษา เสียง', guide: 'ตั้งชื่อ เลือกเสียงให้น้องได้เลยค่ะ' },
  { title: 'เติมความรู้', description: 'อัปโหลด PDF / Word / Excel', guide: 'ขออ่านเอกสารสักครู่นะคะ' },
  { title: 'ทดสอบ', description: 'ลองโทรหรือแชทก่อนใช้จริง', guide: 'ลองคุยกันก่อนได้เลยค่ะ' },
  { title: 'เชื่อมช่องทาง', description: 'เบอร์โทร LINE หรือเว็บไซต์', guide: 'พร้อมรับลูกค้าแล้วค่ะ!' },
]

export interface Product {
  id: string
  name: string
  status: string
  features: { title: string; description: string }[]
}

// features ว่าง = ยังไม่เปิดให้ใช้ หน้าเว็บจะแสดง "เร็วๆ นี้"
export const PRODUCTS: Product[] = [
  {
    id: 'voicebot',
    name: 'Voicebot',
    status: 'พร้อม Demo',
    features: [
      {
        title: 'คุยกับลูกค้า',
        description: 'รับสายอัตโนมัติ · โทรออกเป็นแคมเปญ · แชท LINE / เว็บ',
      },
      {
        title: 'ตอบได้ถูกต้อง',
        description: 'ตอบจากเอกสารบริษัท · ต่อระบบบริษัท (Tools)',
      },
      {
        title: 'วัดผลได้จริง',
        description: 'Dashboard & Analysis · ฟังย้อนหลัง',
      },
    ],
  },
  { id: 'chatbot', name: 'Chatbot', status: 'เร็วๆ นี้', features: [] },
  { id: 'digital-human', name: 'Digital Human', status: 'เร็วๆ นี้', features: [] },
]

export interface DayMoment {
  id: 'night' | 'morning' | 'day' | 'evening'
  /** ชั่วโมงที่เริ่มช่วงนี้ */
  from: number
  name: string
  channel: string
  isCall: boolean
  lines: { from: 'bot' | 'customer'; text: string }[]
}

// บทสนทนาจำลอง เรียงตามเวลา ก่อนช่วงแรกของวันนับเป็นกลางคืน
export const DAY_MOMENTS: DayMoment[] = [
  {
    id: 'morning',
    from: 5,
    name: 'เช้า',
    channel: 'โทรออก',
    isCall: true,
    lines: [
      { from: 'bot', text: 'สวัสดีค่ะ ต้องการต่ออายุประกันรถใช่ไหมคะ' },
      { from: 'customer', text: 'ใช่ครับ' },
    ],
  },
  {
    id: 'day',
    from: 11,
    name: 'กลางวัน',
    channel: 'แชท LINE',
    isCall: false,
    lines: [
      { from: 'customer', text: 'ขอเช็กเบี้ยหน่อย' },
      { from: 'bot', text: 'ได้ค่ะ รถรุ่นอะไรคะ' },
    ],
  },
  {
    id: 'evening',
    from: 17,
    name: 'เย็น',
    channel: 'สายเข้า',
    isCall: true,
    lines: [
      { from: 'customer', text: 'ขอเลื่อนนัดเป็นพรุ่งนี้ได้ไหม' },
      { from: 'bot', text: 'ได้ค่ะ พรุ่งนี้ 10 โมงนะคะ' },
    ],
  },
  {
    id: 'night',
    from: 21,
    name: 'กลางคืน',
    channel: 'สายเข้า',
    isCall: true,
    lines: [
      { from: 'customer', text: 'รถเสียกลางทาง ทำยังไงดีครับ' },
      { from: 'bot', text: 'บอกจุดที่อยู่ได้เลยค่ะ จะประสานให้ทันที' },
    ],
  },
]

// source คือบรรทัดในเอกสารจำลองที่บอทใช้ตอบ
export const DOCUMENT_QUESTIONS = [
  { id: 'cover', label: 'คุ้มครองอะไรบ้าง', source: 'คุ้มครองรถชน รถหาย และไฟไหม้', answer: 'คุ้มครองรถชน รถหาย และไฟไหม้ค่ะ' },
  { id: 'claim', label: 'เคลมได้ตอนไหน', source: 'แจ้งเคลมได้ตลอด 24 ชั่วโมง', answer: 'แจ้งเคลมได้ตลอด 24 ชั่วโมงเลยค่ะ' },
  { id: 'renew', label: 'ต่ออายุเมื่อไร', source: 'ต่ออายุล่วงหน้าได้ 90 วัน', answer: 'ต่อล่วงหน้าได้ 90 วันก่อนหมดอายุค่ะ' },
]

export const WEEK_CALLS = [
  { day: 'จันทร์', short: 'จ', calls: 76 },
  { day: 'อังคาร', short: 'อ', calls: 104 },
  { day: 'พุธ', short: 'พ', calls: 92 },
  { day: 'พฤหัสบดี', short: 'พฤ', calls: 136 },
  { day: 'ศุกร์', short: 'ศ', calls: 120 },
  { day: 'เสาร์', short: 'ส', calls: 164 },
  { day: 'อาทิตย์', short: 'อา', calls: 148 },
]

export interface Industry {
  id: string
  name: string
  title: string
  description: string
  useCases: string[]
  /** วางไฟล์ใน public/ แล้วใส่ path เช่น "/audio/insurance.mp3" */
  audioSrc?: string
  /** บทสนทนาจำลอง สลับกันพูด เริ่มจากบอท */
  lines: string[]
  /** สิ่งที่บอทสรุปให้ทีมหลังวางสาย */
  summary: { label: string; value: string }[]
}

// เนื้อหาร่าง: บทสนทนาและสรุปเป็นข้อมูลจำลอง
export const INDUSTRIES: Industry[] = [
  {
    id: 'insurance',
    name: 'ประกันภัย',
    title: 'ดูแลทุกคำถาม ก่อนและหลังทำประกัน',
    description: 'ตอบเรื่องกรมธรรม์ รับแจ้งเหตุ และเตือนก่อนหมดอายุ ถ้าลูกค้าอยากคุยกับคน บอทส่งต่อให้ตัวแทนพร้อมข้อมูลที่คุยไว้',
    useCases: ['สอบถามความคุ้มครอง', 'แจ้งเตือนต่ออายุ', 'ส่งต่อให้ตัวแทน'],
    lines: [
      'สวัสดีค่ะ แจ้งเหตุหรือสอบถามเรื่องไหนคะ',
      'รถโดนชนท้ายครับ ต้องแจ้งเคลมยังไง',
      'ขอทะเบียนรถกับจุดเกิดเหตุค่ะ',
      'ทะเบียน 1กก 1234 อยู่ถนนพระราม 9 ครับ',
      'รับเรื่องแล้วค่ะ เจ้าหน้าที่เคลมจะโทรกลับนะคะ',
    ],
    summary: [
      { label: 'เรื่อง', value: 'แจ้งเคลม รถโดนชนท้าย' },
      { label: 'ข้อมูลที่ได้', value: 'ทะเบียนรถ และจุดเกิดเหตุ' },
      { label: 'ขั้นต่อไป', value: 'เจ้าหน้าที่เคลมโทรกลับ' },
    ],
  },
  {
    id: 'banking',
    name: 'ธนาคารและการเงิน',
    title: 'ช่วยเรื่องบัตรและบัญชี ได้ทุกเวลา',
    description: 'เตือนวันครบกำหนด ตอบคำถามเรื่องบัตรและบัญชี เรื่องที่ต้องให้คนตัดสินใจ บอทนัดเวลาให้เจ้าหน้าที่โทรกลับ',
    useCases: ['แจ้งวันครบกำหนด', 'สอบถามบัตรและบัญชี', 'นัดเจ้าหน้าที่โทรกลับ'],
    lines: [
      'สวัสดีค่ะ ยอดบัตรของคุณครบกำหนดวันที่ 25 นี้ค่ะ',
      'ขอจ่ายวันที่ 28 ได้ไหมคะ',
      'ขอส่งเรื่องให้เจ้าหน้าที่พิจารณานะคะ สะดวกรับสายช่วงไหนคะ',
      'ช่วงบ่ายค่ะ',
      'บันทึกแล้วค่ะ เจ้าหน้าที่จะโทรหาช่วงบ่ายนะคะ',
    ],
    summary: [
      { label: 'เรื่อง', value: 'ขอเลื่อนวันชำระ' },
      { label: 'ข้อมูลที่ได้', value: 'ขอจ่ายวันที่ 28' },
      { label: 'ขั้นต่อไป', value: 'เจ้าหน้าที่โทรกลับช่วงบ่าย' },
    ],
  },
  {
    id: 'hospital',
    name: 'โรงพยาบาล',
    title: 'นัด เลื่อน และเตือนคนไข้ ไม่ต้องรอสาย',
    description: 'รับนัดและเลื่อนนัดได้ในสายเดียว โทรเตือนก่อนถึงวันนัด ส่วนคำถามเรื่องอาการ บอทส่งต่อให้พยาบาล',
    useCases: ['นัดและเลื่อนนัด', 'โทรเตือนก่อนวันนัด', 'ส่งต่อพยาบาล'],
    lines: [
      'สวัสดีค่ะ ต้องการนัดหมายหรือสอบถามเรื่องไหนคะ',
      'ขอเลื่อนนัดทำฟันพรุ่งนี้ค่ะ',
      'เป็นวันพฤหัสบดี บ่ายสองโมง สะดวกไหมคะ',
      'สะดวกค่ะ',
      'เลื่อนนัดให้แล้วค่ะ จะโทรเตือนก่อนวันนัดนะคะ',
    ],
    summary: [
      { label: 'เรื่อง', value: 'เลื่อนนัดทำฟัน' },
      { label: 'ข้อมูลที่ได้', value: 'พฤหัสบดี 14:00 น.' },
      { label: 'ขั้นต่อไป', value: 'โทรเตือนก่อนวันนัด' },
    ],
  },
  {
    id: 'retail',
    name: 'ค้าปลีก',
    title: 'ตอบเรื่องคำสั่งซื้อ โดยไม่ต้องให้ลูกค้ารอ',
    description: 'เช็กสถานะพัสดุ ตอบเรื่องสินค้าและการคืนของ ช่วงโปรโมชันที่สายเข้าเยอะ ลูกค้าก็ยังได้คำตอบ',
    useCases: ['เช็กสถานะพัสดุ', 'สอบถามสินค้า', 'เปลี่ยนหรือคืนของ'],
    lines: [
      'สวัสดีค่ะ ให้ช่วยเรื่องคำสั่งซื้อไหมคะ',
      'ของยังไม่มาเลยครับ สั่งไปสามวันแล้ว',
      'ขอหมายเลขคำสั่งซื้อค่ะ',
      'A1024 ครับ',
      'กำลังจัดส่งค่ะ ของจะถึงพรุ่งนี้นะคะ',
    ],
    summary: [
      { label: 'เรื่อง', value: 'ติดตามพัสดุ' },
      { label: 'ข้อมูลที่ได้', value: 'คำสั่งซื้อ A1024' },
      { label: 'ขั้นต่อไป', value: 'ส่งข้อความเมื่อของถึง' },
    ],
  },
]

// TODO: ใส่ชื่อและโลโก้จริงของทั้ง 13 องค์กร
export const CLIENTS = Array.from({ length: 13 }, (_, i) => `logo ${i + 1}`)

export interface Plan extends Pick<Offer, 'id' | 'name' | 'price' | 'period' | 'popular'> {
  description: string
  /** จำนวนสายที่รับพร้อมกันได้ null = จัดตามที่ตกลงกับทีมขาย */
  lines: number | null
  cta: LinkItem
}

const PLAN_DETAILS: Record<string, Pick<Plan, 'description' | 'lines'>> = {
  lite: { description: '1 สายพร้อมกัน', lines: 1 },
  starter: { description: '3 สายพร้อมกัน', lines: 3 },
  growth: { description: '5 สายพร้อมกัน · Campaign', lines: 5 },
  enterprise: { description: '6 สายขึ้นไป · เสียงเฉพาะแบรนด์ · SLA', lines: null },
}

// ชื่อและราคามาจากหน้าแพ็กเกจและเครดิต จะได้ตรงกันเสมอ TODO: ใส่ราคาจริงหลังพี่เลี้ยงยืนยัน
export const PLANS: Plan[] = OFFERS.monthly.map(({ id, name, price, period, popular, contact }) => ({
  id,
  name,
  popular,
  ...PLAN_DETAILS[id],
  ...(contact
    ? { price: 'ติดต่อทีม', cta: { label: 'คุยกับทีมขาย', href: LINKS.contactSales } }
    : { price, period, cta: { label: 'เลือกแพ็กเกจ', href: LINKS.startFree } }),
}))

export interface NewsItem {
  id: number
  category: string
  date: string
  title: string
  excerpt: string
  art: CoverArt
}

// TODO: เนื้อหาและวันที่สมมติ เปลี่ยนเป็นข่าวจริงของ BOTNOI
export const NEWS: NewsItem[] = [
  {
    id: 1,
    category: 'ผลิตภัณฑ์',
    date: '22 ธ.ค. 2569',
    title: 'Voicebot พร้อมให้ลองคุยแล้ว',
    excerpt: 'เลือกธุรกิจที่ใกล้เคียงกับคุณ แล้วดูบอทรับสายตัวอย่างได้จากหน้านี้',
    art: 'voice',
  },
  {
    id: 2,
    category: 'เร็วๆ นี้',
    date: '15 ธ.ค. 2569',
    title: 'Chatbot และ Digital Human กำลังจะมา',
    excerpt: 'ดูแลลูกค้าได้ทั้งทางแชทและบนหน้าจอ เพิ่มจากการคุยด้วยเสียง',
    art: 'chat',
  },
  {
    id: 3,
    category: 'เคล็ดลับ',
    date: '8 ธ.ค. 2569',
    title: 'เตรียมเอกสารอย่างไรให้บอทตอบตรง',
    excerpt: 'แยกหัวข้อให้ชัด ใช้ตัวเลขล่าสุด และเอาข้อมูลเก่าออกก่อนอัปโหลด',
    art: 'document',
  },
  {
    id: 4,
    category: 'นักพัฒนา',
    date: '1 ธ.ค. 2569',
    title: 'สั่งให้บอทโทรออกจากระบบของคุณ',
    excerpt: 'ส่ง request ผ่าน Developer API เมื่อคำสั่งซื้อเปลี่ยนสถานะ แล้วบอทโทรแจ้งลูกค้า',
    art: 'code',
  },
]

export interface Faq {
  id: string
  question: string
  answer: string
  /** สรุปสั้น ๆ ใต้คำตอบ */
  facts: { label: string; value: string }[]
  link: LinkItem
}

// TODO: คำตอบร่างจากข้อมูลในหน้านี้ ให้ทีม BOTNOI ตรวจก่อนใช้จริง
export const FAQS: Faq[] = [
  {
    id: 'products',
    question: 'Voicebot, Chatbot และ Digital Human ต่างกันอย่างไร?',
    answer: 'ต่างกันที่วิธีคุยกับลูกค้า ตอนนี้ Voicebot พร้อมให้ลองแล้ว อีกสองแบบกำลังจะมา',
    facts: [
      { label: 'Voicebot', value: 'คุยด้วยเสียง' },
      { label: 'Chatbot', value: 'ตอบเป็นข้อความ' },
      { label: 'Digital Human', value: 'มีหน้าตาและเสียง' },
    ],
    link: { label: 'ดูว่า Voicebot ทำอะไรได้', href: '#features' },
  },
  {
    id: 'nocode',
    question: 'เริ่มต้นสร้าง AI Agent ต้องเขียนโค้ดไหม?',
    answer: 'ไม่ต้อง ตั้งค่าผ่านหน้าเว็บได้ทั้งหมด ส่วนทีมที่มีนักพัฒนาจะต่อกับระบบของตัวเองผ่าน API ก็ได้',
    facts: STEPS.map(({ title }, index) => ({ label: `ขั้นที่ ${index + 1}`, value: title })),
    link: { label: 'ดูขั้นตอนการสร้าง', href: '#how' },
  },
  {
    id: 'knowledge',
    question: 'AI ตอบคำถามจากข้อมูลของบริษัทได้อย่างไร?',
    answer: 'อัปโหลดเอกสารของบริษัท เมื่อลูกค้าถาม AI จะหาส่วนที่ตรงกับคำถามแล้วตอบจากตรงนั้น',
    facts: [
      { label: 'คุณอัปโหลด', value: 'ไฟล์ PDF หรือ Word' },
      { label: 'ลูกค้าถาม', value: 'AI หาในเอกสาร' },
      { label: 'AI ตอบ', value: 'ตามที่เอกสารเขียน' },
    ],
    link: { label: 'ลองถามจากเอกสารตัวอย่าง', href: '#features' },
  },
  {
    id: 'pricing',
    question: 'มีแพ็กเกจไหนและเริ่มต้นราคาเท่าไหร่?',
    answer: `มี ${PLANS.length} แพ็กเกจ เริ่มต้น ${PLANS[0].price} ต่อเดือน ถ้าไม่ได้ใช้ทุกเดือน เลือกเติมเครดิตแทนได้ (ราคาตัวอย่าง)`,
    facts: PLANS.map(({ name, price }) => ({ label: name, value: price })),
    link: { label: 'เทียบแพ็กเกจ', href: '#pricing' },
  },
]

export const FOOTER_GROUPS: { title: string; links: LinkItem[] }[] = [
  {
    title: 'ผลิตภัณฑ์',
    links: ['Voicebot', 'Chatbot', 'Digital Human'].map((label) => ({
      label,
      href: '#features',
    })),
  },
  {
    title: 'บริษัท',
    links: [
      { label: 'ลูกค้าของเรา', href: '#clients' },
      { label: 'ข่าวสาร', href: '#news' },
      { label: 'ติดต่อเรา', href: LINKS.contactSales },
    ],
  },
  {
    title: 'นักพัฒนา',
    links: [
      { label: 'Developer API', href: '#developers' },
      { label: 'Release notes', href: LINKS.releaseNotes },
      { label: 'Chatbot เดิม ↗', href: LINKS.legacyChatbot },
    ],
  },
]
