import React, { useRef, useState } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Alert,
  Platform,
} from "react-native";
import { auth } from "../../config/firebase";
import { authService } from "../../services/authService";

interface PhoneScreenProps {
  navigation: any;
}

export default function PhoneScreen({ navigation }: PhoneScreenProps) {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const validatePhone = (): boolean => {
    // Basic phone validation - adjust regex based on your region
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    return phoneRegex.test(phone.replace(/\D/g, "+"));
  };

  const sendOtp = async () => {
    try {
      setError("");

      if (!phone.trim()) {
        setError("Please enter a phone number");
        return;
      }

      if (!validatePhone()) {
        setError("Please enter a valid phone number (e.g., +1234567890)");
        return;
      }

      setLoading(true);

      // Format phone number if needed
      const formattedPhone = phone.startsWith("+") ? phone : `+${phone.replace(/\D/g, "")}`;

      try {
        const verificationId = await authService.sendOTP(
          formattedPhone,
          null // We'll use Firebase's invisible reCAPTCHA on web, or token-based on mobile
        );

        navigation.navigate("OtpScreen", {
          verificationId,
          phone: formattedPhone,
        });
      } catch (firebaseError: any) {
        // Retry without reCAPTCHA verifier for mobile
        if (firebaseError.code === "auth/missing-verification-id") {
          Alert.alert("Error", "Please check your phone number and try again");
        } else {
          throw firebaseError;
        }
      }
    } catch (err: any) {
      console.error("Send OTP error:", err);
      setError(
        err.message || "Failed to send OTP. Please try again."
      );
      Alert.alert("Error", err.message || "Failed to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Welcome to TripTogether</Text>
          <Text style={styles.subtitle}>Enter your phone number to continue</Text>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={[styles.input, error ? styles.inputError : null]}
            placeholder="+1 (555) 000-0000"
            placeholderTextColor="#999"
            value={phone}
            onChangeText={(text) => {
              setPhone(text);
              setError("");
            }}
            keyboardType="phone-pad"
            editable={!loading}
            maxLength={20}
          />
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>

        <TouchableOpacity
          style={[
            styles.button,
            loading || !phone.trim() ? styles.buttonDisabled : null,
          ]}
          onPress={sendOtp}
          disabled={loading || !phone.trim()}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Send OTP</Text>
          )}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            We'll send you a one-time password on this number
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 40,
    justifyContent: "space-between",
  },
  header: {
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    lineHeight: 24,
  },
  inputContainer: {
    marginBottom: 30,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#000",
  },
  inputError: {
    borderColor: "#ff3b30",
  },
  errorText: {
    color: "#ff3b30",
    fontSize: 12,
    marginTop: 8,
  },
  button: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    paddingVertical: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    paddingTop: 20,
  },
  footerText: {
    color: "#999",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
});
