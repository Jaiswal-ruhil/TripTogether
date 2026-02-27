import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  getDocs,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { Message } from "../types/Message";
import { v4 as uuidv4 } from "uuid";

export const messageService = {
  /**
   * Send a message
   */
  async sendMessage(
    chatId: string,
    text: string,
    senderId: string,
    senderName?: string
  ): Promise<void> {
    try {
      await addDoc(collection(db, "chats", chatId, "messages"), {
        text,
        senderId,
        senderName: senderName || "Unknown",
        createdAt: new Date(),
        type: "text",
        seenBy: [senderId],
      });
    } catch (error) {
      console.error("Send message error:", error);
      throw error;
    }
  },

  /**
   * Get all messages in a chat (for initial load)
   */
  async getMessages(chatId: string): Promise<Message[]> {
    try {
      const q = query(
        collection(db, "chats", chatId, "messages"),
        orderBy("createdAt", "desc")
      );

      const querySnapshot = await getDocs(q);
      const messages: Message[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        messages.push({
          _id: doc.id,
          text: data.text,
          createdAt: data.createdAt?.toDate
            ? data.createdAt.toDate()
            : new Date(data.createdAt),
          user: {
            _id: data.senderId,
            name: data.senderName,
          },
          senderId: data.senderId,
          type: data.type || "text",
          seenBy: data.seenBy || [],
        });
      });

      return messages;
    } catch (error) {
      console.error("Get messages error:", error);
      throw error;
    }
  },

  /**
   * Subscribe to real-time messages
   */
  subscribeToMessages(
    chatId: string,
    callback: (messages: Message[]) => void
  ): () => void {
    const q = query(
      collection(db, "chats", chatId, "messages"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const messages: Message[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        messages.push({
          _id: doc.id,
          text: data.text,
          createdAt: data.createdAt?.toDate
            ? data.createdAt.toDate()
            : new Date(data.createdAt),
          user: {
            _id: data.senderId,
            name: data.senderName,
          },
          senderId: data.senderId,
          type: data.type || "text",
          seenBy: data.seenBy || [],
        });
      });

      callback(messages);
    });

    return unsubscribe;
  },
};
