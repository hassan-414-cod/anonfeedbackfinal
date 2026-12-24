import type { Metadata, Viewport } from "next";
import "./globals.css";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import SiteChrome from "@/components/layout/SiteChrome";
import Toaster from "@/components/layout/Toaster";
import { ActivityProvider } from "@/features/activity/activity-context";
import AuthModal from "@/features/auth/AuthModal";
import { AuthProvider } from "@/lib/auth-context";
import { ConfirmProvider } from "@/lib/confirm-context";
import { readSession } from "@/lib/server-session";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import { ToastProvider } from "@/lib/toast-context";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: { type: "website", siteName: SITE_NAME, title: SITE_TITLE, description: SITE_DESCRIPTION },
  twitter: { card: "summary" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0f",
};

// Runs before the first paint so a saved light theme never flashes dark.
const themeScript = `try{if(localStorage.getItem("af_theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await readSession();
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased min-h-screen flex flex-col" suppressHydrationWarning>
        <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[300] btn btn-acid">
          Skip to content
        </a>
        <ToastProvider>
          <AuthProvider initial={session}>
            <ConfirmProvider>
              <ActivityProvider>
                <Navbar />
                <main id="content" tabIndex={-1} className="flex-grow flex flex-col items-center w-full outline-none">
                  <div className="w-full max-w-7xl flex-grow flex flex-col">{children}</div>
                </main>
                <Footer />
                <AuthModal />
                <SiteChrome />
              </ActivityProvider>
            </ConfirmProvider>
          </AuthProvider>
          <Toaster />
        </ToastProvider>
      </body>
    </html>
  );
}
