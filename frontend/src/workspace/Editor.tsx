import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import type { Command } from './commands'
import { api } from './api'
const labels: Record<string, string> = {
  subtasks: 'Checklist (optional)',
  dependency: 'Depends on',
  count: 'Monthly installments / lease months',
  unit: 'Property',
  user: 'Assigned to',
  amount: 'Amount (BDT)',
  next: 'Visit / next follow-up',
  area: 'Area (sq ft)',
  image: 'Photo · 0 Apartment, 1 Villa, 2 House, 3 Office',
  link: 'Related record (optional)',
  note: 'Notes',
  launch: 'New launch',
}
export default function Editor({
  cmd,
  csrf,
  close,
  saved,
}: {
  cmd: Command
  csrf: string
  close: () => void
  saved: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('')
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog
      className="m-auto max-h-[90svh] w-[min(92vw,540px)] rounded-3xl p-6 text-emerald-950 backdrop:bg-black/40 backdrop:backdrop-blur-sm"
      ref={ref}
      onCancel={close}
    >
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          const body: Record<string, unknown> = { ...cmd.fixed }
          for (const [k, type] of Object.entries(cmd.fields))
            body[k] = type === 'checkbox' ? form.has(k) : form.get(k)
          setBusy(true)
          try {
            await api('actions/' + cmd.path, body, csrf)
            saved()
          } catch (err) {
            setError((err as Error).message)
            setBusy(false)
          }
        }}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold">{cmd.label}</h2>
          <button type="button" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {Object.entries(cmd.fields).map(([k, type]) => (
            <label
              key={k}
              className={
                'grid content-start gap-1 text-sm font-medium first-letter:uppercase ' +
                (['note', 'title', 'image', 'name', 'unit'].includes(k)
                  ? 'sm:col-span-2'
                  : '')
              }
            >
              {k === 'amount' && cmd.fixed.kind === 'Milestone'
                ? 'Progress (%)'
                : labels[k] || k}
              {Array.isArray(type) ? (
                <select
                  name={k}
                  required={k !== 'manager' && k !== 'dependency'}
                  defaultValue={String(cmd.defaults[k] ?? '')}
                >
                  {!type.length && (
                    <option value="">No eligible records</option>
                  )}
                  {type.map((opt) =>
                    typeof opt === 'string' ? (
                      <option key={opt}>{opt}</option>
                    ) : (
                      <option key={opt.id} value={opt.id}>
                        {opt.name}
                      </option>
                    ),
                  )}
                </select>
              ) : type === 'checkbox' ? (
                <input
                  name={k}
                  type="checkbox"
                  defaultChecked={!!cmd.defaults[k]}
                />
              ) : (
                <input
                  name={k}
                  type={type === 'optional' ? 'text' : type}
                  required={type !== 'optional'}
                  defaultValue={String(cmd.defaults[k] ?? '')}
                  min={type === 'number' ? 0 : undefined}
                  maxLength={500}
                />
              )}
            </label>
          ))}
        </div>
        {!Object.keys(cmd.fields).length && (
          <p>Confirm this change to the demo records?</p>
        )}
        {cmd.path === 'payment' && (
          <p className="mt-4 text-sm">
            Records a receipt only. No money is transferred.
          </p>
        )}
        <p role="alert" className="my-3 text-sm text-red-800">
          {error}
        </p>
        <button disabled={busy} className="primary w-full">
          {busy ? 'Saving...' : 'Confirm'}
        </button>
      </form>
    </dialog>
  )
}
