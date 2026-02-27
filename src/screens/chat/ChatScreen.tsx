import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { GiftedChat, IMessage } from "react-native-gifted-chat";
import { useAuth } from "../../context/AuthContext";
import { messageService } from "../../services/messageService";
import { chatService } from "../../services/chatService";

interface ChatScreenProps {
  route: any;
  navigation: any;
}

export default function ChatScreen({ route, navigation }: ChatScreenProps) {
  const { chatId, chatName } = route.params;
  const { user, userData } = useAuth();
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadMessages();
    }
  }, [user]);

  const loadMessages = async () => {
    try {
      if (user) {
        const initialMessages = await messageService.getMessages(chatId);
        setMessages(initialMessages);

        // Subscribe to real-time updates
        const unsubscribe = messageService.subscribeToMessages(
          chatId,
          (newMessages) => {
            setMessages(newMessages);
          }
        );

        return unsubscribe;
      }
    } catch (error) {
      console.error("Load messages error:", error);
    } finally {
      setLoading(false);
    }
  };

  const onSend = async (messagesToSend: IMessage[]) => {
    if (messagesToSend.length === 0) return;

    const message = messagesToSend[0];
    try {
      await messageService.sendMessage(
        chatId,
        message.text,
        user?.uid || "",
        userData?.name || "Unknown"
      );

      // Update last message in chat
      await chatService.updateLastMessage(
        chatId,
        message.text,
        user?.uid || ""
      );
    } catch (error) {
      console.error("Send message error:", error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
        keyboardVerticalOffset={90}
      >
        <GiftedChat
          messages={messages}
          onSend={onSend}
          user={{
            _id: user?.uid || "",
            name: userData?.name || "Unknown",
          }}
          renderAvatar={null}
          parsePatterns={(linkStyle) => [
            { pattern: /#(\w+)/, style: linkStyle, onPress: () => {} },
          ]}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  flex: {
    flex: 1,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
