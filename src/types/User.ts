export interface User {
  uid: string;
  phone: string;
  name: string;
  photoURL?: string;
  createdAt: Date;
  lastSeen?: Date;
  status?: "online" | "offline";
}
