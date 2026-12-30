import type { CoverArt } from '../components/NewsCover'
import { OFFERS } from './billing'
import type { Offer } from './billing'
import { t } from '../i18n'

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
  { label: t('ผลิตภัณฑ์'), href: '#features' },
  { label: t('โซลูชัน'), href: '#industry' },
  { label: t('ราคา'), href: '#pricing' },
  { label: t('นักพัฒนา'), href: '#developers' },
  { label: t('ข่าวสาร'), href: '#news' },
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
  t('โทรศัพท์'),
  'LINE',
  'Facebook',
  'Website',
  'Genesys Cloud',
  'Developer API',
] as const

/** guide = คำพูดของหุ่นยนต์ในขั้นนั้น */
export const STEPS = [
  { title: t('สร้าง Agent'), description: t('ชื่อ บทบาท บุคลิก ภาษา เสียง'), guide: t('ตั้งชื่อ เลือกเสียงให้น้องได้เลยค่ะ') },
  { title: t('เติมความรู้'), description: t('อัปโหลด PDF / Word / Excel'), guide: t('ขออ่านเอกสารสักครู่นะคะ') },
  { title: t('ทดสอบ'), description: t('ลองโทรหรือแชทก่อนใช้จริง'), guide: t('ลองคุยกันก่อนได้เลยค่ะ') },
  { title: t('เชื่อมช่องทาง'), description: t('เบอร์โทร LINE หรือเว็บไซต์'), guide: t('พร้อมรับลูกค้าแล้วค่ะ!') },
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
    status: t('พร้อม Demo'),
    features: [
      {
        title: t('คุยกับลูกค้า'),
        description: t('รับสายอัตโนมัติ · โทรออกเป็นแคมเปญ · แชท LINE / เว็บ'),
      },
      {
        title: t('ตอบได้ถูกต้อง'),
        description: t('ตอบจากเอกสารบริษัท · ต่อระบบบริษัท (Tools)'),
      },
      {
        title: t('วัดผลได้จริง'),
        description: t('Dashboard & Analysis · ฟังย้อนหลัง'),
      },
    ],
  },
  { id: 'chatbot', name: 'Chatbot', status: t('เร็วๆ นี้'), features: [] },
  { id: 'digital-human', name: 'Digital Human', status: t('เร็วๆ นี้'), features: [] },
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
    name: t('เช้า'),
    channel: t('โทรออก'),
    isCall: true,
    lines: [
      { from: 'bot', text: t('สวัสดีค่ะ ต้องการต่ออายุประกันรถใช่ไหมคะ') },
      { from: 'customer', text: t('ใช่ครับ') },
    ],
  },
  {
    id: 'day',
    from: 11,
    name: t('กลางวัน'),
    channel: t('แชท LINE'),
    isCall: false,
    lines: [
      { from: 'customer', text: t('ขอเช็กเบี้ยหน่อย') },
      { from: 'bot', text: t('ได้ค่ะ รถรุ่นอะไรคะ') },
    ],
  },
  {
    id: 'evening',
    from: 17,
    name: t('เย็น'),
    channel: t('สายเข้า'),
    isCall: true,
    lines: [
      { from: 'customer', text: t('ขอเลื่อนนัดเป็นพรุ่งนี้ได้ไหม') },
      { from: 'bot', text: t('ได้ค่ะ พรุ่งนี้ 10 โมงนะคะ') },
    ],
  },
  {
    id: 'night',
    from: 21,
    name: t('กลางคืน'),
    channel: t('สายเข้า'),
    isCall: true,
    lines: [
      { from: 'customer', text: t('รถเสียกลางทาง ทำยังไงดีครับ') },
      { from: 'bot', text: t('บอกจุดที่อยู่ได้เลยค่ะ จะประสานให้ทันที') },
    ],
  },
]

// source คือบรรทัดในเอกสารจำลองที่บอทใช้ตอบ
export const DOCUMENT_QUESTIONS = [
  { id: 'cover', label: t('คุ้มครองอะไรบ้าง'), source: t('คุ้มครองรถชน รถหาย และไฟไหม้'), answer: t('คุ้มครองรถชน รถหาย และไฟไหม้ค่ะ') },
  { id: 'claim', label: t('เคลมได้ตอนไหน'), source: t('แจ้งเคลมได้ตลอด 24 ชั่วโมง'), answer: t('แจ้งเคลมได้ตลอด 24 ชั่วโมงเลยค่ะ') },
  { id: 'renew', label: t('ต่ออายุเมื่อไร'), source: t('ต่ออายุล่วงหน้าได้ 90 วัน'), answer: t('ต่อล่วงหน้าได้ 90 วันก่อนหมดอายุค่ะ') },
]

export const WEEK_CALLS = [
  { day: t('จันทร์'), short: t('จ'), calls: 76 },
  { day: t('อังคาร'), short: t('อ'), calls: 104 },
  { day: t('พุธ'), short: t('พ'), calls: 92 },
  { day: t('พฤหัสบดี'), short: t('พฤ'), calls: 136 },
  { day: t('ศุกร์'), short: t('ศ'), calls: 120 },
  { day: t('เสาร์'), short: t('ส'), calls: 164 },
  { day: t('อาทิตย์'), short: t('อา'), calls: 148 },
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
    name: t('ประกันภัย'),
    title: t('ดูแลทุกคำถาม ก่อนและหลังทำประกัน'),
    description: t('ตอบเรื่องกรมธรรม์ รับแจ้งเหตุ และเตือนก่อนหมดอายุ ถ้าลูกค้าอยากคุยกับคน บอทส่งต่อให้ตัวแทนพร้อมข้อมูลที่คุยไว้'),
    useCases: [t('สอบถามความคุ้มครอง'), t('แจ้งเตือนต่ออายุ'), t('ส่งต่อให้ตัวแทน')],
    lines: [
      t('สวัสดีค่ะ แจ้งเหตุหรือสอบถามเรื่องไหนคะ'),
      t('รถโดนชนท้ายครับ ต้องแจ้งเคลมยังไง'),
      t('ขอทะเบียนรถกับจุดเกิดเหตุค่ะ'),
      t('ทะเบียน 1กก 1234 อยู่ถนนพระราม 9 ครับ'),
      t('รับเรื่องแล้วค่ะ เจ้าหน้าที่เคลมจะโทรกลับนะคะ'),
    ],
    summary: [
      { label: t('เรื่อง'), value: t('แจ้งเคลม รถโดนชนท้าย') },
      { label: t('ข้อมูลที่ได้'), value: t('ทะเบียนรถ และจุดเกิดเหตุ') },
      { label: t('ขั้นต่อไป'), value: t('เจ้าหน้าที่เคลมโทรกลับ') },
    ],
  },
  {
    id: 'banking',
    name: t('ธนาคารและการเงิน'),
    title: t('ช่วยเรื่องบัตรและบัญชี ได้ทุกเวลา'),
    description: t('เตือนวันครบกำหนด ตอบคำถามเรื่องบัตรและบัญชี เรื่องที่ต้องให้คนตัดสินใจ บอทนัดเวลาให้เจ้าหน้าที่โทรกลับ'),
    useCases: [t('แจ้งวันครบกำหนด'), t('สอบถามบัตรและบัญชี'), t('นัดเจ้าหน้าที่โทรกลับ')],
    lines: [
      t('สวัสดีค่ะ ยอดบัตรของคุณครบกำหนดวันที่ 25 นี้ค่ะ'),
      t('ขอจ่ายวันที่ 28 ได้ไหมคะ'),
      t('ขอส่งเรื่องให้เจ้าหน้าที่พิจารณานะคะ สะดวกรับสายช่วงไหนคะ'),
      t('ช่วงบ่ายค่ะ'),
      t('บันทึกแล้วค่ะ เจ้าหน้าที่จะโทรหาช่วงบ่ายนะคะ'),
    ],
    summary: [
      { label: t('เรื่อง'), value: t('ขอเลื่อนวันชำระ') },
      { label: t('ข้อมูลที่ได้'), value: t('ขอจ่ายวันที่ 28') },
      { label: t('ขั้นต่อไป'), value: t('เจ้าหน้าที่โทรกลับช่วงบ่าย') },
    ],
  },
  {
    id: 'hospital',
    name: t('โรงพยาบาล'),
    title: t('นัด เลื่อน และเตือนคนไข้ ไม่ต้องรอสาย'),
    description: t('รับนัดและเลื่อนนัดได้ในสายเดียว โทรเตือนก่อนถึงวันนัด ส่วนคำถามเรื่องอาการ บอทส่งต่อให้พยาบาล'),
    useCases: [t('นัดและเลื่อนนัด'), t('โทรเตือนก่อนวันนัด'), t('ส่งต่อพยาบาล')],
    lines: [
      t('สวัสดีค่ะ ต้องการนัดหมายหรือสอบถามเรื่องไหนคะ'),
      t('ขอเลื่อนนัดทำฟันพรุ่งนี้ค่ะ'),
      t('เป็นวันพฤหัสบดี บ่ายสองโมง สะดวกไหมคะ'),
      t('สะดวกค่ะ'),
      t('เลื่อนนัดให้แล้วค่ะ จะโทรเตือนก่อนวันนัดนะคะ'),
    ],
    summary: [
      { label: t('เรื่อง'), value: t('เลื่อนนัดทำฟัน') },
      { label: t('ข้อมูลที่ได้'), value: t('พฤหัสบดี 14:00 น.') },
      { label: t('ขั้นต่อไป'), value: t('โทรเตือนก่อนวันนัด') },
    ],
  },
  {
    id: 'retail',
    name: t('ค้าปลีก'),
    title: t('ตอบเรื่องคำสั่งซื้อ โดยไม่ต้องให้ลูกค้ารอ'),
    description: t('เช็กสถานะพัสดุ ตอบเรื่องสินค้าและการคืนของ ช่วงโปรโมชันที่สายเข้าเยอะ ลูกค้าก็ยังได้คำตอบ'),
    useCases: [t('เช็กสถานะพัสดุ'), t('สอบถามสินค้า'), t('เปลี่ยนหรือคืนของ')],
    lines: [
      t('สวัสดีค่ะ ให้ช่วยเรื่องคำสั่งซื้อไหมคะ'),
      t('ของยังไม่มาเลยครับ สั่งไปสามวันแล้ว'),
      t('ขอหมายเลขคำสั่งซื้อค่ะ'),
      t('A1024 ครับ'),
      t('กำลังจัดส่งค่ะ ของจะถึงพรุ่งนี้นะคะ'),
    ],
    summary: [
      { label: t('เรื่อง'), value: t('ติดตามพัสดุ') },
      { label: t('ข้อมูลที่ได้'), value: t('คำสั่งซื้อ A1024') },
      { label: t('ขั้นต่อไป'), value: t('ส่งข้อความเมื่อของถึง') },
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
  lite: { description: t('1 สายพร้อมกัน'), lines: 1 },
  starter: { description: t('3 สายพร้อมกัน'), lines: 3 },
  growth: { description: t('5 สายพร้อมกัน · Campaign'), lines: 5 },
  enterprise: { description: t('6 สายขึ้นไป · เสียงเฉพาะแบรนด์ · SLA'), lines: null },
}

// ชื่อและราคามาจากหน้าแพ็กเกจและเครดิต จะได้ตรงกันเสมอ TODO: ใส่ราคาจริงหลังพี่เลี้ยงยืนยัน
export const PLANS: Plan[] = OFFERS.monthly.map(({ id, name, price, period, popular, contact }) => ({
  id,
  name,
  popular,
  ...PLAN_DETAILS[id],
  ...(contact
    ? { price: t('ติดต่อทีม'), cta: { label: t('คุยกับทีมขาย'), href: LINKS.contactSales } }
    : { price, period, cta: { label: t('เลือกแพ็กเกจ'), href: LINKS.startFree } }),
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
    category: t('ผลิตภัณฑ์'),
    date: t('22 ธ.ค. 2569'),
    title: t('Voicebot พร้อมให้ลองคุยแล้ว'),
    excerpt: t('เลือกธุรกิจที่ใกล้เคียงกับคุณ แล้วดูบอทรับสายตัวอย่างได้จากหน้านี้'),
    art: 'voice',
  },
  {
    id: 2,
    category: t('เร็วๆ นี้'),
    date: t('15 ธ.ค. 2569'),
    title: t('Chatbot และ Digital Human กำลังจะมา'),
    excerpt: t('ดูแลลูกค้าได้ทั้งทางแชทและบนหน้าจอ เพิ่มจากการคุยด้วยเสียง'),
    art: 'chat',
  },
  {
    id: 3,
    category: t('เคล็ดลับ'),
    date: t('8 ธ.ค. 2569'),
    title: t('เตรียมเอกสารอย่างไรให้บอทตอบตรง'),
    excerpt: t('แยกหัวข้อให้ชัด ใช้ตัวเลขล่าสุด และเอาข้อมูลเก่าออกก่อนอัปโหลด'),
    art: 'document',
  },
  {
    id: 4,
    category: t('นักพัฒนา'),
    date: t('1 ธ.ค. 2569'),
    title: t('สั่งให้บอทโทรออกจากระบบของคุณ'),
    excerpt: t('ส่ง request ผ่าน Developer API เมื่อคำสั่งซื้อเปลี่ยนสถานะ แล้วบอทโทรแจ้งลูกค้า'),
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
    question: t('Voicebot, Chatbot และ Digital Human ต่างกันอย่างไร?'),
    answer: t('ต่างกันที่วิธีคุยกับลูกค้า ตอนนี้ Voicebot พร้อมให้ลองแล้ว อีกสองแบบกำลังจะมา'),
    facts: [
      { label: 'Voicebot', value: t('คุยด้วยเสียง') },
      { label: 'Chatbot', value: t('ตอบเป็นข้อความ') },
      { label: 'Digital Human', value: t('มีหน้าตาและเสียง') },
    ],
    link: { label: t('ดูว่า Voicebot ทำอะไรได้'), href: '#features' },
  },
  {
    id: 'nocode',
    question: t('เริ่มต้นสร้าง AI Agent ต้องเขียนโค้ดไหม?'),
    answer: t('ไม่ต้อง ตั้งค่าผ่านหน้าเว็บได้ทั้งหมด ส่วนทีมที่มีนักพัฒนาจะต่อกับระบบของตัวเองผ่าน API ก็ได้'),
    facts: STEPS.map(({ title }, index) => ({ label: t`ขั้นที่ ${index + 1}`, value: title })),
    link: { label: t('ดูขั้นตอนการสร้าง'), href: '#how' },
  },
  {
    id: 'knowledge',
    question: t('AI ตอบคำถามจากข้อมูลของบริษัทได้อย่างไร?'),
    answer: t('อัปโหลดเอกสารของบริษัท เมื่อลูกค้าถาม AI จะหาส่วนที่ตรงกับคำถามแล้วตอบจากตรงนั้น'),
    facts: [
      { label: t('คุณอัปโหลด'), value: t('ไฟล์ PDF หรือ Word') },
      { label: t('ลูกค้าถาม'), value: t('AI หาในเอกสาร') },
      { label: t('AI ตอบ'), value: t('ตามที่เอกสารเขียน') },
    ],
    link: { label: t('ลองถามจากเอกสารตัวอย่าง'), href: '#features' },
  },
  {
    id: 'pricing',
    question: t('มีแพ็กเกจไหนและเริ่มต้นราคาเท่าไหร่?'),
    answer: t`มี ${PLANS.length} แพ็กเกจ เริ่มต้น ${PLANS[0].price} ต่อเดือน ถ้าไม่ได้ใช้ทุกเดือน เลือกเติมเครดิตแทนได้ (ราคาตัวอย่าง)`,
    facts: PLANS.map(({ name, price }) => ({ label: name, value: price })),
    link: { label: t('เทียบแพ็กเกจ'), href: '#pricing' },
  },
]

export const FOOTER_GROUPS: { title: string; links: LinkItem[] }[] = [
  {
    title: t('ผลิตภัณฑ์'),
    links: ['Voicebot', 'Chatbot', 'Digital Human'].map((label) => ({
      label,
      href: '#features',
    })),
  },
  {
    title: t('บริษัท'),
    links: [
      { label: t('ลูกค้าของเรา'), href: '#clients' },
      { label: t('ข่าวสาร'), href: '#news' },
      { label: t('ติดต่อเรา'), href: LINKS.contactSales },
    ],
  },
  {
    title: t('นักพัฒนา'),
    links: [
      { label: 'Developer API', href: '#developers' },
      { label: 'Release notes', href: LINKS.releaseNotes },
      { label: t('Chatbot เดิม ↗'), href: LINKS.legacyChatbot },
    ],
  },
]
