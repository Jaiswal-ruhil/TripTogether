import React, { useState } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { authService } from "../../services/authService";

interface OtpScreenProps {
  route: any;
  navigation: any;
}

export default function OtpScreen({ route, navigation }: OtpScreenProps) {
  const { verificationId, phone } = route.params;
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const verifyOtp = async () => {
    try {
      setError("");

      if (!code.trim()) {
        setError("Please enter the OTP");
        return;
      }

      if (code.length !== 6) {
        setError("OTP must be 6 digits");
        return;
      }

      setLoading(true);

      const user = await authService.verifyOTP(verificationId, code);

      // Check if user profile exists
      const profileExists = await authService.profileExists(user.uid);

      if (profileExists) {
        // User already has profile, go to main app
        // RootNavigator will automatically navigate to MainNavigator
      } else {
        // First-time user, need to create profile
        navigation.replace("ProfileSetupScreen");
      }
    } catch (err: any) {
      console.error("Verify OTP error:", err);
      const errorMessage =
        err.code === "auth/invalid-verification-code"
          ? "Invalid OTP. Please try again."
          : err.message || "Failed to verify OTP";
      setError(errorMessage);
      Alert.alert("Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    try {
      setCode("");
      setError("");
      // Implementation for resend OTP would go here
      // For now, user needs to go back to PhoneScreen
      navigation.goBack();
    } catch (err: any) {
      Alert.alert("Error", "Failed to resend OTP");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Verify Your Phone</Text>
            <Text style={styles.subtitle}>
              Enter the 6-digit code sent to {phone}
            </Text>
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={[styles.input, error ? styles.inputError : null]}
              placeholder="000000"
              placeholderTextColor="#999"
              value={code}
              onChangeText={(text) => {
                // Only allow numbers
                const numericText = text.replace(/[^0-9]/g, "");
                setCode(numericText.slice(0, 6));
                setError("");
              }}
              keyboardType="number-pad"
              editable={!loading}
              maxLength={6}
            />
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </View>

          <TouchableOpacity
            style={[
              styles.button,
              loading || code.length !== 6 ? styles.buttonDisabled : null,
            ]}
            onPress={verifyOtp}
            disabled={loading || code.length !== 6}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Verify OTP</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.resendButton}
            onPress={resendOtp}
            disabled={loading}
          >
            <Text style={styles.resendText}>Didn't receive the code? Try again</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  keyboardView: {
    flex: 1,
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
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 32,
    fontWeight: "bold",
    color: "#000",
    textAlign: "center",
    letterSpacing: 8,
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
    marginBottom: 20,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  resendButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  resendText: {
    color: "#007AFF",
    fontSize: 14,
    fontWeight: "500",
  },
});
