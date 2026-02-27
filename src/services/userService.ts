import {
  collection,
  query,
  where,
  getDocs,
  QueryConstraint,
  limit,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { User } from "../types/User";

export const userService = {
  /**
   * Search users by phone number
   */
  async searchUserByPhone(phone: string): Promise<User | null> {
    try {
      const q = query(
        collection(db, "users"),
        where("phone", "==", phone)
      );

      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        return null;
      }

      const userData = querySnapshot.docs[0].data();
      return {
        ...userData,
        uid: querySnapshot.docs[0].id,
        createdAt: userData.createdAt instanceof Date ? userData.createdAt : new Date(userData.createdAt as any),
      } as User;
    } catch (error) {
      console.error("Search user by phone error:", error);
      throw error;
    }
  },

  /**
   * Search users by name (partial match)
   */
  async searchUserByName(name: string): Promise<User[]> {
    try {
      if (!name.trim()) {
        return [];
      }

      // Search with prefix matching
      const q = query(
        collection(db, "users"),
        where("name", ">=", name),
        where("name", "<=", name + "\uf8ff"),
        limit(10)
      );

      const querySnapshot = await getDocs(q);
      const users: User[] = [];

      querySnapshot.forEach((doc) => {
        const userData = doc.data();
        users.push({
          ...userData,
          uid: doc.id,
          createdAt: userData.createdAt instanceof Date ? userData.createdAt : new Date(userData.createdAt as any),
        } as User);
      });

      return users;
    } catch (error) {
      console.error("Search user by name error:", error);
      throw error;
    }
  },

  /**
   * Get user by ID
   */
  async getUserById(uid: string): Promise<User | null> {
    try {
      const q = query(
        collection(db, "users"),
        where("uid", "==", uid)
      );

      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        return null;
      }

      const userData = querySnapshot.docs[0].data();
      return {
        ...userData,
        uid: querySnapshot.docs[0].id,
        createdAt: userData.createdAt instanceof Date ? userData.createdAt : new Date(userData.createdAt as any),
      } as User;
    } catch (error) {
      console.error("Get user by ID error:", error);
      throw error;
    }
  },

  /**
   * Get multiple users by their IDs
   */
  async getUsersByIds(uids: string[]): Promise<User[]> {
    try {
      if (uids.length === 0) {
        return [];
      }

      const q = query(
        collection(db, "users"),
        where("uid", "in", uids.slice(0, 10)) // Firestore max 10 items in "in" query
      );

      const querySnapshot = await getDocs(q);
      const users: User[] = [];

      querySnapshot.forEach((doc) => {
        const userData = doc.data();
        users.push({
          ...userData,
          uid: doc.id,
          createdAt: userData.createdAt instanceof Date ? userData.createdAt : new Date(userData.createdAt as any),
        } as User);
      });

      return users;
    } catch (error) {
      console.error("Get users by IDs error:", error);
      throw error;
    }
  },
};
