import "./globals.css";
import { Suspense } from "react";
import { AppProvider } from "@/context/AppContext";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "NovaShop | Next-Gen E-Commerce Experience",
  description: "Experience premium shopping with NovaShop. High quality products, instant checkouts, and sleek glassmorphic aesthetics.",
  keywords: "ecommerce, shopping, tech, fashion, mongodb, nextjs",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>⚡</text></svg>" />
      </head>
      <body>
        <AppProvider>
          <Suspense fallback={<div style={{ height: '80px', background: 'rgba(11, 15, 25, 0.7)' }}></div>}>
            <Navbar />
          </Suspense>
          <main className="main-content-layout">
            {children}
          </main>
        </AppProvider>
        
        <style>{`
          .main-content-layout {
            flex: 1;
            display: flex;
            flex-direction: column;
            animation: fadeIn 0.4s ease-out;
            padding-bottom: 60px;
          }
        `}</style>
      </body>
    </html>
  );
}
