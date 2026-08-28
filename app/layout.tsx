import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CotizaFlow | Cotizaciones simples para tu negocio",
  description: "Aplicación demostrativa para crear clientes, servicios y cotizaciones profesionales con cálculo de IVA y descarga en PDF.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased">{children}</body>
    </html>
  );
}
