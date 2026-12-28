import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { DashboardLayout } from "./components/DashboardLayout";
import { Layout } from "./components/Layout";
import { RouteSeo } from "./components/RouteSeo";
import { DirectoryProvider } from "./context/DirectoryContext";
import { LocaleProvider } from "./context/LocaleContext";
import { PlatformProvider } from "./context/PlatformContext";
import { ActivatePage } from "./pages/ActivatePage";
import { CreditsExtensionPage } from "./pages/CreditsExtensionPage";
import { DashboardPage, TelemetryPage } from "./pages/DashboardPage";
import { DirectoryPage } from "./pages/DirectoryPage";
import { DocsPage } from "./pages/DocsPage";
import { DownloadPage } from "./pages/DownloadPage";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { OrdersPage } from "./pages/OrdersPage";
import { PricingPage } from "./pages/PricingPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { TermsPage } from "./pages/TermsPage";

export function App() {
  return (
    <LocaleProvider>
      <DirectoryProvider>
        <PlatformProvider>
          <BrowserRouter>
            <RouteSeo />
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/download" element={<DownloadPage />} />
                <Route path="/docs" element={<DocsPage />} />
                <Route path="/docs/:slug" element={<DocsPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/activate" element={<ActivatePage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/ext/credits/v1" element={<CreditsExtensionPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="directory" element={<DirectoryPage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="pricing" element={<PricingPage embedded />} />
                <Route path="telemetry" element={<TelemetryPage />} />
              </Route>

              <Route path="/directory" element={<Navigate to="/dashboard/directory" replace />} />
              <Route path="/orders" element={<Navigate to="/dashboard/orders" replace />} />
            </Routes>
          </BrowserRouter>
        </PlatformProvider>
      </DirectoryProvider>
    </LocaleProvider>
  );
}

export default App;
