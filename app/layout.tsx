import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { readSession } from "@/lib/server-session";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AuthModal from "@/components/AuthModal";
import Toaster from "@/components/Toaster";
import SiteChrome from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Anon-Feedback: real feedback from real people",
  description:
    "Share projects from any field, get honest feedback from real people instead of AI, connect, chat and sell your work. Use your name or stay anonymous.",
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
      <body
        className="font-sans antialiased min-h-screen flex flex-col"
        suppressHydrationWarning
      >
        <AuthProvider initial={session}>
          <Navbar />
          <main className="flex-grow flex flex-col items-center w-full">
            <div className="w-full max-w-7xl flex-grow flex flex-col">
              {children}
            </div>
          </main>
          <Footer />
          <AuthModal />
          <Toaster />
          <SiteChrome />
        </AuthProvider>
      </body>
    </html>
  );
}
