import { useState } from 'react'
import { REPORT_REASONS } from '../lib/audit'
import type { ReportReason } from '../lib/api/messages'
import type { Message } from '../types/db'
import { Icon } from './Icon'

/** Жалоба на чужое сообщение: причина плюс пара слов для админа. */
export function ReportModal({
  message,
  onClose,
  onSend,
}: {
  message: Message
  onClose: () => void
  onSend: (reason: ReportReason, note: string) => Promise<void>
}) {
  const [reason, setReason] = useState<ReportReason>('abuse')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await onSend(reason, note)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setBusy(false)
    }
  }

  const preview = message.body?.trim() || message.attachment_name || 'сообщение без текста'
  const author = message.sender?.display_name ?? message.sender?.username ?? 'Аноним'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-5" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] rounded-2xl border border-[#2a3340] bg-[#161b22] p-5"
      >
        <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold">
          <Icon name="shield" size={18} className="text-[#d29922]" /> Пожаловаться
        </h2>
        <p className="mb-4 text-sm text-[#9aa7b4]">
          Жалобу увидит только главный админ: {author} о ней не узнает. Сообщение останется в чате,
          пока админ не решит иначе.
        </p>

        <p className="mb-3 line-clamp-2 rounded-lg border-l-2 border-[#2a3340] bg-[#0e1116] px-3 py-2 text-sm text-[#9aa7b4]">
          «{preview}»
        </p>

        <div className="mb-4 space-y-1.5">
          {REPORT_REASONS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setReason(r.id)}
              className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition ${
                reason === r.id ? 'border-[#58a6ff] bg-[#58a6ff]/10' : 'border-[#2a3340] hover:bg-[#1c2430]'
              }`}
            >
              <span
                className={`h-3.5 w-3.5 shrink-0 rounded-full border ${
                  reason === r.id ? 'border-[#58a6ff] bg-[#58a6ff]' : 'border-[#2a3340]'
                }`}
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium">{r.label}</span>
                <span className="block truncate text-xs text-[#64727f]">{r.hint}</span>
              </span>
            </button>
          ))}
        </div>

        <textarea
          rows={2}
          value={note}
          maxLength={300}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Что не так? (необязательно)"
          className="mb-4 w-full resize-y rounded-lg border border-[#2a3340] bg-[#0e1116] px-3 py-2 text-sm outline-none placeholder:text-[#64727f] focus:border-[#58a6ff]"
        />

        {error && (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg border border-[#2a3340] py-2.5 text-[#9aa7b4] transition hover:text-white"
          >
            Отмена
          </button>
          <button
            disabled={busy}
            className="flex-1 rounded-lg bg-[#d29922] py-2.5 font-semibold text-[#0e1116] transition hover:bg-[#e3ad33] disabled:opacity-50"
          >
            {busy ? 'Отправляем…' : 'Пожаловаться'}
          </button>
        </div>
      </form>
    </div>
  )
}
