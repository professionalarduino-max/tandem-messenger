import type { IconName } from '../components/Icon'
import type { ReportReason } from './api/messages'

/** Как показать строку журнала: что написать, какой значок и каким цветом. */
export interface ActionLook {
  text: string
  icon: IconName
  tone: string
}

const ACTIONS: Record<string, ActionLook> = {
  ban: { text: 'заблокировал', icon: 'ban', tone: '#f85149' },
  unban: { text: 'разблокировал', icon: 'check', tone: '#3fb950' },
  mute: { text: 'выдал мут', icon: 'mute', tone: '#d29922' },
  unmute: { text: 'снял мут', icon: 'check', tone: '#3fb950' },
  super_on: { text: 'сделал главным админом', icon: 'crown', tone: '#d29922' },
  super_off: { text: 'снял права главного админа', icon: 'crown', tone: '#9aa7b4' },
  purge: { text: 'стёр все сообщения', icon: 'trash', tone: '#f85149' },
  strikes_reset: { text: 'обнулил баллы за мат', icon: 'refresh', tone: '#58a6ff' },
  ip_ban: { text: 'закрыл адрес', icon: 'globe', tone: '#f85149' },
  ip_unban: { text: 'открыл адрес', icon: 'globe', tone: '#3fb950' },
  word_add: { text: 'добавил слово в фильтр', icon: 'filter', tone: '#bc8cff' },
  word_remove: { text: 'убрал слово из фильтра', icon: 'filter', tone: '#9aa7b4' },
  pin: { text: 'закрепил чат у всех', icon: 'pin', tone: '#58a6ff' },
  unpin: { text: 'открепил чат', icon: 'pin', tone: '#9aa7b4' },
  home: { text: 'назначил главный чат', icon: 'pin', tone: '#d29922' },
  bot_on: { text: 'включил бота', icon: 'sparkle', tone: '#3fb950' },
  bot_off: { text: 'выключил бота', icon: 'sparkle', tone: '#f85149' },
  report_closed: { text: 'разобрал жалобу', icon: 'shield', tone: '#58a6ff' },
}

export function actionLook(action: string): ActionLook {
  return ACTIONS[action] ?? { text: action, icon: 'shield', tone: '#9aa7b4' }
}

/** Причины жалобы: подпись для кнопки и для списка в админке. */
export const REPORT_REASONS: { id: ReportReason; label: string; hint: string }[] = [
  { id: 'spam', label: 'Спам', hint: 'реклама, рассылка, одно и то же по кругу' },
  { id: 'abuse', label: 'Оскорбления', hint: 'травля, угрозы, переход на личности' },
  { id: 'profanity', label: 'Мат', hint: 'ругань, которую не поймал фильтр' },
  { id: 'other', label: 'Другое', hint: 'всё остальное — опишите словами' },
]

export function reasonLabel(id: string) {
  return REPORT_REASONS.find((r) => r.id === id)?.label ?? 'Другое'
}
