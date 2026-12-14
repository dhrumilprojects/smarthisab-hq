import { useRef, useState } from 'react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import SidePanel from '../../components/ui/SidePanel'
import Textarea from '../../components/ui/Textarea'
import type { Announcement, AnnouncementInput, AnnouncementStatus } from '../../data/types'
import { dayKey, formatDate, formatTime, fromDayKey } from '../users/istFormat'
import AnnouncementViewers from './AnnouncementViewers'
import { CTA_ROUTES, isVersion, isVersionOlder, STATUS_LABEL, STATUS_TONE } from './announcementLabels'
import { useSaveAnnouncement, useSetAnnouncementStatus, useUploadAnnouncementImage } from './useAnnouncements'

// The app shows at most 5 slides in one go
const MAX_SLIDES = 5

// Big images load slowly on the phones our users have
const MAX_IMAGE_BYTES = 1024 * 1024

type Props = {
  // null for a new one
  announcement: Announcement | null
  canEdit: boolean
  onClose: () => void
}

// Form state: everything as text, the way the inputs hold it
type Form = {
  slides: { title: string; body: string; titleEn: string; bodyEn: string; imageUrl: string }[]
  minAppVersion: string
  maxAppVersion: string
  priority: string
  startAt: string
  endAt: string
  ctaRoute: string
  ctaLabel: string
  ctaLabelEn: string
}

const EMPTY_SLIDE = { title: '', body: '', titleEn: '', bodyEn: '', imageUrl: '' }

function toForm(announcement: Announcement | null): Form {
  return {
    slides: announcement?.slides.map((slide) => ({
      title: slide.title,
      body: slide.body,
      titleEn: slide.titleEn ?? '',
      bodyEn: slide.bodyEn ?? '',
      imageUrl: slide.imageUrl ?? '',
    })) ?? [EMPTY_SLIDE],
    minAppVersion: announcement?.minAppVersion ?? '',
    maxAppVersion: announcement?.maxAppVersion ?? '',
    priority: String(announcement?.priority ?? 0),
    startAt: announcement?.startAt ? dayKey(announcement.startAt) : '',
    endAt: announcement?.endAt ? dayKey(announcement.endAt) : '',
    ctaRoute: announcement?.cta?.route ?? '',
    ctaLabel: announcement?.cta?.label ?? '',
    ctaLabelEn: announcement?.cta?.labelEn ?? '',
  }
}

function toInput(form: Form): AnnouncementInput {
  return {
    slides: form.slides.map((slide) => ({
      title: slide.title.trim(),
      body: slide.body.trim(),
      titleEn: slide.titleEn.trim() || null,
      bodyEn: slide.bodyEn.trim() || null,
      imageUrl: slide.imageUrl.trim() || null,
    })),
    minAppVersion: form.minAppVersion.trim(),
    maxAppVersion: form.maxAppVersion.trim() || null,
    priority: Number(form.priority) || 0,
    startAt: form.startAt ? fromDayKey(form.startAt) : null,
    endAt: form.endAt ? fromDayKey(form.endAt) : null,
    cta: form.ctaRoute
      ? { route: form.ctaRoute, label: form.ctaLabel.trim(), labelEn: form.ctaLabelEn.trim() || null }
      : null,
  }
}

// What's wrong with the form, or null when it can be saved
function problem(input: AnnouncementInput) {
  if (input.slides.some((slide) => !slide.title || !slide.body)) return 'Every slide needs a Hinglish title and text.'
  if (input.slides.some((slide) => slide.imageUrl && !slide.imageUrl.startsWith('https://')))
    return 'Image links must start with https://'
  if (!isVersion(input.minAppVersion)) return 'From app version must look like 1.10.0'
  if (input.maxAppVersion && !isVersion(input.maxAppVersion)) return 'Until app version must look like 1.12.0'
  if (input.maxAppVersion && isVersionOlder(input.maxAppVersion, input.minAppVersion))
    return 'Until app version is older than From app version.'
  if (input.startAt && input.endAt && input.endAt <= input.startAt) return 'Stop showing on must be after Show from.'
  if (input.cta && !input.cta.label) return 'The button needs a Hinglish label.'
  return null
}

// The next step for each status
const STATUS_ACTION: Record<AnnouncementStatus, { label: string; next: AnnouncementStatus; confirm?: string }> = {
  draft: {
    label: 'Go live',
    next: 'live',
    confirm: 'Users who update to this app version will see it, once. Is that version in the Play Store?',
  },
  live: { label: 'Archive', next: 'archived', confirm: 'The app will stop showing it.' },
  archived: { label: 'Move to draft', next: 'draft' },
}

// Writes or edits one announcement. Read-only for support and sales.
export default function AnnouncementPanel({ announcement, canEdit, onClose }: Props) {
  const [form, setForm] = useState(() => toForm(announcement))
  const save = useSaveAnnouncement()
  const setStatus = useSetAnnouncementStatus()
  const upload = useUploadAnnouncementImage()
  const fileInput = useRef<HTMLInputElement>(null)
  // The slide an image is being picked or uploaded for, and what went wrong
  const [imageSlide, setImageSlide] = useState<number | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const input = toInput(form)
  const error = problem(input)
  const changed = JSON.stringify(input) !== JSON.stringify(toInput(toForm(announcement)))
  const action = announcement && STATUS_ACTION[announcement.status]
  const busy = save.isPending || setStatus.isPending || upload.isPending

  const update = (change: Partial<Form>) => setForm({ ...form, ...change })
  const updateSlide = (index: number, change: Partial<Form['slides'][number]>) =>
    update({ slides: form.slides.map((slide, i) => (i === index ? { ...slide, ...change } : slide)) })

  const pickImage = (index: number) => {
    setImageSlide(index)
    setImageError(null)
    fileInput.current?.click()
  }

  const uploadImage = (file: File | undefined) => {
    if (!file || imageSlide === null) return
    if (!file.type.startsWith('image/')) return setImageError('Pick an image file (JPG, PNG or WebP).')
    if (file.size > MAX_IMAGE_BYTES) return setImageError('The image must be 1 MB or smaller.')
    const index = imageSlide
    upload.mutate(file, {
      // The form may have changed while uploading, so update the latest one
      onSuccess: (url) =>
        setForm((latest) => ({
          ...latest,
          slides: latest.slides.map((slide, i) => (i === index ? { ...slide, imageUrl: url } : slide)),
        })),
      onError: (error) => setImageError(`Couldn't upload: ${error.message}`),
    })
  }

  return (
    <SidePanel label={announcement ? `What's new: ${announcement.slides[0]?.title}` : "New What's new"} onClose={onClose}>
      <input
        ref={fileInput}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(event) => {
          uploadImage(event.target.files?.[0])
          // So picking the same file again still uploads it
          event.target.value = ''
        }}
      />
      <form
        className="space-y-6 p-6"
        onSubmit={(event) => {
          event.preventDefault()
          save.mutate({ id: announcement?.id ?? null, input }, { onSuccess: onClose })
        }}
      >
        <div className="pr-10">
          {announcement ? (
            <div className="flex items-center gap-2">
              <Badge tone={STATUS_TONE[announcement.status]}>{STATUS_LABEL[announcement.status]}</Badge>
              {announcement.updatedAt && (
                <p className="text-xs text-gray-500">
                  Updated {formatDate(announcement.updatedAt)}, {formatTime(announcement.updatedAt)}
                  {announcement.updatedBy && ` by ${announcement.updatedBy}`}
                </p>
              )}
            </div>
          ) : null}
          <h2 className="mt-2 text-lg font-semibold text-gray-900">
            {announcement ? 'Edit announcement' : 'New announcement'}
          </h2>
          {announcement?.status === 'live' && canEdit && (
            <p className="mt-1 text-sm text-amber-700">
              This is live. Saving changes it for users who haven't seen it yet.
            </p>
          )}
        </div>

        <fieldset disabled={!canEdit || busy} className="space-y-6">
          <section className="space-y-3">
            <div>
              <h3 className="text-sm font-medium text-gray-900">Slides</h3>
              <p className="mt-1 text-xs text-gray-500">
                Users who picked English in app 2.0.0 or later see the English text. Left empty, they see the Hinglish.
              </p>
            </div>
            {form.slides.map((slide, index) => (
              <div key={index} className="space-y-3 rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-gray-500 uppercase">Slide {index + 1}</p>
                  {canEdit && form.slides.length > 1 && (
                    <Button
                      type="button"
                      variant="danger"
                      onClick={() => update({ slides: form.slides.filter((_, i) => i !== index) })}
                    >
                      Remove
                    </Button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-sm text-gray-700">
                    Title (Hinglish)
                    <Input
                      value={slide.title}
                      onChange={(event) => updateSlide(index, { title: event.target.value })}
                      maxLength={60}
                      placeholder="e.g. Ek tap mein bill pay karein"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-sm text-gray-700">
                    Title (English, optional)
                    <Input
                      value={slide.titleEn}
                      onChange={(event) => updateSlide(index, { titleEn: event.target.value })}
                      maxLength={60}
                      placeholder="e.g. Pay a bill in one tap"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-sm text-gray-700">
                    Text (Hinglish)
                    <Textarea
                      value={slide.body}
                      onChange={(event) => updateSlide(index, { body: event.target.value })}
                      maxLength={200}
                      placeholder="e.g. Jis bill ka paisa baaki hai, uspe ab Pay button hai."
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-sm text-gray-700">
                    Text (English, optional)
                    <Textarea
                      value={slide.bodyEn}
                      onChange={(event) => updateSlide(index, { bodyEn: event.target.value })}
                      maxLength={200}
                      placeholder="e.g. Every bill with money still due now has a Pay button."
                    />
                  </label>
                </div>
                <label className="flex flex-col gap-1 text-sm text-gray-700">
                  Image link (optional)
                  <Input
                    value={slide.imageUrl}
                    onChange={(event) => updateSlide(index, { imageUrl: event.target.value })}
                    placeholder="https://…"
                  />
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  {canEdit && (
                    <Button type="button" onClick={() => pickImage(index)}>
                      {upload.isPending && imageSlide === index ? 'Uploading…' : 'Upload image'}
                    </Button>
                  )}
                  <span className="text-xs text-gray-500">Shown wide (16:9) above the title. Up to 1 MB.</span>
                </div>
                {imageError && imageSlide === index && <p className="text-sm text-red-600">{imageError}</p>}
                {slide.imageUrl.startsWith('https://') && (
                  <img src={slide.imageUrl} alt="" className="aspect-video w-48 rounded-md bg-gray-100 object-cover" />
                )}
              </div>
            ))}
            {canEdit && form.slides.length < MAX_SLIDES && (
              <Button
                type="button"
                onClick={() => update({ slides: [...form.slides, EMPTY_SLIDE] })}
              >
                Add slide
              </Button>
            )}
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-medium text-gray-900">Who sees it</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm text-gray-700">
                From app version
                <Input
                  value={form.minAppVersion}
                  onChange={(event) => update({ minAppVersion: event.target.value })}
                  placeholder="1.10.0"
                />
                <span className="text-xs text-gray-500">The first version with the feature.</span>
              </label>
              <label className="flex flex-col gap-1 text-sm text-gray-700">
                Until app version (optional)
                <Input
                  value={form.maxAppVersion}
                  onChange={(event) => update({ maxAppVersion: event.target.value })}
                  placeholder="Leave empty for every later version"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm text-gray-700">
                Show from (optional)
                <Input type="date" value={form.startAt} onChange={(event) => update({ startAt: event.target.value })} />
              </label>
              <label className="flex flex-col gap-1 text-sm text-gray-700">
                Stop showing on (optional)
                <Input type="date" value={form.endAt} onChange={(event) => update({ endAt: event.target.value })} />
              </label>
              <label className="flex flex-col gap-1 text-sm text-gray-700">
                Priority
                <Input
                  type="number"
                  value={form.priority}
                  onChange={(event) => update({ priority: event.target.value })}
                />
                <span className="text-xs text-gray-500">
                  Higher shows first when a user has several to see. The app shows 5 slides at most.
                </span>
              </label>
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-medium text-gray-900">Button on the last slide (optional)</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm text-gray-700">
                Opens
                <Select value={form.ctaRoute} onChange={(event) => update({ ctaRoute: event.target.value })}>
                  <option value="">No button</option>
                  {CTA_ROUTES.map(({ route, label }) => (
                    <option key={route} value={route}>
                      {label}
                    </option>
                  ))}
                </Select>
              </label>
              {form.ctaRoute && (
                <>
                  <label className="flex flex-col gap-1 text-sm text-gray-700">
                    Button label (Hinglish)
                    <Input
                      value={form.ctaLabel}
                      onChange={(event) => update({ ctaLabel: event.target.value })}
                      maxLength={24}
                      placeholder="e.g. Dues kholein"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-sm text-gray-700">
                    Button label (English, optional)
                    <Input
                      value={form.ctaLabelEn}
                      onChange={(event) => update({ ctaLabelEn: event.target.value })}
                      maxLength={24}
                      placeholder="e.g. Open Dues"
                    />
                  </label>
                </>
              )}
            </div>
          </section>
        </fieldset>

        {canEdit && (
          <div className="space-y-3 border-t border-gray-200 pt-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" variant="primary" disabled={busy || !!error || (announcement !== null && !changed)}>
                {save.isPending ? 'Saving…' : announcement ? 'Save changes' : 'Save as draft'}
              </Button>
              {action && (
                <Button
                  type="button"
                  disabled={busy || changed}
                  onClick={() => {
                    if (action.confirm && !window.confirm(action.confirm)) return
                    setStatus.mutate({ id: announcement.id, status: action.next }, { onSuccess: onClose })
                  }}
                >
                  {setStatus.isPending ? 'Saving…' : action.label}
                </Button>
              )}
            </div>
            {error && <p className="text-sm text-gray-500">{error}</p>}
            {action && changed && !error && (
              <p className="text-sm text-gray-500">Save your changes before you {action.label.toLowerCase()}.</p>
            )}
            {(save.isError || setStatus.isError) && (
              <p className="text-sm text-red-600">Couldn't save: {(save.error ?? setStatus.error)?.message}</p>
            )}
          </div>
        )}
      </form>
      {announcement && announcement.status !== 'draft' && (
        <div className="px-6 pb-6">
          <AnnouncementViewers announcementId={announcement.id} />
        </div>
      )}
    </SidePanel>
  )
}
