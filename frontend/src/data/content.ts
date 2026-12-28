// เนื้อหาทั้งหมดของ landing page อยู่ที่นี่ แก้ข้อความได้โดยไม่ต้องแตะ component
// ข้อความใน [ ] คือ placeholder ที่รอข้อมูลจริง

// TODO: เปลี่ยนเป็น URL จริงเมื่อมีหน้าปลายทาง
export const LINKS = {
  login: '/login.html',
  startFree: '#cta',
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

export interface TranscriptLine {
  speaker: string
  text: string
}

export const HERO_OPTIONS = {
  languages: ['ไทย', 'English'],
  voices: ['น้องบอทน้อย'],
}

export const HERO_TRANSCRIPT: TranscriptLine[] = [
  { speaker: 'น้องบอทน้อย', text: 'สวัสดีค่ะ ต้องการต่ออายุประกันรถใช่ไหมคะ' },
  { speaker: 'คุณ', text: 'ใช่ครับ ขอเช็กเบี้ยปีนี้หน่อย' },
]

export const CHANNELS = [
  'โทรศัพท์',
  'LINE',
  'Facebook',
  'Website',
  'Genesys Cloud',
  'Developer API',
]

export const STEPS = [
  { title: 'สร้าง Agent', description: 'ชื่อ บทบาท บุคลิก ภาษา เสียง' },
  { title: 'เติมความรู้', description: 'อัปโหลด PDF / Word / Excel' },
  { title: 'ทดสอบ', description: 'ลองโทรหรือแชทก่อนใช้จริง' },
  { title: 'เชื่อมช่องทาง', description: 'เบอร์โทร LINE หรือเว็บไซต์' },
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

export interface Industry {
  id: string
  name: string
  title: string
  description: string
  useCases: string[]
  /** วางไฟล์ใน public/ แล้วใส่ path เช่น "/audio/insurance.mp3" */
  audioSrc?: string
  transcript: TranscriptLine[]
}

export const INDUSTRIES: Industry[] = [
  {
    id: 'insurance',
    name: 'ประกันภัย',
    title: 'ดูแลทุกคำถาม ก่อนและหลังทำประกัน',
    description: '[คำอธิบาย use case 2–3 บรรทัด]',
    useCases: ['สอบถามความคุ้มครอง', 'แจ้งเตือนต่ออายุ', 'ส่งต่อให้ตัวแทน'],
    transcript: HERO_TRANSCRIPT,
  },
  {
    id: 'banking',
    name: 'ธนาคารและการเงิน',
    title: '[หัวข้อธนาคารและการเงิน]',
    description: '[คำอธิบาย use case 2–3 บรรทัด]',
    useCases: [],
    transcript: [],
  },
  {
    id: 'hospital',
    name: 'โรงพยาบาล',
    title: '[หัวข้อโรงพยาบาล]',
    description: '[คำอธิบาย use case 2–3 บรรทัด]',
    useCases: [],
    transcript: [],
  },
  {
    id: 'retail',
    name: 'ค้าปลีก',
    title: '[หัวข้อค้าปลีก]',
    description: '[คำอธิบาย use case 2–3 บรรทัด]',
    useCases: [],
    transcript: [],
  },
]

// TODO: ใส่ชื่อและโลโก้จริงของทั้ง 13 องค์กร
export const CLIENTS = Array.from({ length: 13 }, (_, i) => `logo ${i + 1}`)

export interface Plan {
  name: string
  price: string
  description: string
  cta: LinkItem
  popular?: boolean
}

// TODO: ใส่ราคาจริงหลังพี่เลี้ยงยืนยัน
export const PLANS: Plan[] = [
  {
    name: 'Lite',
    price: '[ราคา]',
    description: '1 สายพร้อมกัน',
    cta: { label: 'เลือกแพ็กเกจ', href: LINKS.startFree },
  },
  {
    name: 'Starter',
    price: '[ราคา]',
    description: '3 สายพร้อมกัน',
    cta: { label: 'เลือกแพ็กเกจ', href: LINKS.startFree },
  },
  {
    name: 'Growth',
    price: '[ราคา]',
    description: '5 สายพร้อมกัน · Campaign',
    cta: { label: 'เลือกแพ็กเกจ', href: LINKS.startFree },
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 'ติดต่อทีม',
    description: 'เสียงเฉพาะแบรนด์ · SLA',
    cta: { label: 'คุยกับทีมขาย', href: LINKS.contactSales },
  },
]

// TODO: ใส่ตัวอย่างจาก API Documentation จริง
export const CODE_SNIPPET = '{ code snippet ตัวอย่าง }'

export interface NewsItem {
  id: number
  category: string
  date: string
  title: string
  excerpt?: string
}

export const FEATURED_NEWS: NewsItem = {
  id: 1,
  category: 'ผลิตภัณฑ์',
  date: '[วันที่]',
  title: '[หัวข้อข่าวเด่น ยาวได้ 2 บรรทัด]',
  excerpt: '[คำโปรย 1 บรรทัด]',
}

export const NEWS: NewsItem[] = [2, 3, 4].map((id) => ({
  id,
  category: '[หมวดข่าว]',
  date: '[วันที่]',
  title: '[หัวข้อข่าว 2 บรรทัด]',
}))

export const FAQS = [
  'Voicebot, Chatbot และ Digital Human ต่างกันอย่างไร?',
  'เริ่มต้นสร้าง AI Agent ต้องเขียนโค้ดไหม?',
  'AI ตอบคำถามจากข้อมูลของบริษัทได้อย่างไร?',
  'มีแพ็กเกจไหนและเริ่มต้นราคาเท่าไหร่?',
].map((question) => ({ question, answer: '[คำตอบ]' }))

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
