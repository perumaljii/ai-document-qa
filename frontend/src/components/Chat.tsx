import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { askQuestion } from '../api'

interface ChatMessage {
  id: number
  role: 'user' | 'assistant'
  content: string
  isError?: boolean
}

interface ChatProps {
  documentId: number | null
  documentName: string | null
}

let nextId = 1

function Chat({ documentId, documentName }: ChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const disabled = documentId === null

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const question = input.trim()
    if (!question || disabled || isLoading) return

    setMessages((prev) => [...prev, { id: nextId++, role: 'user', content: question }])
    setInput('')
    setIsLoading(true)

    try {
      const result = await askQuestion(documentId, question)
      setMessages((prev) => [
        ...prev,
        { id: nextId++, role: 'assistant', content: result.answer },
      ])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId++,
          role: 'assistant',
          content: err instanceof Error ? err.message : 'Something went wrong',
          isError: true,
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="chat-panel">
      <h2>{documentName ? `Ask about “${documentName}”` : 'Chat'}</h2>

      <div className="chat-messages">
        {messages.length === 0 && (
          <p className="chat-placeholder">
            {disabled
              ? 'Upload a PDF to start asking questions.'
              : 'Ask a question about the document to get started.'}
          </p>
        )}

        {messages.map((message) => (
          <div key={message.id} className={`chat-bubble chat-bubble--${message.role}`}>
            <span className={message.isError ? 'chat-bubble__error' : undefined}>
              {message.content}
            </span>
          </div>
        ))}

        {isLoading && (
          <div className="chat-bubble chat-bubble--assistant chat-bubble--loading">
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <form className="chat-input-row" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={disabled ? 'Upload a document first…' : 'Ask a question…'}
          disabled={disabled || isLoading}
        />
        <button type="submit" disabled={disabled || isLoading || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  )
}

export default Chat
