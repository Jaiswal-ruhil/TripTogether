export interface Chat {
  id: string;
  type: "private" | "group";
  members: string[];
  groupName?: string;
  groupPhoto?: string;
  createdAt: Date;
  lastMessage?: string;
  lastMessageTime?: Date;
  lastMessageSenderId?: string;
}
