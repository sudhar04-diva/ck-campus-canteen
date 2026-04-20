import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppProvider, useApp } from "@/context/AppContext";
import LoginScreen from "@/screens/LoginScreen";
import QRScanScreen from "@/screens/QRScanScreen";
import MenuScreen from "@/screens/MenuScreen";
import CartScreen from "@/screens/CartScreen";
import OrderConfirmationScreen from "@/screens/OrderConfirmationScreen";
import OwnerLoginScreen from "@/screens/OwnerLoginScreen";
import OwnerDashboardScreen from "@/screens/OwnerDashboardScreen";
import OrderTrackingScreen from "@/screens/OrderTrackingScreen";

const queryClient = new QueryClient();

function AppRouter() {
  const { currentScreen } = useApp();

  const screens: Record<string, JSX.Element> = {
    login: <LoginScreen />,
    "qr-scan": <QRScanScreen />,
    menu: <MenuScreen />,
    cart: <CartScreen />,
    confirmation: <OrderConfirmationScreen />,
    "order-tracking": <OrderTrackingScreen />,
    "owner-login": <OwnerLoginScreen />,
    "owner-dashboard": <OwnerDashboardScreen />,
  };

  return (
    <div className="app-container">
      {screens[currentScreen] ?? <LoginScreen />}
    </div>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AppProvider>
        <AppRouter />
      </AppProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
