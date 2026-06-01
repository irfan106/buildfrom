import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ApolloProvider } from "@apollo/client/react";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { apolloClient } from "./lib/apolloClient";
import App from "./App";
import { EmailVerificationBanner } from "./components/EmailVerificationBanner";
import "./styles/design-tokens.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/page-primitives.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ApolloProvider client={apolloClient}>
        <AuthProvider>
          <ToastProvider>
            <App />
            <EmailVerificationBanner />
          </ToastProvider>
        </AuthProvider>
      </ApolloProvider>
    </BrowserRouter>
  </StrictMode>
);
