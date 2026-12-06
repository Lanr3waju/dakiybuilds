'use client'
import { createClient } from '@/app/components/utils/supabase/client'

const supabase = createClient()

// ---------- Boardrooms ----------

export const getBoardrooms = async (projectId) => {
  const { data, error } = await supabase
    .from('boardrooms')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: true })

  if (error) {
    console.error('Error fetching boardrooms:', error.message)
    return []
  }
  return data
}

// memberTeamMemberIds should NOT include the creator - they're added
// automatically below, since the person creating a boardroom should
// always be able to see the chat they just made.
export const createBoardroom = async (projectId, name, memberTeamMemberIds, creatorTeamMemberId) => {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not signed in' }

  const { data: boardroom, error } = await supabase
    .from('boardrooms')
    .insert({ project_id: projectId, name, created_by: user.id })
    .select()
    .single()

  if (error) return { error: error.message }

  const memberIds = [...new Set([...memberTeamMemberIds, creatorTeamMemberId].filter(Boolean))]
  const { error: membersError } = await supabase.from('boardroom_members').insert(
    memberIds.map((teamMemberId) => ({ boardroom_id: boardroom.id, team_member_id: teamMemberId }))
  )

  if (membersError) return { error: membersError.message }
  return { data: boardroom }
}

export const deleteBoardroom = async (boardroomId) => {
  const { error } = await supabase.from('boardrooms').delete().eq('id', boardroomId)
  if (error) return { error: error.message }
  return { success: true }
}

// ---------- Messages ----------

export const getMessages = async (boardroomId) => {
  const { data, error } = await supabase
    .from('boardroom_messages')
    .select('*')
    .eq('boardroom_id', boardroomId)
    .order('created_at', { ascending: true })

  if (error) {
    console.error('Error fetching messages:', error.message)
    return []
  }
  return data
}

// Sends the message, then fires the notification edge function -
// best-effort, matching the pattern used for task-assignment emails:
// a failed notification never undoes or blocks a message that already
// saved successfully.
export const sendMessage = async (boardroomId, projectId, projectName, body) => {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not signed in' }

  let senderName = user.email
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single()
  if (profile?.full_name) senderName = profile.full_name

  const { data, error } = await supabase
    .from('boardroom_messages')
    .insert({ boardroom_id: boardroomId, sender_id: user.id, sender_name: senderName, body })
    .select()
    .single()

  if (error) return { error: error.message }

  const { error: notifyError } = await supabase.functions.invoke('notify-boardroom-message', {
    body: { boardroomId, senderName, messageBody: body, projectId, projectName },
  })
  if (notifyError) {
    console.error('notify-boardroom-message failed:', notifyError.message)
  }

  return { data }
}

// Realtime subscription - returns the channel so the caller can
// unsubscribe on unmount.
export const subscribeToMessages = (boardroomId, onInsert) => {
  const channel = supabase
    .channel(`boardroom-${boardroomId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'boardroom_messages', filter: `boardroom_id=eq.${boardroomId}` },
      (payload) => onInsert(payload.new)
    )
    .subscribe()

  return channel
}

export const unsubscribe = (channel) => {
  if (channel) supabase.removeChannel(channel)
}

// ---------- Read state / unread badge ----------

export const markBoardroomRead = async (boardroomId) => {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  const { error } = await supabase
    .from('boardroom_reads')
    .upsert({ boardroom_id: boardroomId, user_id: user.id, last_read_at: new Date().toISOString() })
  if (error) console.error('markBoardroomRead failed:', error.message)
}

// Returns the total unread message count across every boardroom the
// current user belongs to on this project - what the sidebar badge
// shows. A boardroom with no read-marker row at all counts every
// message in it as unread (never opened).
export const getUnreadCount = async (projectId) => {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return 0

  const boardrooms = await getBoardrooms(projectId)
  if (boardrooms.length === 0) return 0

  const { data: reads } = await supabase
    .from('boardroom_reads')
    .select('boardroom_id, last_read_at')
    .eq('user_id', user.id)

  const lastReadByBoardroom = Object.fromEntries(
    (reads || []).map((r) => [r.boardroom_id, r.last_read_at])
  )

  const counts = await Promise.all(
    boardrooms.map(async (b) => {
      let query = supabase
        .from('boardroom_messages')
        .select('id', { count: 'exact', head: true })
        .eq('boardroom_id', b.id)
        .neq('sender_id', user.id) // never count your own messages as unread

      const lastRead = lastReadByBoardroom[b.id]
      if (lastRead) query = query.gt('created_at', lastRead)

      const { count } = await query
      return count || 0
    })
  )

  return counts.reduce((sum, c) => sum + c, 0)
}
