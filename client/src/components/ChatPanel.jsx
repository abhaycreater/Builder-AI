
import React, { useEffect, useRef } from 'react'
import {
  BotIcon,
  BotMessageSquareIcon,
  UserIcon,
  SparklesIcon
} from 'lucide-react'

import PromptInput from './PromptInput'

const ChatPanel = ({ messages = [], onSend, loading }) => {

  const bottomRef = useRef(null)

  // Auto scroll when messages or loading state changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end'
    })
  }, [messages, loading])

  return (
    <div className="flex flex-col h-full bg-white">

      {/* Chat Messages Section */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 hide-scrollbar">

        {/* Empty Chat Screen */}
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">

            <div className="w-14 h-14 rounded-2xl bg-violet-50 border border-violet-100 flex items-center justify-center mb-4">
              <SparklesIcon
                size={25}
                className="text-violet-600"
              />
            </div>

            <h3 className="text-sm font-semibold text-zinc-800">
              How can I help you?
            </h3>

            <p className="text-xs text-zinc-400 mt-2 max-w-[220px] leading-relaxed">
              Describe what you want to change in your website and AI will help you.
            </p>

          </div>
        )}

        {/* Chat Messages */}
        {messages.map((msg, i) => {

          const isUser = msg.role === 'user'

          return (
            <div
              key={msg._id || i}
              className="flex gap-3 items-start"
            >

              {/* User / AI Avatar */}
              <div
                className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center ${
                  isUser
                    ? 'bg-violet-100'
                    : 'bg-zinc-100'
                }`}
              >
                {isUser ? (
                  <UserIcon
                    size={14}
                    className="text-violet-700"
                  />
                ) : (
                  <BotMessageSquareIcon
                    size={15}
                    className="text-zinc-700"
                  />
                )}
              </div>

              {/* Message Content */}
              <div className="flex-1 min-w-0">

                <p className="text-[11px] font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">
                  {isUser ? 'You' : 'AI Assistant'}
                </p>

                <div
                  className={`text-[13px] leading-relaxed whitespace-pre-wrap break-words ${
                    isUser
                      ? 'text-zinc-800'
                      : 'text-zinc-700'
                  }`}
                >
                  {msg.content}
                </div>

              </div>

            </div>
          )
        })}

        {/* AI Loading Animation */}
        {loading && (
          <div className="flex gap-3 items-start">

            <div className="shrink-0 w-7 h-7 rounded-lg bg-violet-50 flex items-center justify-center">
              <BotIcon
                size={15}
                className="text-violet-600"
              />
            </div>

            <div className="flex-1">

              <p className="text-[11px] font-semibold text-zinc-500 mb-2 uppercase tracking-wider">
                AI Assistant
              </p>

              <div className="flex items-center gap-1.5 py-1">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce" />

                <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce [animation-delay:150ms]" />

                <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce [animation-delay:300ms]" />
              </div>

            </div>

          </div>
        )}

        {/* Auto Scroll Reference */}
        <div ref={bottomRef} />

      </div>

      {/* Prompt Input Section */}
      <div className="p-3 border-t border-zinc-200 bg-white">

        <PromptInput
          onSubmit={onSend}
          loading={loading}
          placeholder="Ask AI to modify your website..."
          autoFocus
        />

        <p className="text-[10px] text-zinc-400 text-center mt-2">
          AI can make mistakes. Review generated changes before applying.
        </p>

      </div>

    </div>
  )
}

export default ChatPanel
