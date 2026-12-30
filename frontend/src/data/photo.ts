import { t } from '../i18n'

export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_PHOTO_MB = 10
const SIZE = 320

type PhotoResult = { photo: string; error: '' } | { photo: ''; error: string }
const fail = (error: string): PhotoResult => ({ photo: '', error })

/** ย่อและตัดรูปเป็นสี่เหลี่ยมจัตุรัสในเบราว์เซอร์ ให้เล็กพอจะจำไว้ในแท็บได้ */
export async function readPhoto(file: File): Promise<PhotoResult> {
  if (!PHOTO_TYPES.includes(file.type)) return fail(t('ใช้ได้เฉพาะไฟล์ JPG, PNG หรือ WebP'))
  if (file.size > MAX_PHOTO_MB * 1024 * 1024) return fail(t`รูปใหญ่เกิน ${MAX_PHOTO_MB} MB ลองเลือกรูปที่เล็กลง`)
  try {
    const image = await createImageBitmap(file)
    const canvas = document.createElement('canvas')
    canvas.width = SIZE
    canvas.height = SIZE
    const context = canvas.getContext('2d')
    if (!context) return fail(t('เปิดรูปนี้ไม่ได้ ลองเลือกรูปอื่น'))
    const side = Math.min(image.width, image.height)
    // รูปแนวตั้งหน้าคนมักอยู่ค่อนไปด้านบน จึงตัดด้านล่างออกมากกว่า
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, SIZE, SIZE)
    context.drawImage(image, (image.width - side) / 2, (image.height - side) * 0.3, side, side, 0, 0, SIZE, SIZE)
    image.close()
    return { photo: canvas.toDataURL('image/jpeg', 0.86), error: '' }
  } catch {
    return fail(t('เปิดรูปนี้ไม่ได้ ไฟล์อาจเสีย ลองเลือกรูปอื่น'))
  }
}
