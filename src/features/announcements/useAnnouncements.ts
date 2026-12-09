import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../auth/auth'
import { announcementsRepo } from '../../data'
import type { AnnouncementInput, AnnouncementStatus } from '../../data/types'

export function useAnnouncements() {
  return useQuery({ queryKey: ['announcements'], queryFn: announcementsRepo.getAnnouncements })
}

export function useAnnouncementViewers(id: string) {
  return useQuery({ queryKey: ['announcements', id, 'viewers'], queryFn: () => announcementsRepo.getViewers(id) })
}

export function useSaveAnnouncement() {
  const queryClient = useQueryClient()
  const email = useAuth()?.email ?? ''
  return useMutation({
    mutationFn: ({ id, input }: { id: string | null; input: AnnouncementInput }) =>
      announcementsRepo.saveAnnouncement(id, input, email),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['announcements'] }),
  })
}

export function useSetAnnouncementStatus() {
  const queryClient = useQueryClient()
  const email = useAuth()?.email ?? ''
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AnnouncementStatus }) =>
      announcementsRepo.setStatus(id, status, email),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['announcements'] }),
  })
}

export function useUploadAnnouncementImage() {
  return useMutation({ mutationFn: (file: File) => announcementsRepo.uploadImage(file) })
}
