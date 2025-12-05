/**
 * Chat Detail Screen
 * Individual conversation screen with messages
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useChatStore } from '../../../store/chatStore';
import { webSocketClient } from '../../../core/websocket/WebSocketClient';
import { apiClient } from '../../../core/api/ApiClient';
import { API_CONFIG } from '../../../config/constants';
import { useAuthStore } from '../../../store/authStore';
import type { Message } from '../../../types';

export const ChatDetailScreen: React.FC = () => {
  const route = useRoute();
  const { conversationId } = route.params as { conversationId: string };
  const { user } = useAuthStore();
  const { messages, currentConversation, setMessages, addMessage, setTypingUser } = useChatStore();
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const flatListRef = useRef<FlatList>(null);

  const conversationMessages = messages[conversationId] || [];

  useEffect(() => {
    loadMessages();
    joinConversation();

    // Set up WebSocket handlers
    const handleNewMessage = (data: any) => {
      if (data.conversation_id === conversationId) {
        addMessage(conversationId, data.message);
        scrollToBottom();
      }
    };

    const handleTyping = (data: any) => {
      if (data.conversation_id === conversationId) {
        setTypingUser(conversationId, data.user_id, true);
        setTimeout(() => {
          setTypingUser(conversationId, data.user_id, false);
        }, 3000);
      }
    };

    webSocketClient.on('newMessage', handleNewMessage);
    webSocketClient.on('typingStart', handleTyping);

    return () => {
      webSocketClient.off('newMessage', handleNewMessage);
      webSocketClient.off('typingStart', handleTyping);
      leaveConversation();
    };
  }, [conversationId]);

  const loadMessages = async () => {
    try {
      const response = await apiClient.get<{ results: Message[] }>(
        `${API_CONFIG.ENDPOINTS.CHAT.MESSAGES}?conversation_id=${conversationId}&page_size=50`
      );

      if (response.success && response.data) {
        setMessages(conversationId, response.data.results);
        setTimeout(() => scrollToBottom(), 100);
      }
    } catch (error) {
      console.error('[ChatDetailScreen] Load messages error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const joinConversation = () => {
    if (webSocketClient.isConnected) {
      webSocketClient.send({
        type: 'joinRoom',
        conversation_id: conversationId,
      });
    }
  };

  const leaveConversation = () => {
    if (webSocketClient.isConnected) {
      webSocketClient.send({
        type: 'leaveRoom',
        conversation_id: conversationId,
      });
    }
  };

  const handleSend = () => {
    if (!inputText.trim()) return;

    const tempId = `temp_${Date.now()}`;
    const tempMessage: Message = {
      id: tempId,
      conversation_id: conversationId,
      sender: user!,
      content: inputText,
      message_type: 'text',
      read_by: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Optimistic update
    addMessage(conversationId, tempMessage);
    setInputText('');
    scrollToBottom();

    // Send via WebSocket
    if (webSocketClient.isConnected) {
      webSocketClient.send({
        type: 'sendMessage',
        conversation_id: conversationId,
        content: inputText,
        temp_id: tempId,
      });
    } else {
      // Fallback to API
      apiClient
        .post(API_CONFIG.ENDPOINTS.CHAT.MESSAGES, {
          conversation_id: conversationId,
          content: inputText,
        })
        .catch((error) => {
          console.error('[ChatDetailScreen] Send message error:', error);
          // Remove temp message on error
          // This would need a removeMessage function in the store
        });
    }
  };

  const scrollToBottom = () => {
    if (flatListRef.current && conversationMessages.length > 0) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isOwn = item.sender.id === user?.id;

    return (
      <View
        style={[
          styles.messageContainer,
          isOwn ? styles.ownMessage : styles.otherMessage,
        ]}
      >
        {!isOwn && (
          <Text style={styles.senderName}>{item.sender.first_name}</Text>
        )}
        <View
          style={[
            styles.messageBubble,
            isOwn ? styles.ownBubble : styles.otherBubble,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isOwn ? styles.ownMessageText : styles.otherMessageText,
            ]}
          >
            {item.content}
          </Text>
        </View>
        <Text style={styles.messageTime}>{formatTime(item.created_at)}</Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={flatListRef}
        data={conversationMessages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={scrollToBottom}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No messages yet</Text>
            <Text style={styles.emptySubtext}>Start the conversation!</Text>
          </View>
        }
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type a message..."
          multiline
          maxLength={1000}
        />
        <TouchableOpacity
          style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={!inputText.trim()}
        >
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  messagesList: {
    padding: 16,
  },
  messageContainer: {
    marginBottom: 12,
    maxWidth: '80%',
  },
  ownMessage: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  otherMessage: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  senderName: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 4,
  },
  messageBubble: {
    padding: 12,
    borderRadius: 16,
    marginBottom: 4,
  },
  ownBubble: {
    backgroundColor: '#007AFF',
  },
  otherBubble: {
    backgroundColor: '#FFFFFF',
  },
  messageText: {
    fontSize: 16,
  },
  ownMessageText: {
    color: '#FFFFFF',
  },
  otherMessageText: {
    color: '#000000',
  },
  messageTime: {
    fontSize: 11,
    color: '#8E8E93',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 100,
    marginRight: 8,
    fontSize: 16,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#8E8E93',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8E8E93',
  },
});
