/**
 * Chat Store
 * Zustand store for chat state management
 */

import { create } from 'zustand';
import type { Conversation, Message } from '../types';

interface ChatState {
  // State
  conversations: Conversation[];
  currentConversation: Conversation | null;
  messages: Record<string, Message[]>; // conversation_id -> messages
  typingUsers: Record<string, Set<string>>; // conversation_id -> user_ids
  unreadCounts: Record<string, number>; // conversation_id -> count
  isLoading: boolean;
  error: string | null;

  // Actions
  setConversations: (conversations: Conversation[]) => void;
  addConversation: (conversation: Conversation) => void;
  updateConversation: (conversationId: string, updates: Partial<Conversation>) => void;
  setCurrentConversation: (conversation: Conversation | null) => void;
  setMessages: (conversationId: string, messages: Message[]) => void;
  addMessage: (conversationId: string, message: Message) => void;
  updateMessage: (conversationId: string, messageId: string, updates: Partial<Message>) => void;
  setTypingUser: (conversationId: string, userId: string, isTyping: boolean) => void;
  setUnreadCount: (conversationId: string, count: number) => void;
  incrementUnreadCount: (conversationId: string) => void;
  clearUnreadCount: (conversationId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  // Initial state
  conversations: [],
  currentConversation: null,
  messages: {},
  typingUsers: {},
  unreadCounts: {},
  isLoading: false,
  error: null,

  // Set conversations
  setConversations: (conversations) => {
    set({ conversations });
  },

  // Add conversation
  addConversation: (conversation) => {
    set((state) => ({
      conversations: [conversation, ...state.conversations],
    }));
  },

  // Update conversation
  updateConversation: (conversationId, updates) => {
    set((state) => ({
      conversations: state.conversations.map((conv) =>
        conv.id === conversationId ? { ...conv, ...updates } : conv
      ),
      currentConversation:
        state.currentConversation?.id === conversationId
          ? { ...state.currentConversation, ...updates }
          : state.currentConversation,
    }));
  },

  // Set current conversation
  setCurrentConversation: (conversation) => {
    set({ currentConversation: conversation });
    // Clear unread count when opening conversation
    if (conversation) {
      get().clearUnreadCount(conversation.id);
    }
  },

  // Set messages
  setMessages: (conversationId, messages) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: messages,
      },
    }));
  },

  // Add message
  addMessage: (conversationId, message) => {
    set((state) => {
      const existingMessages = state.messages[conversationId] || [];
      return {
        messages: {
          ...state.messages,
          [conversationId]: [...existingMessages, message],
        },
      };
    });
  },

  // Update message
  updateMessage: (conversationId, messageId, updates) => {
    set((state) => {
      const messages = state.messages[conversationId] || [];
      return {
        messages: {
          ...state.messages,
          [conversationId]: messages.map((msg) =>
            msg.id === messageId ? { ...msg, ...updates } : msg
          ),
        },
      };
    });
  },

  // Set typing user
  setTypingUser: (conversationId, userId, isTyping) => {
    set((state) => {
      const typingSet = state.typingUsers[conversationId] || new Set();
      if (isTyping) {
        typingSet.add(userId);
      } else {
        typingSet.delete(userId);
      }
      return {
        typingUsers: {
          ...state.typingUsers,
          [conversationId]: typingSet,
        },
      };
    });
  },

  // Set unread count
  setUnreadCount: (conversationId, count) => {
    set((state) => ({
      unreadCounts: {
        ...state.unreadCounts,
        [conversationId]: count,
      },
    }));
  },

  // Increment unread count
  incrementUnreadCount: (conversationId) => {
    set((state) => {
      const currentCount = state.unreadCounts[conversationId] || 0;
      return {
        unreadCounts: {
          ...state.unreadCounts,
          [conversationId]: currentCount + 1,
        },
      };
    });
  },

  // Clear unread count
  clearUnreadCount: (conversationId) => {
    set((state) => {
      const { [conversationId]: _, ...rest } = state.unreadCounts;
      return { unreadCounts: rest };
    });
  },

  // Set loading
  setLoading: (loading) => {
    set({ isLoading: loading });
  },

  // Set error
  setError: (error) => {
    set({ error });
  },
}));

