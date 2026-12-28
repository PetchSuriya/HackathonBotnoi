import { useEffect, useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { BindAgentsDialog } from '../components/BindAgentsDialog'
import { CreateSetDialog } from '../components/CreateSetDialog'
import { DeleteDialog } from '../components/DeleteDialog'
import { FileDrop } from '../components/FileDrop'
import { NavIcon } from '../components/Icons'
import type { Mode } from '../components/Sidebar'
import { UsageMeter } from '../components/UsageMeter'
import { DEMO_PROCESSING_FILE, MAX_FILES, MAX_STORAGE, checkFiles, formatMegabytes, formatSize, getUsage, loadSets, saveSets } from '../data/knowledge'
import type { KnowledgeFile, KnowledgeSet } from '../data/knowledge'
import { useReloadOnReturn } from '../data/storage'

const PROCESSING_TIME = 3000

/** Mockup: ไฟล์ไม่ได้ถูกอัปโหลดหรืออ่านเนื้อหา ใช้แค่ชื่อกับขนาด และจำไว้จนกว่าจะปิดแท็บ */
export function Knowledge({ mode = 'voice' }: { mode?: Mode }) {
  const [sets, setSets] = useState(loadSets)
  const [selectedId, setSelectedId] = useState(sets[0].id)
  const [errors, setErrors] = useState<string[]>([])
  const [dialog, setDialog] = useState<'create' | 'bind' | null>(null)
  const [deleting, setDeleting] = useState<KnowledgeFile | null>(null)
  const panelHeading = useRef<HTMLHeadingElement>(null)

  const selected = sets.find((set) => set.id === selectedId) ?? sets[0]
  const usage = getUsage(sets)

  useReloadOnReturn()

  const updateSets = (next: KnowledgeSet[]) => {
    setSets(next)
    saveSets(next)
  }

  // จำลองการประมวลผลไฟล์ที่เพิ่ม รวมถึงไฟล์ที่ค้างจากการออกจากหน้าไปก่อน
  useEffect(() => {
    const isPending = (file: KnowledgeFile) => file.status === 'กำลังประมวลผล' && file.id !== DEMO_PROCESSING_FILE
    if (!sets.some((set) => set.files.some(isPending))) return
    const timer = setTimeout(() => {
      const next = sets.map((set) => ({
        ...set,
        files: set.files.map((file): KnowledgeFile => (isPending(file) ? { ...file, status: 'พร้อมใช้' } : file)),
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
  }

  const addFiles = (files: File[]) => {
    const result = checkFiles(files, selected.files.map((file) => file.name), usage)
    setErrors(result.errors)
    if (!result.accepted.length) return
    const added = result.accepted.map(({ name, size }): KnowledgeFile => ({ id: crypto.randomUUID(), name, size, status: 'กำลังประมวลผล' }))
    updateSelected({ files: [...added, ...selected.files] })
  }

  return (
    <AppShell mode={mode} page="Knowledge">
      {(notify) => (
        <>
          <p className="row muted">
            Knowledge <span className="tag">ข้อมูลจำลอง</span>
          </p>
          <div className="row between page-head">
            <h1>เอกสารที่ Agent ใช้ตอบคำถาม</h1>
            <button type="button" className="button primary" onClick={() => setDialog('create')}>
              + สร้างชุดความรู้
            </button>
          </div>

          {mode === 'chat' && (
            <p className="muted shared-note">ชุดความรู้และพื้นที่ใช้ร่วมกันทั้งฝั่ง Voice และ Chat แก้ที่นี่แล้วมีผลกับทุก Agent ที่ใช้อยู่</p>
          )}

          <div className="usages">
            <UsageMeter
              label="พื้นที่"
              value={usage.bytes}
              max={MAX_STORAGE}
              text={`${formatMegabytes(usage.bytes)} / ${formatMegabytes(MAX_STORAGE)} MB`}
            />
            <UsageMeter label="ไฟล์" value={usage.count} max={MAX_FILES} text={`${usage.count} / ${MAX_FILES}`} />
          </div>

          <div className="calls-container">
            <div className="knowledge">
              <ul className="set-list" aria-label="ชุดความรู้">
                {sets.map((set) => (
                  <li key={set.id}>
                    <button type="button" aria-pressed={set === selected} onClick={() => selectSet(set.id)}>
                      <strong>{set.name}</strong>
                      <span>
                        {set.files.length} ไฟล์ · {set.agents.length ? `ใช้กับ ${set.agents.length} agent` : 'ยังไม่ผูกกับ agent'}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <section className="set-panel" aria-label="รายละเอียดชุดความรู้">
                <div className="row between">
                  <h2 ref={panelHeading} tabIndex={-1}>
                    {selected.name}
                  </h2>
                  <button type="button" className="button" onClick={() => setDialog('bind')}>
                    ผูกกับ agent
                  </button>
                </div>
                <div className="row bound-agents">
                  <span className="muted">ใช้กับ:</span>
                  {!selected.agents.length && <span className="muted">ยังไม่มี agent</span>}
                  {selected.agents.map((agent) => (
                    <span key={agent} className="tag">
                      {agent}
                      <button
                        type="button"
                        aria-label={`เลิกผูกกับ ${agent}`}
                        onClick={() => {
                          updateSelected({ agents: selected.agents.filter((item) => item !== agent) })
                          notify(`${agent} เลิกใช้ “${selected.name}” แล้ว`)
                          focusPanel()
                        }}
                      >
                        <NavIcon name="close" />
                      </button>
                    </span>
                  ))}
                </div>

                <FileDrop onFiles={addFiles} />
                <div className="field-error" role="alert">
                  {errors.map((error) => (
                    <p key={error}>{error}</p>
                  ))}
                </div>

                {selected.files.length ? (
                  <table className="data-table tool-table">
                    <caption className="visually-hidden">ไฟล์ใน {selected.name}</caption>
                    <thead>
                      <tr>
                        <th scope="col">ไฟล์</th>
                        <th scope="col" className="wide-only">ขนาด</th>
                        <th scope="col">สถานะ</th>
                        <th scope="col">
                          <span className="visually-hidden">การจัดการ</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {selected.files.map((file) => (
                        <tr key={file.id}>
                          <th scope="row">{file.name}</th>
                          <td className="wide-only">{formatSize(file.size)}</td>
                          <td>
                            <span className={`result ${file.status === 'พร้อมใช้' ? 'success' : 'draft'}`}>
                              <i />
                              {file.status}
                            </span>
                          </td>
                          <td>
                            <div className="tool-actions">
                              <button type="button" className="text-button" aria-label={`ลบ ${file.name}`} onClick={() => setDeleting(file)}>
                                ลบ
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="muted set-empty">ยังไม่มีไฟล์ในชุดนี้ เพิ่มไฟล์แรกจากช่องด้านบนได้เลย</p>
                )}
              </section>
            </div>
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
                notify(`สร้างชุดความรู้ “${name}” แล้ว`)
                focusPanel()
              }}
            />
          )}
          {dialog === 'bind' && (
            <BindAgentsDialog
              mode={mode}
              setName={selected.name}
              initial={selected.agents}
              onCancel={() => setDialog(null)}
              onSave={(agents) => {
                updateSelected({ agents })
                setDialog(null)
                notify(`บันทึก Agent ที่ใช้ “${selected.name}” แล้ว`)
              }}
            />
          )}
          {deleting && (
            <DeleteDialog
              name={deleting.name}
              confirmLabel="ลบไฟล์"
              onCancel={() => setDeleting(null)}
              onConfirm={() => {
                updateSelected({ files: selected.files.filter((file) => file.id !== deleting.id) })
                setDeleting(null)
                notify(`ลบ “${deleting.name}” แล้ว`)
                focusPanel()
              }}
            >
              {selected.agents.length > 0 && `${selected.agents.join(' และ ')} จะใช้ไฟล์นี้ตอบคำถามไม่ได้อีก`}
            </DeleteDialog>
          )}
        </>
      )}
    </AppShell>
  )
}
