import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { pushRepo, usersRepo } from '../../data'
import type { AppLanguage, PushAudience } from '../../data/types'
import { useDoNotContactIds } from '../users/useCrm'

// Both read every user, so they're cached for 10 minutes. Same cache keys as the Users page.
const TEN_MINUTES = 10 * 60 * 1000

// Users the push would go to: those in the audience, in the language if one is picked (null: any),
// with a phone that has push on, except "Do not contact".
// The server sends to exactly this list, leaving out the same "Do not contact" users.
export function useEligibleUsers(audience: Exclude<PushAudience, 'user'>, language: AppLanguage | null) {
  const all = useQuery({
    queryKey: ['users', 'all'],
    queryFn: usersRepo.getAllUsers,
    staleTime: TEN_MINUTES,
    enabled: audience === 'all',
  })
  const segments = useQuery({
    queryKey: ['users', 'segments'],
    queryFn: usersRepo.getUserSegments,
    staleTime: TEN_MINUTES,
    enabled: audience !== 'all',
  })
  const doNotContact = useDoNotContactIds()

  const users = audience === 'all' ? all.data : segments.data?.[audience]
  const hidden = doNotContact.data
  return {
    data:
      users &&
      hidden &&
      users.filter(
        (user) => user.pushDevices > 0 && !hidden.includes(user.id) && (!language || user.language === language),
      ),
    isError: (audience === 'all' ? all.isError : segments.isError) || doNotContact.isError,
  }
}

export function useSendCampaign() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (push: {
      audience: Exclude<PushAudience, 'user'>
      userIds: string[]
      message: { title: string; body: string }
    }) => pushRepo.sendCampaign(push.audience, push.userIds, push.message),
    // The server drops tokens of uninstalled apps, which changes phone counts
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['push'] }),
  })
}

export function usePushCampaigns() {
  return useQuery({ queryKey: ['push', 'campaigns'], queryFn: pushRepo.getCampaigns })
}

export function usePushRecipients(pushId: string) {
  return useQuery({ queryKey: ['push', pushId, 'recipients'], queryFn: () => pushRepo.getRecipients(pushId) })
}

export function useActivationResults() {
  return useQuery({ queryKey: ['push', 'activation'], queryFn: pushRepo.getActivationResults })
}
