import {
  PhoneAuthProvider,
  signInWithCredential,
  signOut,
  User as FirebaseUser,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "../config/firebase";
import { User } from "../types/User";

export const authService = {
  /**
   * Send OTP to phone number
   */
  async sendOTP(phone: string, recaptchaVerifier: any = null): Promise<string> {
    try {
      const provider = new PhoneAuthProvider(auth);
      
      // For mobile platforms (Expo), Firebase uses token-based verification
      // The reCAPTCHA verifier is optional on mobile
      if (recaptchaVerifier) {
        return await provider.verifyPhoneNumber(phone, recaptchaVerifier);
      } else {
        // Use token-based verification for mobile
        return await provider.verifyPhoneNumber(phone, auth);
      }
    } catch (error) {
      console.error("Send OTP error:", error);
      throw error;
    }
  },

  /**
   * Verify OTP code and sign in
   */
  async verifyOTP(verificationId: string, code: string): Promise<FirebaseUser> {
    try {
      const credential = PhoneAuthProvider.credential(verificationId, code);
      const result = await signInWithCredential(auth, credential);
      return result.user;
    } catch (error) {
      console.error("Verify OTP error:", error);
      throw error;
    }
  },

  /**
   * Create user profile in Firestore
   */
  async createUserProfile(
    uid: string,
    userData: Partial<User>
  ): Promise<void> {
    try {
      const userDoc = await getDoc(doc(db, "users", uid));

      if (!userDoc.exists()) {
        await setDoc(doc(db, "users", uid), {
          ...userData,
          uid,
          createdAt: new Date(),
          status: "online",
        });
      }
    } catch (error) {
      console.error("Create user profile error:", error);
      throw error;
    }
  },

  /**
   * Get user profile
   */
  async getUserProfile(uid: string): Promise<User | null> {
    try {
      const userDoc = await getDoc(doc(db, "users", uid));
      if (userDoc.exists()) {
        return userDoc.data() as User;
      }
      return null;
    } catch (error) {
      console.error("Get user profile error:", error);
      throw error;
    }
  },

  /**
   * Sign out current user
   */
  async signOut(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Sign out error:", error);
      throw error;
    }
  },

  /**
   * Check if user profile exists
   */
  async profileExists(uid: string): Promise<boolean> {
    try {
      const userDoc = await getDoc(doc(db, "users", uid));
      return userDoc.exists();
    } catch (error) {
      console.error("Profile exists error:", error);
      return false;
    }
  },
};
