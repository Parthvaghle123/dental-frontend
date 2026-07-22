import { Toaster } from "@/components/ui/sonner";
import PlanLimitModal from "@/components/PlanLimitModal";
import "./globals.css";

export const metadata = {
  title: "DentCare360",
  icons: {
    icon: [
      { url: "/favicon.ico" },
    ],
    apple: "/favicon.ico",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster />
        <PlanLimitModal />
      </body>
    </html>
  );
}
