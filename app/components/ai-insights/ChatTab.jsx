'use client'
import { useEffect, useRef, useState } from 'react'
import { getChatHistory, sendChatMessage } from '../ai/actions'
import { useToast } from '../utils/Toast'

function ChatTab({ projectId }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()
  const bottomRef = useRef(null)

  useEffect(() => {
    const load = async () => {
      setMessages(await getChatHistory(projectId))
      setLoading(false)
    }
    load()
  }, [projectId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e) => {
    e.preventDefault()
    const question = input.trim()
    if (!question || sending) return

    setInput('')
    setSending(true)
    // Optimistic: show the question immediately, the answer replaces
    // the "thinking" placeholder once it comes back.
    setMessages((prev) => [...prev, { role: 'user', content: question, id: `pending-${Date.now()}` }])

    let result
    try {
      result = await sendChatMessage(projectId, question)
    } catch (err) {
      // Same reasoning as ForecastTab's handleGenerate - a rejected
      // Server Action call (network drop, gateway timeout) used to
      // throw uncaught here instead of resolving to {data, error}.
      setSending(false)
      setInput(question)
      showToast('Something went wrong sending that message. Please try again.', 'error')
      setMessages((prev) => prev.filter((m) => !m.id?.startsWith('pending-')))
      return
    }
    setSending(false)
    const { data, error } = result

    if (error) {
      setInput(question)
      showToast(error.message, 'error')
      setMessages((prev) => prev.filter((m) => !m.id?.startsWith('pending-')))
      return
    }

    setMessages((prev) => [
      ...prev.filter((m) => !m.id?.startsWith('pending-')),
      { role: 'user', content: question },
      { role: 'assistant', content: data },
    ])
  }

  if (loading) {
    return <p className="font-Roboto text-sm text-steel">Loading chat…</p>
  }

  return (
    <div className="flex h-[60vh] flex-col">
      <div className="flex-1 overflow-y-auto rounded-lg border border-line bg-canvas p-4">
        {messages.length === 0 && (
          <p className="font-Roboto text-sm text-steel">
            Ask about the schedule, logs, milestones, budget, or anything else about this
            project.
          </p>
        )}
        <div className="flex flex-col gap-3">
          {messages.map((m, i) => (
            <div
              key={m.id || i}
              className={`max-w-[85%] rounded-lg px-3 py-2 font-Roboto text-sm ${
                m.role === 'user'
                  ? 'ml-auto bg-safety/10 text-concrete'
                  : 'bg-panel text-concrete'
              }`}
            >
              {m.content}
            </div>
          ))}
          {sending && (
            <div className="max-w-[85%] rounded-lg bg-panel px-3 py-2 font-Roboto text-sm text-steel">
              Thinking…
            </div>
          )}
        </div>
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="mt-3 flex gap-2">
        <input
          className="input input-bordered w-full"
          placeholder="Ask a question about this project…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="shrink-0 rounded-lg bg-safety px-5 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </div>
  )
}

export default ChatTab
