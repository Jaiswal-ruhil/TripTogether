export interface Message {
  _id: string;
  text: string;
  createdAt: Date;
  user: {
    _id: string;
    name?: string;
    avatar?: string;
  };
  senderId: string;
  type?: "text" | "image" | "video";
  image?: string;
  video?: string;
  seenBy?: string[];
}
