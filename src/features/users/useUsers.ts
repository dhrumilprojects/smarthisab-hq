import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { usersRepo } from '../../data'
import type { ActivityFilter, UserSegment, UserSegments } from '../../data/types'
import { downloadReport } from './reportExcel'
import { istToday, summarize, whatsappMessage } from './reportSummary'
import { ACTIVE_DAY_SEGMENTS } from './segments'
import { downloadSignupsCsv } from './signupsCsv'
import { useDoNotContactIds } from './useCrm'

export function useUsers(cursor?: string) {
  return useQuery({
    queryKey: ['users', cursor],
    queryFn: () => usersRepo.getUsers(cursor),
    // Keep showing the current page while the next one loads
    placeholderData: keepPreviousData,
  })
}

export function useListedUserCount() {
  return useQuery({ queryKey: ['users', 'listedCount'], queryFn: usersRepo.countListedUsers })
}

// Reads every user, so it's computed at most every 10 minutes. Users marked "Do not contact" are left out,
// (except from the active-day chips, which match the Dashboard) and that list is read fresh, so marking
// someone takes them out right away.
export function useUserSegments() {
  const segments = useQuery({
    queryKey: ['users', 'segments'],
    queryFn: usersRepo.getUserSegments,
    staleTime: 10 * 60 * 1000,
  })
  const doNotContact = useDoNotContactIds()
  const hidden = doNotContact.data

  return {
    data:
      segments.data && hidden
        ? (Object.fromEntries(
            Object.entries(segments.data).map(([id, users]) => [
              id,
              ACTIVE_DAY_SEGMENTS.includes(id as UserSegment) ? users : users.filter((user) => !hidden.includes(user.id)),
            ]),
          ) as UserSegments)
        : undefined,
    isError: segments.isError || doNotContact.isError,
    dataUpdatedAt: segments.dataUpdatedAt,
  }
}

export function useDeleteUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: usersRepo.deleteUser,
    // Dashboard counts and trial lists include the deleted user too
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useSendPush(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (message: { title: string; body: string }) => usersRepo.sendPush(id, message),
    onSuccess: () => {
      // The server drops tokens of uninstalled apps, which changes the phone count
      queryClient.invalidateQueries({ queryKey: ['user', id, 'detail'] })
      // The push is now in the history on the Push page
      queryClient.invalidateQueries({ queryKey: ['push'] })
    },
  })
}

export function useBroadcastPush() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: usersRepo.broadcastPush,
    // The server drops tokens of uninstalled apps, which changes phone counts
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['user'] }),
  })
}

export function useUserDetail(id: string) {
  return useQuery({ queryKey: ['user', id, 'detail'], queryFn: () => usersRepo.getUserDetail(id) })
}

export function useUserProjectCount(id: string) {
  return useQuery({ queryKey: ['user', id, 'projectCount'], queryFn: () => usersRepo.countUserProjects(id) })
}

// Reads fresh each time, so the file always has the latest records
export function useDownloadReport() {
  return useMutation({
    mutationFn: async (user: { id: string; name: string }) =>
      downloadReport(user.name, await usersRepo.getUserReport(user.id)),
  })
}

// Reads every user fresh, so the file is up to date
export function useDownloadSignups() {
  return useMutation({
    mutationFn: async () => downloadSignupsCsv(await usersRepo.getAllUsers()),
  })
}

// Fetches fresh too, so the message matches a file downloaded at the same time
export function useCopyReportMessage() {
  return useMutation({
    mutationFn: async (id: string) => {
      const rows = await usersRepo.getUserReport(id)
      const today = istToday()
      await navigator.clipboard.writeText(whatsappMessage(summarize(rows, today), today))
    },
  })
}

export function useUserActivitySummary(id: string) {
  return useQuery({ queryKey: ['user', id, 'summary'], queryFn: () => usersRepo.getUserActivitySummary(id) })
}

export function useUserActivity(id: string, filter: ActivityFilter) {
  return useInfiniteQuery({
    queryKey: ['user', id, 'activity', filter],
    queryFn: ({ pageParam }) => usersRepo.getUserActivity(id, filter, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  })
}
