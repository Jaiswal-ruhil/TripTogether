import React, { useEffect, useState } from "react";
import {
  View,
  FlatList,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Alert,
  RefreshControl,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { chatService } from "../../services/chatService";
import { userService } from "../../services/userService";
import { Chat } from "../../types/Chat";
import { User } from "../../types/User";
import { formatTime } from "../../utils/formatTime";

interface ChatListScreenProps {
  navigation: any;
}

export default function ChatListScreen({ navigation }: ChatListScreenProps) {
  const { user, userData } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [chatUsers, setChatUsers] = useState<{ [key: string]: User }>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      loadChats();
    }
  }, [user]);

  // Set up navigation options with FAB
  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          style={styles.fabButton}
          onPress={() => navigation.navigate("CreateGroupScreen")}
        >
          <Text style={styles.fabText}>✎</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  const loadChats = async () => {
    try {
      setError("");
      if (user) {
        const userChats = await chatService.getUserChats(user.uid);
        setChats(userChats);

        // Load user names for private chats
        const usersMap: { [key: string]: User } = {};
        for (const chat of userChats) {
          if (chat.type === "private") {
            // Get the other user's info
            const otherUserId = chat.members.find((id) => id !== user.uid);
            if (otherUserId && !usersMap[otherUserId]) {
              try {
                const otherUser = await userService.getUserById(otherUserId);
                if (otherUser) {
                  usersMap[otherUserId] = otherUser;
                }
              } catch (err) {
                console.error("Load user error:", err);
              }
            }
          }
        }
        setChatUsers(usersMap);
      }
    } catch (err: any) {
      console.error("Load chats error:", err);
      setError("Failed to load chats");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadChats();
    setRefreshing(false);
  };

  const handleChatPress = (chat: Chat) => {
    let chatName = chat.groupName || "Chat";

    if (chat.type === "private") {
      const otherUserId = chat.members.find((id) => id !== user?.uid);
      const otherUser = otherUserId ? chatUsers[otherUserId] : null;
      chatName = otherUser?.name || "Chat";
    }

    navigation.navigate("ChatScreen", {
      chatId: chat.id,
      chatName,
    });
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
      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {chats.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No chats yet</Text>
          <Text style={styles.emptySubtitle}>
            Tap the ✎ button to start a conversation
          </Text>
        </View>
      ) : (
        <FlatList
          data={chats}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const otherUserId =
              item.type === "private"
                ? item.members.find((id) => id !== user?.uid)
                : null;
            const otherUser =
              otherUserId && chatUsers[otherUserId]
                ? chatUsers[otherUserId]
                : null;
            const displayName =
              item.type === "group"
                ? item.groupName
                : otherUser?.name || "Unknown";

            return (
              <TouchableOpacity
                style={styles.chatItem}
                onPress={() => handleChatPress(item)}
              >
                <View style={styles.avatarContainer}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {displayName?.charAt(0).toUpperCase() || "C"}
                    </Text>
                  </View>
                </View>

                <View style={styles.chatInfo}>
                  <Text style={styles.chatName}>{displayName}</Text>
                  <Text style={styles.lastMessage} numberOfLines={1}>
                    {item.lastMessage || "No messages yet"}
                  </Text>
                </View>

                <View style={styles.chatMeta}>
                  <Text style={styles.time}>
                    {item.lastMessageTime
                      ? formatTime(item.lastMessageTime)
                      : ""}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    backgroundColor: "#ffebee",
    padding: 12,
    marginBottom: 10,
  },
  errorText: {
    color: "#c62828",
    fontSize: 14,
    textAlign: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  chatItem: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
  },
  avatarContainer: {
    marginRight: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  chatInfo: {
    flex: 1,
  },
  chatName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
  },
  lastMessage: {
    fontSize: 13,
    color: "#666",
    maxWidth: "100%",
  },
  chatMeta: {
    marginLeft: 12,
  },
  time: {
    fontSize: 12,
    color: "#999",
  },
  separator: {
    height: 1,
    backgroundColor: "#f0f0f0",
    marginHorizontal: 16,
  },
  fabButton: {
    marginRight: 16,
    padding: 8,
  },
  fabText: {
    fontSize: 24,
    color: "#007AFF",
    fontWeight: "600",
  },
});
