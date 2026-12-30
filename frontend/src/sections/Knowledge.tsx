import { useEffect, useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { BindAgentsDialog } from '../components/BindAgentsDialog'
import { CreateSetDialog } from '../components/CreateSetDialog'
import { DeleteDialog } from '../components/DeleteDialog'
import { FilePages } from '../components/FilePages'
import { NavIcon } from '../components/Icons'
import { getLinkedMode } from '../components/linkedMode'
import { KnowledgeBrain } from '../components/KnowledgeBrain'
import { UsageMeter } from '../components/UsageMeter'
import { DEMO_PROCESSING_FILE, MAX_FILES, MAX_STORAGE, checkFiles, formatMegabytes, getTone, getUsage, loadSets, saveSets } from '../data/knowledge'
import type { KnowledgeFile, KnowledgeSet } from '../data/knowledge'
import { loadAgents } from '../data/agents'
import { loadChatAgents } from '../data/chatbots'
import { useReloadOnReturn } from '../data/storage'
import { t } from '../i18n'

const PROCESSING_TIME = 3000
const isPending = (file: KnowledgeFile) => file.status === t('กำลังประมวลผล') && file.id !== DEMO_PROCESSING_FILE

/** Mockup: ไฟล์ไม่ได้ถูกอัปโหลดหรืออ่านเนื้อหา ใช้แค่ชื่อกับขนาด และจำไว้จนกว่าจะปิดแท็บ */
export function Knowledge() {
  const [sets, setSets] = useState(loadSets)
  const [selectedId, setSelectedId] = useState(sets[0].id)
  const [errors, setErrors] = useState<string[]>([])
  const [dialog, setDialog] = useState<'create' | 'bind' | null>(null)
  const [deleting, setDeleting] = useState<KnowledgeFile | null>(null)
  /** ไฟล์ที่เพิ่งป้อนให้หุ่น */
  const [fed, setFed] = useState({ turn: 0, names: [] as string[] })
  const panelHeading = useRef<HTMLHeadingElement>(null)

  const selected = sets.find((set) => set.id === selectedId) ?? sets[0]
  const usage = getUsage(sets)
  const readyCount = selected.files.filter((file) => file.status === t('พร้อมใช้')).length

  useReloadOnReturn()

  const updateSets = (next: KnowledgeSet[]) => {
    setSets(next)
    saveSets(next)
  }

  // จำลองการประมวลผลไฟล์ที่เพิ่ม รวมถึงไฟล์ที่ค้างจากการออกจากหน้าไปก่อน
  useEffect(() => {
    if (!sets.some((set) => set.files.some(isPending))) return
    const timer = setTimeout(() => {
      const next = sets.map((set) => ({
        ...set,
        files: set.files.map((file): KnowledgeFile => (isPending(file) ? { ...file, status: t('พร้อมใช้') } : file)),
      }))
      setSets(next)
      saveSets(next)
    }, PROCESSING_TIME)
    return () => clearTimeout(timer)
  }, [sets])

  const updateSelected = (change: Partial<KnowledgeSet>) =>
    updateSets(sets.map((set) => (set === selected ? { ...set, ...change } : set)))

  // ปุ่มที่กดหายไปหลังทำรายการ จึงย้ายโฟกัสมาที่ชื่อชุดความรู้
  const focusPanel = () => requestAnimationFrame(() => panelHeading.current?.focus())

  const selectSet = (id: string) => {
    setSelectedId(id)
    setErrors([])
    setFed({ turn: 0, names: [] })
  }

  const addFiles = (files: File[]) => {
    const result = checkFiles(files, selected.files.map((file) => file.name), usage)
    setErrors(result.errors)
    if (!result.accepted.length) return
    const added = result.accepted.map(({ name, size }): KnowledgeFile => ({ id: crypto.randomUUID(), name, size, status: t('กำลังประมวลผล') }))
    updateSelected({ files: [...added, ...selected.files] })
    setFed({ turn: fed.turn + 1, names: added.map((file) => file.name) })
  }

  return (
    <AppShell page="Knowledge" mode={getLinkedMode()} width="wide">
      {(notify) => (
        <>
          <p className="row muted">
            Knowledge <span className="tag">{t('ข้อมูลจำลอง')}</span>
          </p>
          <div className="row between page-head">
            <div>
              <h1>{t('สมองของ Agent')}</h1>
              <p className="muted">{t('Agent จะตอบคำถามลูกค้าจากเอกสารในชุดที่ผูกไว้')}</p>
            </div>
            <button type="button" className="button primary" data-tour="new-set" onClick={() => setDialog('create')}>
              {t('+ สร้างชุดความรู้')}
            </button>
          </div>

          <div className="calls-container">
            <KnowledgeBrain
              sets={sets}
              selected={selected}
              fed={fed}
              busy={selected.files.some(isPending)}
              rejected={errors.length > 0}
              onSelect={selectSet}
              onFiles={addFiles}
            />

            {/* key ใหม่ทำให้กล่องเลื่อนขึ้นมาใหม่ทุกครั้งที่เปลี่ยนชุด */}
            <section key={selected.id} className={`memory ${getTone(selected.id)}`} aria-label={t('รายละเอียดชุดความรู้')}>
              <div className="memory-files">
                <h2 ref={panelHeading} tabIndex={-1}>
                  {selected.name}
                </h2>
                <p className="muted">
                  {!selected.files.length
                    ? t('ยังไม่มีไฟล์ในชุดนี้ กด “ป้อนไฟล์” หรือลากไฟล์มาวางที่หุ่นด้านบน')
                    : readyCount === selected.files.length
                      ? t`พร้อมใช้ครบ ${readyCount} ไฟล์`
                      : t`พร้อมใช้ ${readyCount} จาก ${selected.files.length} ไฟล์`}
                </p>
                <div className="field-error" role="alert">
                  {errors.map((error) => (
                    <p key={error}>{error}</p>
                  ))}
                </div>
                {selected.files.length > 0 && <FilePages files={selected.files} onDelete={setDeleting} />}
              </div>

              <div className="memory-agents">
                <h3>{t('Agent ที่ใช้ชุดนี้')}</h3>
                {selected.agents.length ? (
                  <ul>
                    {selected.agents.map((agent) => (
                      <li key={agent}>
                        <NavIcon name="agents" />
                        <span>{agent}</span>
                        <button
                          type="button"
                          aria-label={t`เลิกผูกกับ ${agent}`}
                          onClick={() => {
                            updateSelected({ agents: selected.agents.filter((item) => item !== agent) })
                            notify(t`${agent} เลิกใช้ “${selected.name}” แล้ว`)
                            focusPanel()
                          }}
                        >
                          <NavIcon name="close" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="route-warning">{t('ยังไม่มี Agent ใช้ เอกสารชุดนี้จึงยังไม่ถูกใช้ตอบคำถาม')}</p>
                )}
                <button type="button" className="button" data-tour="bind-agent" onClick={() => setDialog('bind')}>
                  {selected.agents.length ? t('เลือก Agent') : t('+ ผูก Agent')}
                </button>
                <h3>{t('พื้นที่รวมทุกชุด')}</h3>
                <div className="usages">
                  <UsageMeter
                    label={t('พื้นที่')}
                    value={usage.bytes}
                    max={MAX_STORAGE}
                    text={`${formatMegabytes(usage.bytes)} / ${formatMegabytes(MAX_STORAGE)} MB`}
                  />
                  <UsageMeter label={t('ไฟล์')} value={usage.count} max={MAX_FILES} text={`${usage.count} / ${MAX_FILES}`} />
                </div>
              </div>
            </section>
          </div>

          {dialog === 'create' && (
            <CreateSetDialog
              existingNames={sets.map((set) => set.name)}
              onCancel={() => setDialog(null)}
              onCreate={(name) => {
                const id = crypto.randomUUID()
                updateSets([...sets, { id, name, agents: [], files: [] }])
                selectSet(id)
                setDialog(null)
                notify(t`สร้างชุดความรู้ “${name}” แล้ว`)
                focusPanel()
              }}
            />
          )}
          {dialog === 'bind' && (
            <BindAgentsDialog
              target={selected.name}
              hint={t('Agent ที่เลือกจะใช้เอกสารในชุดนี้ตอบคำถาม')}
              names={[...loadAgents(), ...loadChatAgents()].map((agent) => agent.name)}
              initial={selected.agents}
              onCancel={() => setDialog(null)}
              onSave={(agents) => {
                updateSelected({ agents })
                setDialog(null)
                notify(t`บันทึก Agent ที่ใช้ “${selected.name}” แล้ว`)
              }}
            />
          )}
          {deleting && (
            <DeleteDialog
              name={deleting.name}
              confirmLabel={t('ลบไฟล์')}
              onCancel={() => setDeleting(null)}
              onConfirm={() => {
                updateSelected({ files: selected.files.filter((file) => file.id !== deleting.id) })
                setDeleting(null)
                notify(t`ลบ “${deleting.name}” แล้ว`)
                focusPanel()
              }}
            >
              {selected.agents.length > 0 && t`${selected.agents.join(t(' และ '))} จะใช้ไฟล์นี้ตอบคำถามไม่ได้อีก`}
            </DeleteDialog>
          )}
        </>
      )}
    </AppShell>
  )
}
