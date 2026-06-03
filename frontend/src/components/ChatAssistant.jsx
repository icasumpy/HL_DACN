import React, { useState, useRef, useEffect, useContext } from 'react'
import axios from 'axios'
import { AppContext } from '../context/AppContext'

// ====== TYPING INDICATOR (3 chấm nhấp nháy) ======
const TypingIndicator = () => (
  <div className="flex items-end gap-2 mb-3">
    <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0 shadow-md">
      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z" />
        <path d="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zm0 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm0 14.2a7.2 7.2 0 0 1-6-3.22c.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08a7.2 7.2 0 0 1-6 3.22z" />
      </svg>
    </div>
    <div className="bg-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
      <div className="flex gap-1 items-center h-4">
        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '160ms' }} />
        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '320ms' }} />
      </div>
    </div>
  </div>
)

// ====== FORMAT MESSAGE (hỗ trợ **bold**, xuống dòng) ======
const FormattedMessage = ({ text }) => {
  const formatText = (str) => {
    const lines = str.split('\n')
    return lines.map((line, i) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g)
      return (
        <span key={i}>
          {parts.map((part, j) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={j}>{part.slice(2, -2)}</strong>
            }
            return <span key={j}>{part}</span>
          })}
          {i < lines.length - 1 && <br />}
        </span>
      )
    })
  }
  return <>{formatText(text)}</>
}

// ====== WELCOME SUGGESTIONS (Đã xóa khoảng trắng thừa đầu chuỗi) ======
const suggestions = [
  'Có những bác sĩ nào trong hệ thống?',
  'Kiểm tra lịch của bác sĩ',
]

const ChatAssistant = () => {
  const { backendUrl } = useContext(AppContext)

  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'model',
      text: '👋 Konnichiwa! Mình là **Trợ lý Ảo** của mhau và kly.\n\nBạn cần mình giúp gì nè?',
    },
  ])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(true)
  const [isAnimating, setIsAnimating] = useState(false)

  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const chatBoxRef = useRef(null)

  // Auto scroll xuống cuối khi có tin nhắn mới
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  // Focus input khi mở chat
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300)
    }
  }, [isOpen])

  const toggleChat = () => {
    setIsAnimating(true)
    setIsOpen((prev) => !prev)
    setTimeout(() => setIsAnimating(false), 300)
  }

  const buildHistory = () => {
    return messages.slice(1).map((m) => ({
      role: m.role === 'model' ? 'model' : 'user',
      text: m.text,
    }))
  }

  const sendMessage = async (text) => {
    const trimmed = (text || inputValue).trim()
    if (!trimmed || isLoading) return

    setInputValue('')
    setShowSuggestions(false)

    // Thêm tin nhắn người dùng
    const userMessage = { role: 'user', text: trimmed }
    setMessages((prev) => [...prev, userMessage])
    setIsLoading(true)

    try {
      const history = buildHistory()
      const apiUrl = (backendUrl || 'http://localhost:4000') + '/api/assistant/chat'
      console.log('[ChatAssistant] Sending to:', apiUrl)

      const { data } = await axios.post(apiUrl, { message: trimmed, history })

      if (data.success) {
        setMessages((prev) => [
          ...prev,
          { role: 'model', text: data.reply },
        ])
      } else {
        // ĐÃ SỬA: Lỗi logic trả về từ API Backend nhưng success = false
        setMessages((prev) => [
          ...prev, 
          { role: 'model', text: '🤖 Mình đang bị lỗi xử lý một xíu rồi, bạn chờ chút nha!' }
        ])
      }
    } catch (error) {
      console.error('[ChatAssistant] Error:', error)
      const serverError = error.response?.data
      
      // ĐÃ SỬA: Ép toàn bộ câu thông báo lỗi kỹ thuật sang tiếng Việt đáng yêu
      let errMsg = '🤖 Mình đang bị lỗi kết nối một xíu rồi, chờ xíu nha!'
      
      if (error.response) {
        // Kiểm tra lỗi quá tải (429) hoặc lỗi quá tải từ phía Google (503)
        if (
          error.response.status === 429 || 
          error.response.status === 503 || 
          serverError?.errorDetail === 'RATE_LIMIT_EXCEEDED' ||
          JSON.stringify(serverError)?.includes('503') ||
          JSON.stringify(serverError)?.includes('demand')
        ) {
          errMsg = '⏳ Mình đang bị quá tải mất rồi, bạn đợi xíu nha!'
        } else {
          errMsg = '🤖 Đầu não AI của mình đang có chút trục trặc, đợi mình một xíu nhé!'
        }
      } else if (error.request) {
        errMsg = '🔌 Ôi, mình không liên lạc được với máy chủ Backend rồi, chờ xíu nha!'
      }
      
      setMessages((prev) => [...prev, { role: 'model', text: errMsg }])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const handleSuggestion = (text) => {
    sendMessage(text)
  }

  const clearChat = () => {
    setMessages([
      {
        role: 'model',
        text: '👋 Xin chào! Tôi là **Trợ lý Y tế Ảo** của HealthLine.\n\nTôi có thể giúp bạn:\n• 🩺 Gợi ý chuyên khoa phù hợp với triệu chứng\n• 📋 Xem thông tin và lịch bác sĩ\n• 📅 Hướng dẫn đặt lịch khám\n\nBạn cần tư vấn gì hôm nay?',
      },
    ])
    setShowSuggestions(true)
  }

  return (
    <>
      {/* ===== CHAT WINDOW ===== */}
      <div
        className={`fixed bottom-24 right-6 z-50 transition-all duration-300 ease-out ${
          isOpen
            ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 scale-95 translate-y-4 pointer-events-none'
        }`}
        style={{ transformOrigin: 'bottom right' }}
      >
        <div
          ref={chatBoxRef}
          className="w-80 sm:w-96 h-[520px] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-100"
          style={{ boxShadow: '0 25px 60px rgba(95, 111, 255, 0.25), 0 10px 30px rgba(0,0,0,0.1)' }}
        >
          {/* ===== HEADER ===== */}
          <div
            className="flex items-center justify-between px-4 py-3 flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, #5f6FFF 0%, #7b89ff 50%, #9f6eff 100%)',
            }}
          >
            <div className="flex items-center gap-3">
              {/* Avatar AI */}
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-white bg-opacity-20 flex items-center justify-center border-2 border-white border-opacity-40">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z" />
                  </svg>
                </div>
                {/* Online dot */}
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-white" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm leading-tight">Trợ lý Y tế Ảo</p>
                <p className="text-blue-100 text-xs">DACN của mhau & kly • Trực tuyến</p>
              </div>
            </div>

            {/* Header actions */}
            <div className="flex items-center gap-1">
              {/* Clear chat */}
              <button
                onClick={clearChat}
                className="w-7 h-7 rounded-full bg-white bg-opacity-10 hover:bg-opacity-20 flex items-center justify-center transition-all"
                title="Xóa lịch sử chat"
              >
                <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
              {/* Close */}
              <button
                onClick={toggleChat}
                className="w-7 h-7 rounded-full bg-white bg-opacity-10 hover:bg-opacity-20 flex items-center justify-center transition-all"
                title="Đóng chat"
              >
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* ===== MESSAGES BODY ===== */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1 bg-gray-50"
            style={{ scrollbarWidth: 'none' }}>

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex items-end gap-2 mb-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {msg.role === 'model' && (
                  <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0 shadow-md mb-0.5">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z" />
                    </svg>
                  </div>
                )}

                {/* Bubble */}
                <div
                  className={`max-w-[78%] px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-primary text-white rounded-2xl rounded-br-sm'
                      : 'bg-white text-gray-800 rounded-2xl rounded-bl-sm border border-gray-100'
                  }`}
                >
                  <FormattedMessage text={msg.text} />
                </div>
              </div>
            ))}

            {isLoading && <TypingIndicator />}

            {/* Scroll anchor */}
            <div ref={messagesEndRef} />
          </div>

          {/* ===== SUGGESTIONS ===== */}
          {showSuggestions && !isLoading && messages.length <= 1 && (
            <div className="px-3 py-2 bg-gray-50 border-t border-gray-100">
              <p className="text-xs text-gray-400 mb-1.5 px-1">Câu hỏi gợi ý:</p>
              <div className="flex flex-col gap-1">
                {suggestions.slice(0, 2).map((s, i) => (
                  <button
                    key={i}
                    onClick={() => handleSuggestion(s)}
                    className="text-left text-xs px-3 py-1.5 rounded-xl bg-blue-50 text-primary hover:bg-primary hover:text-white transition-all duration-200 border border-blue-100 hover:border-primary truncate"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ===== FOOTER / INPUT ===== */}
          <div className="px-3 py-3 bg-white border-t border-gray-100 flex-shrink-0">
            <div className="flex items-end gap-2 bg-gray-50 rounded-xl border border-gray-200 px-3 py-2 focus-within:border-primary focus-within:bg-white transition-all duration-200">
              <textarea
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Nhập triệu chứng hoặc câu hỏi..."
                rows={1}
                disabled={isLoading}
                className="flex-1 bg-transparent text-sm text-gray-800 resize-none outline-none placeholder-gray-400 max-h-20 min-h-[20px] disabled:opacity-50"
                style={{ scrollbarWidth: 'none' }}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!inputValue.trim() || isLoading}
                id="chat-send-btn"
                className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200 disabled:opacity-30"
                style={{
                  background: inputValue.trim() && !isLoading
                    ? 'linear-gradient(135deg, #5f6FFF, #9f6eff)'
                    : '#e5e7eb',
                }}
              >
                <svg
                  className="w-4 h-4"
                  style={{ color: inputValue.trim() && !isLoading ? 'white' : '#9ca3af' }}
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              </button>
            </div>
            <p className="text-center text-gray-300 text-[10px] mt-1.5">
              Powered by Gemini AI • Chỉ mang tính tư vấn
            </p>
          </div>
        </div>
      </div>

      {/* ===== FLOATING BUTTON ===== */}
      <button
        id="chat-toggle-btn"
        onClick={toggleChat}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-lg hover:shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95"
        style={{
          background: isOpen
            ? 'linear-gradient(135deg, #ff6b6b, #ee5a24)'
            : 'linear-gradient(135deg, #5f6FFF 0%, #9f6eff 100%)',
          boxShadow: isOpen
            ? '0 8px 25px rgba(255, 107, 107, 0.5)'
            : '0 8px 25px rgba(95, 111, 255, 0.5)',
        }}
        aria-label={isOpen ? 'Đóng chat' : 'Mở chat với trợ lý AI'}
      >
        {/* Pulse ring khi đóng */}
        {!isOpen && (
          <span
            className="absolute inset-0 rounded-full animate-ping opacity-30"
            style={{ background: 'linear-gradient(135deg, #5f6FFF, #9f6eff)' }}
          />
        )}

        {/* Icon */}
        <div className="transition-all duration-300">
          {isOpen ? (
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />
            </svg>
          )}
        </div>

        {/* Unread badge (chỉ hiển thị khi chat đóng và có lịch sử) */}
        {!isOpen && messages.length > 1 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
            <span className="text-white text-[9px] font-bold">
              {Math.min(messages.filter(m => m.role === 'model').length - 1, 9)}
            </span>
          </span>
        )}
      </button>
    </>
  )
}

export default ChatAssistant