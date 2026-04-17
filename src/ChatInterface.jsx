"use client"

import { useState, useEffect, useRef } from "react"
import { useSearchParams } from "react-router-dom"
import { Send, Loader, AlertCircle, MessageCircle, User } from "lucide-react"
import { supabase } from "./supabaseClient"

export default function ChatInterface({ isCollapsed = false }) {
  const [searchParams] = useSearchParams()
  const doctorIdFromUrl = searchParams.get("doctorId")
  const planIdFromUrl = searchParams.get("planId")

  const [currentUser, setCurrentUser] = useState(null)
  const [contacts, setContacts] = useState([])
  const [activeContact, setActiveContact] = useState(null)
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [messageInput, setMessageInput] = useState("")
  const [error, setError] = useState("")
  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (doctorIdFromUrl && planIdFromUrl) {
      setMessageInput("Regarding my new treatment plan...")
    }
  }, [doctorIdFromUrl, planIdFromUrl])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Fetch current user and contacts
  useEffect(() => {
    const fetchUserAndContacts = async () => {
      try {
        setIsLoading(true)
        setError("")

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error("Not authenticated")

        setCurrentUser(user)

        // Fetch all messages involving this user
        const { data: messagesData, error: messagesError } = await supabase
          .from("messages")
          .select("*")
          .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
          .order("created_at", { ascending: true })

        if (messagesError) throw messagesError

        // Extract unique contacts
        const contactIds = new Set()
        messagesData?.forEach((msg) => {
          const otherId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id
          contactIds.add(otherId)
        })

        // Fetch contact profiles
        if (contactIds.size > 0) {
          const { data: profilesData } = await supabase
            .from("profiles")
            .select("id, full_name, role")
            .in("id", Array.from(contactIds))

          const contactsList = profilesData?.map((profile) => ({
            id: profile.id,
            name: profile.full_name,
            role: profile.role,
          })) || []

          setContacts(contactsList)

          // Auto-select contact from URL or first contact
          if (doctorIdFromUrl) {
            const urlContact = contactsList.find((c) => c.id === doctorIdFromUrl)
            if (urlContact) setActiveContact(urlContact)
          } else if (contactsList.length > 0) {
            setActiveContact(contactsList[0])
          }
        }
      } catch (err) {
        console.error("Error fetching data:", err)
        setError(err.message || "Failed to load messages")
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserAndContacts()
  }, [doctorIdFromUrl])

  // Fetch messages for active contact
  useEffect(() => {
    if (!currentUser || !activeContact) return

    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .or(
          `and(sender_id.eq.${currentUser.id},receiver_id.eq.${activeContact.id}),and(sender_id.eq.${activeContact.id},receiver_id.eq.${currentUser.id})`
        )
        .order("created_at", { ascending: true })

      if (!error) setMessages(data || [])
    }

    fetchMessages()
  }, [activeContact, currentUser])

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !currentUser || !activeContact) return

    setIsSending(true)
    setError("")

    try {
      const { data: newMessage, error: insertError } = await supabase
        .from("messages")
        .insert([
          {
            sender_id: currentUser.id,
            receiver_id: activeContact.id,
            plan_id: planIdFromUrl || null,
            content: messageInput,
            created_at: new Date().toISOString(),
          },
        ])
        .select()
        .single()

      if (insertError) throw insertError

      setMessages([...messages, newMessage])
      setMessageInput("")
    } catch (err) {
      console.error("Error sending message:", err)
      setError(err.message || "Failed to send message")
    } finally {
      setIsSending(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  if (isLoading) {
    return (
      <div className={`min-h-screen bg-[#e8f5e9] transition-all ${isCollapsed ? "pl-20" : "pl-64"}`}>
        <div className="flex h-screen items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader className="h-8 w-8 text-[#2d5a3d] animate-spin" />
            <span className="text-[#2d5a3d]">Loading messages...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen bg-[#e8f5e9] transition-all ${isCollapsed ? "pl-20" : "pl-64"}`}>
      <div className="w-full max-w-5xl mx-auto h-[calc(100vh-4rem)] p-4">
        <div className="bg-white rounded-2xl shadow-sm border border-[#d4e8d4] overflow-hidden flex h-full">
        {/* Left Column - Contacts List */}
        <div className="w-1/3 border-r border-[#e8f5e9] flex flex-col">
          <div className="p-4 border-b border-[#e8f5e9]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2d5a3d]">
                <MessageCircle className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-semibold text-[#2d5a3d]">Messages</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {contacts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <MessageCircle className="h-12 w-12 text-[#2d5a3d]/30 mb-4" />
                <p className="text-[#2d5a3d]/60 text-sm">No conversations yet</p>
              </div>
            ) : (
              contacts.map((contact) => (
                <div
                  key={contact.id}
                  onClick={() => setActiveContact(contact)}
                  className={`flex items-center gap-3 p-4 cursor-pointer transition-colors ${
                    activeContact?.id === contact.id
                      ? "bg-[#e8f5e9]"
                      : "hover:bg-[#e8f5e9]/50"
                  }`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2d5a3d]/10">
                    <User className="h-6 w-6 text-[#2d5a3d]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#2d5a3d] truncate">
                      {contact.name}
                    </p>
                    <p className="text-xs text-[#2d5a3d]/60 capitalize">{contact.role}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column - Active Chat */}
        <div className="w-2/3 flex flex-col">
          {activeContact ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-[#e8f5e9] flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2d5a3d]/10">
                  <User className="h-5 w-5 text-[#2d5a3d]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#2d5a3d]">{activeContact.name}</p>
                  <p className="text-xs text-[#2d5a3d]/60 capitalize">{activeContact.role}</p>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {error && (
                  <div className="rounded-2xl bg-red-100 p-4 text-red-800 flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    <span>{error}</span>
                  </div>
                )}

                {messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <MessageCircle className="mb-4 h-12 w-12 text-[#2d5a3d]/30" />
                    <p className="text-[#2d5a3d]/60 mb-2">No messages yet</p>
                    <p className="text-xs text-[#2d5a3d]/40">
                      Start a conversation with {activeContact.name}
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isSent = msg.sender_id === currentUser?.id

                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isSent ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-xs rounded-2xl px-4 py-3 ${
                            isSent
                              ? "bg-[#2d5a3d] text-white"
                              : "bg-[#e8f5e9] text-[#2d5a3d]"
                          }`}
                        >
                          <p className="text-sm break-words">{msg.content}</p>
                          <p
                            className={`text-xs mt-1 ${
                              isSent ? "text-[#e8f5e9]" : "text-[#2d5a3d]/60"
                            }`}
                          >
                            {new Date(msg.created_at).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                    )
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Section */}
              <div className="border-t border-[#e8f5e9] bg-white p-4">
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={`Message ${activeContact.name}...`}
                    className="flex-1 rounded-xl border-2 border-[#d4e8d4] bg-[#e8f5e9]/50 px-4 py-3 text-sm text-[#2d5a3d] outline-none transition-colors placeholder:text-[#2d5a3d]/40 focus:border-[#2d5a3d]"
                    disabled={isSending}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={isSending || !messageInput.trim()}
                    className={`inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold text-white transition-all ${
                      isSending || !messageInput.trim()
                        ? "bg-[#2d5a3d]/50 cursor-not-allowed"
                        : "bg-[#2d5a3d] hover:bg-[#1e3d2a]"
                    }`}
                  >
                    {isSending ? (
                      <Loader className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <MessageCircle className="h-16 w-16 text-[#2d5a3d]/30 mb-4" />
              <p className="text-[#2d5a3d]/60">Select a conversation to start messaging</p>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  )
}
