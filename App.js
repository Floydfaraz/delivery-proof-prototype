import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import { DeliveriesProvider } from "./src/context/DeliveriesContext";
import DeliveryListScreen from "./src/screens/DeliveryListScreen";
import DeliveryDetailScreen from "./src/screens/DeliveryDetailScreen";
import CaptureProofScreen from "./src/screens/CaptureProofScreen";
import { colors } from "./src/theme";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <DeliveriesProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: colors.paper },
            headerTintColor: colors.ink,
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.paper },
          }}
        >
          <Stack.Screen
            name="Deliveries"
            component={DeliveryListScreen}
            options={{ title: "Today's drops" }}
          />
          <Stack.Screen
            name="Detail"
            component={DeliveryDetailScreen}
            options={{ title: "Delivery" }}
          />
          <Stack.Screen
            name="Capture"
            component={CaptureProofScreen}
            options={{ title: "Record proof" }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </DeliveriesProvider>
  );
}
