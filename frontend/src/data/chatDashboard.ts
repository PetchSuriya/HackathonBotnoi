// ข้อมูลจำลองของหน้า Dashboard ฝั่ง Chat สร้างด้วยวิธีเดียวกับฝั่ง Voice
// TODO: เปลี่ยนให้ดึงจาก API จริง
import { CHAT_AGENTS } from './chatChannels'
import { createActivity } from './dashboard'

export const CHAT_SOURCES = ['LINE', 'เว็บ']

/** seconds ของฝั่งนี้คือเวลาที่ Agent ใช้ตอบ ไม่ใช่ความยาวของแชท */
export const chatActivity = createActivity({
  agents: CHAT_AGENTS,
  sources: CHAT_SOURCES,
  seed: 71000,
  hours: [7, 22],
  // แชทร้านค้าเชื่อมไว้แค่ LINE ตรงกับหน้าช่องทาง
  volumes: [
    [2.4, 0],
    [1.1, 0.8],
  ],
  rates: [0.8, 0.73],
  averageSeconds: [3.1, 3.9],
  secondsTrend: 1,
  longestMinutes: 0,
})
