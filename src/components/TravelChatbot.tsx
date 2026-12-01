import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Compass, MessageCircle, Minus, Send, Sparkles, X } from 'lucide-react'
import { askScout, type ScoutMessage } from '../services/geminiService'

type ChatMessage = ScoutMessage & { id: string }

const initialGreeting = `Hey there! 👋 I'm Scout, your travel buddy at ROAMVENTURE! 🌿

Looking for a peaceful getaway, a beautiful hidden spot, or some delicious local food?

Tell me what's on your mind. Let's plan something memorable! ✨`

const suggestions = [
  { label: 'Find weekend getaways', prompt: 'I want to go somewhere this weekend.' },
  { label: 'Explore hidden gems', prompt: 'Show me some hidden gems around Karnataka.' },
  { label: 'Discover local food', prompt: 'What local food should I try in Karnataka?' },
  { label: 'Plan a budget trip', prompt: 'Help me plan a budget trip under ₹3000.' },
]

function makeMessage(role: ScoutMessage['role'], text: string): ChatMessage {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, role, text }
}

export default function TravelChatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'scout-welcome', role: 'assistant', text: initialGreeting },
  ])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fallbackNoticeShown = useRef(false)

  useEffect(() => {
    if (isOpen && !isMinimized) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [isOpen, isMinimized, isTyping, messages])

  const sendMessage = async (value: string) => {
    const text = value.trim()
    if (!text || isTyping) return

    const userMessage = makeMessage('user', text)
    const conversation = [...messages.filter((message) => message.id !== 'scout-welcome'), userMessage]
    setMessages((current) => [...current, userMessage])
    setInput('')
    setIsTyping(true)

    try {
      const result = await askScout(conversation)
      const fallbackNote = !fallbackNoticeShown.current && result.fallbackReason
        ? result.fallbackReason === 'not-configured'
          ? 'I’m using local travel ideas right now, but I’m happy to help. 🌿'
          : 'Gemini’s taking a little break, so I’m using local travel ideas instead. 🌿'
        : ''
      if (fallbackNote) fallbackNoticeShown.current = true

      setMessages((current) => [
        ...current,
        makeMessage('assistant', fallbackNote ? `${fallbackNote}\n\n${result.text}` : result.text),
      ])
    } catch {
      setMessages((current) => [
        ...current,
        makeMessage('assistant', 'A little travel-planning hiccup! Try me again, or ask about a place, waterfall or local dish. 🌿'),
      ])
    } finally {
      setIsTyping(false)
    }
  }

  const submitMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void sendMessage(input)
  }

  const handleInputKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      void sendMessage(input)
    }
  }

  const toggleChat = () => {
    if (!isOpen) {
      setIsOpen(true)
      setIsMinimized(false)
    } else if (isMinimized) {
      setIsMinimized(false)
    } else {
      setIsOpen(false)
    }
  }

  return (
    <div className="scout-widget">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            className={`scout-panel ${isMinimized ? 'scout-panel-minimized' : ''}`}
            role="dialog"
            aria-label="Chat with Scout"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <header className="scout-header">
              <span className="scout-avatar"><Compass size={21} /></span>
              <div className="scout-heading">
                <strong>SCOUT</strong>
                <span>Your ROAMVENTURE travel companion</span>
              </div>
              <div className="scout-window-actions">
                <button type="button" onClick={() => setIsMinimized(!isMinimized)} aria-label={isMinimized ? 'Expand Scout chat' : 'Minimize Scout chat'}>
                  <Minus size={17} />
                </button>
                <button type="button" onClick={() => { setIsOpen(false); setIsMinimized(false) }} aria-label="Close Scout chat">
                  <X size={18} />
                </button>
              </div>
            </header>

            {isMinimized ? (
              <button className="scout-minimized-prompt" type="button" onClick={() => setIsMinimized(false)}>
                We can pick up your trip plans whenever you’re ready. <Sparkles size={15} />
              </button>
            ) : (
              <>
                <div className="scout-message-list" role="log" aria-label="Conversation with Scout" aria-live="polite">
                  {messages.map((message) => (
                    <div className={`scout-message-row scout-message-${message.role}`} key={message.id}>
                      {message.role === 'assistant' && <span className="scout-message-avatar"><Compass size={14} /></span>}
                      <p className="scout-message-bubble">{message.text}</p>
                    </div>
                  ))}
                  {isTyping && (
                    <div className="scout-message-row scout-message-assistant" role="status" aria-label="Scout is typing">
                      <span className="scout-message-avatar"><Compass size={14} /></span>
                      <div className="scout-typing"><i /><i /><i /><span>Scout is thinking</span></div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div className="scout-suggestions" aria-label="Quick suggestions">
                  {suggestions.map((suggestion) => (
                    <button key={suggestion.label} type="button" onClick={() => void sendMessage(suggestion.prompt)} disabled={isTyping}>
                      {suggestion.label}
                    </button>
                  ))}
                </div>

                <form className="scout-composer" onSubmit={submitMessage}>
                  <textarea
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={handleInputKeyDown}
                    placeholder="Ask Scout anything about your next trip..."
                    aria-label="Message Scout"
                    rows={1}
                    maxLength={1200}
                    disabled={isTyping}
                  />
                  <button type="submit" className="scout-send" aria-label="Send message" disabled={!input.trim() || isTyping}>
                    <Send size={17} />
                  </button>
                </form>
                <p className="scout-footnote">Travel tips are inspiration; check local details before you go.</p>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        className="scout-launcher"
        type="button"
        aria-label={isOpen ? (isMinimized ? 'Expand Scout chat' : 'Close Scout chat') : 'Chat with Scout'}
        aria-expanded={isOpen && !isMinimized}
        onClick={toggleChat}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
      >
        {isOpen && !isMinimized ? <X size={19} /> : <MessageCircle size={20} />}
        <span>{isOpen && !isMinimized ? 'Close Scout' : 'Chat with Scout'}</span>
      </motion.button>
    </div>
  )
}
