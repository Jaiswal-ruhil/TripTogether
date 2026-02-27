import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import PhoneScreen from "../screens/auth/PhoneScreen";
import OtpScreen from "../screens/auth/OtpScreen";
import ProfileSetupScreen from "../screens/auth/ProfileSetupScreen";

export type AuthStackParamList = {
  PhoneScreen: undefined;
  OtpScreen: { verificationId: string; phone: string };
  ProfileSetupScreen: undefined;
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="PhoneScreen" component={PhoneScreen} />
      <Stack.Screen name="OtpScreen" component={OtpScreen} />
      <Stack.Screen
        name="ProfileSetupScreen"
        component={ProfileSetupScreen}
      />
    </Stack.Navigator>
  );
};
