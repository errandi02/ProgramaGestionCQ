import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Produccion Cheesecakes",
  description: "Dashboard diario para ventas, produccion y stock de cheesecakes."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
