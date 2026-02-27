import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ChatListScreen from "../screens/chat/ChatListScreen";
import ChatScreen from "../screens/chat/ChatScreen";
import CreateGroupScreen from "../screens/chat/CreateGroupScreen";

export type MainStackParamList = {
  ChatListScreen: undefined;
  ChatScreen: {
    chatId: string;
    chatName: string;
  };
  CreateGroupScreen: undefined;
};

const Stack = createNativeStackNavigator<MainStackParamList>();

export const MainNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
      }}
    >
      <Stack.Screen
        name="ChatListScreen"
        component={ChatListScreen}
        options={{
          title: "Messages",
          headerTitleStyle: {
            fontSize: 24,
            fontWeight: "bold",
          },
        }}
      />
      <Stack.Screen
        name="ChatScreen"
        component={ChatScreen}
        options={({ route }) => ({
          title: route.params.chatName,
          headerBackTitleVisible: false,
        })}
      />
      <Stack.Screen
        name="CreateGroupScreen"
        component={CreateGroupScreen}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
};
