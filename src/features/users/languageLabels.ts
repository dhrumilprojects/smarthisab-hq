import type { AppLanguage } from '../../data/types'

// Shown the way the app names them (SMA-75)
export const LANGUAGES: { id: AppLanguage; label: string }[] = [
  { id: 'hi-Latn', label: 'Hindi (Hinglish)' },
  { id: 'en', label: 'English' },
]

export function languageLabel(language: AppLanguage) {
  return LANGUAGES.find((l) => l.id === language)!.label
}
