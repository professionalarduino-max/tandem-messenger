import { useEffect, useMemo, useState } from 'react'
import { listConversations } from '../lib/api/conversations'
import { isChannel, isPublicChat } from '../lib/chat'
import { plural } from '../lib/format'
import type { ConversationPreview, Message } from '../types/db'
import { Avatar } from './Avatar'
import { Icon } from './Icon'

/**
 * Куда переслать сообщение. Отмечаем сразу несколько чатов:
 * пересылка в каждый идёт отдельным вызовом, поэтому частичный успех возможен —
 * о нём честно пишем в самом окне.
 */
export function ForwardModal({
  message,
  fromId,
  onClose,
  onForward,
}: {
  message: Message
  /** текущий чат — в него пересылать незачем */
  fromId: string
  onClose: () => void
  onForward: (conversationId: string) => Promise<void>
}) {
  const [chats, setChats] = useState<ConversationPreview[] | null>(null)
  const [picked, setPicked] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<number>(0)

  useEffect(() => {
    listConversations()
      .then((list) => setChats(list))
      .catch((e) => setError(e instanceof Error ? e.message : String(e)))
  }, [])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (chats ?? [])
      .filter((c) => c.id !== fromId)
      // в канал пишут только админы — чужие каналы в списке только мешают
      .filter((c) => !isChannel(c.type) || c.my_role === 'admin')
      .filter((c) => !q || (c.title ?? '').toLowerCase().includes(q))
  }, [chats, fromId, query])

  function toggle(id: string) {
    setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  async function submit() {
    if (picked.length === 0) return
    setBusy(true)
    setError(null)
    let sent = 0
    try {
      for (const id of picked) {
        await onForward(id)
        sent += 1
        setDone(sent)
      }
      onClose()
    } catch (e) {
      // часть чатов уже получила сообщение — об этом нужно сказать, а не молча закрыться
      const why = e instanceof Error ? e.message : String(e)
      setError(sent > 0 ? `Переслано в ${sent} из ${picked.length}. Дальше не вышло: ${why}` : why)
      setBusy(false)
    }
  }

  const preview = message.body?.trim() || message.attachment_name || 'сообщение без текста'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-5" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[80vh] w-full max-w-[460px] flex-col rounded-2xl border border-[#2a3340] bg-[#161b22] p-5"
      >
        <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold">
          <Icon name="send" size={18} className="text-[#58a6ff]" /> Переслать
        </h2>
        <p className="mb-3 line-clamp-2 text-sm text-[#9aa7b4]">«{preview}»</p>

        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Найти чат…"
          className="mb-3 w-full rounded-lg border border-[#2a3340] bg-[#0e1116] px-3 py-2 text-sm outline-none placeholder:text-[#64727f] focus:border-[#58a6ff]"
        />

        <div className="min-h-0 flex-1 overflow-y-auto">
          {chats === null && <p className="py-6 text-center text-sm text-[#64727f]">Загружаем чаты…</p>}
          {chats !== null && visible.length === 0 && (
            <p className="py-6 text-center text-sm text-[#64727f]">Подходящих чатов нет</p>
          )}
          {visible.map((c) => (
            <button
              key={c.id}
              onClick={() => toggle(c.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition ${
                picked.includes(c.id) ? 'bg-[#1f6feb]/20' : 'hover:bg-[#1c2430]'
              }`}
            >
              <Avatar name={c.title} seed={c.id} url={c.avatar_url} size={36} square={isPublicChat(c.type)} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{c.title ?? 'Без названия'}</span>
                <span className="block truncate text-xs text-[#64727f]">
                  {isPublicChat(c.type)
                    ? plural(c.member_count, 'участник', 'участника', 'участников')
                    : 'личный чат'}
                </span>
              </span>
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                  picked.includes(c.id) ? 'border-[#58a6ff] bg-[#58a6ff] text-[#0e1116]' : 'border-[#2a3340]'
                }`}
              >
                {picked.includes(c.id) && <Icon name="check" size={12} />}
              </span>
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-[#2a3340] py-2.5 text-[#9aa7b4] transition hover:text-white"
          >
            Отмена
          </button>
          <button
            onClick={submit}
            disabled={busy || picked.length === 0}
            className="flex-1 rounded-lg bg-[#58a6ff] py-2.5 font-semibold text-[#0e1116] transition hover:bg-[#79b8ff] disabled:opacity-50"
          >
            {busy
              ? `Пересылаем ${done + 1}/${picked.length}…`
              : picked.length > 1
                ? `Переслать в ${picked.length}`
                : 'Переслать'}
          </button>
        </div>
      </div>
    </div>
  )
}
