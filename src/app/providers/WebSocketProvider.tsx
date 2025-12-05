/**
 * WebSocket Provider
 * Provides WebSocket connection management
 */

import React, { useEffect } from 'react';
import { webSocketClient } from '../../core/websocket/WebSocketClient';
import { useAuthStore } from '../../store/authStore';
import { useTenantStore } from '../../store/tenantStore';
import { useChatStore } from '../../store/chatStore';

interface WebSocketProviderProps {
  children: React.ReactNode;
}

export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  const { currentTenant } = useTenantStore();
  const { addMessage, updateConversation, setTypingUser, incrementUnreadCount } = useChatStore();

  useEffect(() => {
    if (isAuthenticated && currentTenant) {
      // Set up message handlers
      webSocketClient.on('newMessage', (data: any) => {
        const { conversation_id, message } = data;
        addMessage(conversation_id, message);
        
        // Update conversation last message
        updateConversation(conversation_id, {
          last_message: message,
          updated_at: message.created_at,
        });

        // Increment unread count if not current conversation
        // (This would need current conversation ID from navigation state)
        incrementUnreadCount(conversation_id);
      });

      webSocketClient.on('typingStart', (data: any) => {
        const { conversation_id, user_id } = data;
        setTypingUser(conversation_id, user_id, true);
      });

      webSocketClient.on('typingStop', (data: any) => {
        const { conversation_id, user_id } = data;
        setTypingUser(conversation_id, user_id, false);
      });

      webSocketClient.on('messageRead', (data: any) => {
        const { conversation_id, message_id } = data;
        // Update message read status
        // Implementation depends on message structure
      });

      // Connect WebSocket
      webSocketClient.connect().catch((error) => {
        console.error('[WebSocketProvider] Connection failed:', error);
      });
    } else {
      // Disconnect if not authenticated
      webSocketClient.close();
    }

    return () => {
      // Cleanup handlers
      webSocketClient.off('newMessage', addMessage);
      webSocketClient.off('typingStart', setTypingUser);
      webSocketClient.off('typingStop', setTypingUser);
    };
  }, [isAuthenticated, currentTenant, addMessage, updateConversation, setTypingUser, incrementUnreadCount]);

  return <>{children}</>;
};

