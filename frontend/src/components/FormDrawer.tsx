import { useEffect, useRef, useState } from 'react'
import type { ReactNode, Ref } from 'react'
import { Dialog } from './Dialog'
import { t } from '../i18n'

interface FormDrawerProps {
  title: string
  /** แก้ไปแล้วแต่ยังไม่ได้บันทึก จะถามก่อนปิด */
  isDirty: boolean
  /** ส่วนที่อยู่ใต้หัวข้อและไม่เลื่อนตามเนื้อหา */
  header?: ReactNode
  bodyLabel: string
  bodyRef?: Ref<HTMLDivElement>
  children: ReactNode
  /** ปุ่มด้านล่าง รับฟังก์ชันสำหรับปิดแบบถามก่อน */
  footer: (close: () => void) => ReactNode
  onClose: () => void
}

/** ฟอร์มยาวในแผงด้านขวา หัวและปุ่มอยู่กับที่ */
export function FormDrawer({ title, isDirty, header, bodyLabel, bodyRef, children, footer, onClose }: FormDrawerProps) {
  const [confirming, setConfirming] = useState(false)
  const stayButton = useRef<HTMLButtonElement>(null)
  const close = () => (isDirty ? setConfirming(true) : onClose())

  useEffect(() => {
    if (confirming) stayButton.current?.focus()
  }, [confirming])

  return (
    <Dialog drawer title={title} onClose={close}>
      <button type="button" className="side-toggle drawer-close" aria-label={t('ปิด')} onClick={close}>
        <span aria-hidden="true">✕</span>
      </button>
      {header}
      <div ref={bodyRef} className="drawer-body" role="group" aria-label={bodyLabel} tabIndex={-1}>
        {children}
      </div>
      {confirming ? (
        <div className="drawer-foot" role="alertdialog" aria-label={t('ยังไม่ได้บันทึก')}>
          <strong>{t('ยังไม่ได้บันทึก จะปิดเลยไหม?')}</strong>
          <button ref={stayButton} type="button" className="button" onClick={() => setConfirming(false)}>
            {t('กลับไปแก้ต่อ')}
          </button>
          <button type="button" className="button danger" onClick={onClose}>
            {t('ปิดโดยไม่บันทึก')}
          </button>
        </div>
      ) : (
        <div className="drawer-foot">{footer(close)}</div>
      )}
    </Dialog>
  )
}
