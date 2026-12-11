import type { Metadata, Viewport } from "next";
import { TryNowProvider } from "@/components/try-now/TryNowContext";
import "./globals.css";
import "./overrides.css";

export const metadata: Metadata = {
  title: { default: "VeRoN — Virtual Styling Studio", template: "%s | VeRoN" },
  description:
    "VeRoN Virtual Styling Studio. Experience 1:1 verified garment-to-model fitting, macro craft inspection, and curated Autumn/Winter 2026 tailoring.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B0C0F",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <TryNowProvider>{children}</TryNowProvider>
      </body>
    </html>
  );
}
