import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  setDoc,
  getDoc,
  Timestamp,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { Chat } from "../types/Chat";

export const chatService = {
  /**
   * Create a private chat between two users
   */
  async createPrivateChat(
    userId1: string,
    userId2: string
  ): Promise<string> {
    try {
      // Check if chat already exists
      const existingChat = await this.getPrivateChatId(userId1, userId2);
      if (existingChat) {
        return existingChat;
      }

      // Create new chat
      const docRef = await addDoc(collection(db, "chats"), {
        type: "private",
        members: [userId1, userId2],
        createdAt: new Date(),
      });

      return docRef.id;
    } catch (error) {
      console.error("Create private chat error:", error);
      throw error;
    }
  },

  /**
   * Get private chat ID between two users
   */
  async getPrivateChatId(userId1: string, userId2: string): Promise<string | null> {
    try {
      const q = query(
        collection(db, "chats"),
        where("type", "==", "private"),
        where("members", "array-contains", userId1)
      );

      const querySnapshot = await getDocs(q);
      for (const doc of querySnapshot.docs) {
        const data = doc.data();
        if (
          data.members.includes(userId1) &&
          data.members.includes(userId2)
        ) {
          return doc.id;
        }
      }
      return null;
    } catch (error) {
      console.error("Get private chat ID error:", error);
      throw error;
    }
  },

  /**
   * Get all chats for a user
   */
  async getUserChats(userId: string): Promise<Chat[]> {
    try {
      const q = query(
        collection(db, "chats"),
        where("members", "array-contains", userId)
      );

      const querySnapshot = await getDocs(q);
      const chats: Chat[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        chats.push({
          id: doc.id,
          type: data.type,
          members: data.members,
          groupName: data.groupName,
          groupPhoto: data.groupPhoto,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          lastMessage: data.lastMessage,
          lastMessageTime: data.lastMessageTime?.toDate
            ? data.lastMessageTime.toDate()
            : data.lastMessageTime
            ? new Date(data.lastMessageTime)
            : undefined,
          lastMessageSenderId: data.lastMessageSenderId,
        });
      });

      // Sort by last message time
      chats.sort((a, b) => {
        const timeA = a.lastMessageTime?.getTime() ?? 0;
        const timeB = b.lastMessageTime?.getTime() ?? 0;
        return timeB - timeA;
      });

      return chats;
    } catch (error) {
      console.error("Get user chats error:", error);
      throw error;
    }
  },

  /**
   * Get chat details
   */
  async getChatDetails(chatId: string): Promise<Chat | null> {
    try {
      const chatDoc = await getDoc(doc(db, "chats", chatId));
      if (chatDoc.exists()) {
        const data = chatDoc.data();
        return {
          id: chatDoc.id,
          type: data.type,
          members: data.members,
          groupName: data.groupName,
          groupPhoto: data.groupPhoto,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          lastMessage: data.lastMessage,
          lastMessageTime: data.lastMessageTime?.toDate
            ? data.lastMessageTime.toDate()
            : data.lastMessageTime
            ? new Date(data.lastMessageTime)
            : undefined,
          lastMessageSenderId: data.lastMessageSenderId,
        };
      }
      return null;
    } catch (error) {
      console.error("Get chat details error:", error);
      throw error;
    }
  },

  /**
   * Update last message in chat
   */
  async updateLastMessage(
    chatId: string,
    lastMessage: string,
    senderId: string
  ): Promise<void> {
    try {
      await updateDoc(doc(db, "chats", chatId), {
        lastMessage,
        lastMessageTime: new Date(),
        lastMessageSenderId: senderId,
      });
    } catch (error) {
      console.error("Update last message error:", error);
      throw error;
    }
  },
};
