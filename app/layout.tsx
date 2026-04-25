import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SCHOOL_NAME, RECEPTIONIST_NAME } from "@/lib/schoolData";

export const metadata: Metadata = {
  title: `${SCHOOL_NAME} — AI Receptionist`,
  description: `Speak with ${RECEPTIONIST_NAME}, our virtual receptionist`,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
