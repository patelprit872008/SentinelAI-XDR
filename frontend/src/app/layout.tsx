import type { Metadata } from "next";
import { IncidentProvider } from "@/lib/store";
import AppShell from "@/components/layout/AppShell";
import "./globals.css";

export const metadata: Metadata = {
  title: "SentinelAI XDR — Security Operations Platform",
  description: "Extended Detection & Response platform for threat analysis and incident management",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <IncidentProvider>
          <AppShell>{children}</AppShell>
        </IncidentProvider>
      </body>
    </html>
  );
}
