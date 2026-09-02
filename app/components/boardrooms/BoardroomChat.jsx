'use client'
import { useContext, useEffect, useRef, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { DakiyStore } from '@/context/context'
import { createClient } from '@/app/components/utils/supabase/client'
import {
  getMessages,
  sendMessage,
  subscribeToMessages,
  unsubscribe,
  markBoardroomRead,
} from './supabaseTables'
import { ArrowBack } from '@mui/icons-material'

const supabase = createClient()

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

function BoardroomChat() {
  const { id: boardroomId } = useParams()
  const { project } = useContext(DakiyStore)

  const [messages, setMessages] = useState([])
  const [body, setBody] = useState('')
  const [currentUserId, setCurrentUserId] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    let channel

    const init = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setCurrentUserId(user?.id || null)

      const data = await getMessages(boardroomId)
      setMessages(data)
      setIsLoading(false)
      await markBoardroomRead(boardroomId)

      channel = subscribeToMessages(boardroomId, (newMessage) => {
        setMessages((prev) => [...prev, newMessage])
        markBoardroomRead(boardroomId)
      })
    }

    init()
    return () => unsubscribe(channel)
  }, [boardroomId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!body.trim() || isSending) return
    setIsSending(true)
    const text = body
    setBody('')
    const { error } = await sendMessage(boardroomId, project?.id, project?.name, text)
    if (error) setBody(text) // put it back so nothing's lost on failure
    setIsSending(false)
  }

  return (
    <main className="flex min-h-screen flex-col bg-canvas p-4">
      <Link href="/boardrooms" className="mb-3 flex w-fit items-center gap-1 font-Roboto text-sm text-steel hover:text-concrete">
        <ArrowBack fontSize="small" />
        Boardrooms
      </Link>

      <div className="flex flex-1 flex-col rounded-lg border border-line bg-panel">
        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="flex h-full items-center justify-center">
              <span className="loading loading-dots loading-lg"></span>
            </div>
          ) : messages.length === 0 ? (
            <p className="text-center font-Roboto text-sm text-steel">
              No messages yet - say something.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {messages.map((m) => {
                const isMine = m.sender_id === currentUserId
                return (
                  <div key={m.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[75%] rounded-lg px-3 py-2 font-Roboto text-sm ${
                        isMine ? 'bg-safety text-white' : 'bg-canvas text-concrete'
                      }`}
                    >
                      {!isMine && <p className="mb-0.5 text-xs font-semibold text-chalk">{m.sender_name}</p>}
                      <p className="whitespace-pre-wrap break-words">{m.body}</p>
                    </div>
                    <span className="mt-0.5 font-Roboto text-xs text-steel">{formatTime(m.created_at)}</span>
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="flex gap-2 border-t border-line p-3">
          <input
            className="input input-bordered flex-1"
            placeholder="Message this boardroom..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={isSending || !body.trim()}>
            Send
          </button>
        </form>
      </div>
    </main>
  )
}
export default BoardroomChat
