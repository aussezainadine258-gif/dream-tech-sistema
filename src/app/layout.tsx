import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Dream Tech — Gestão Académica',
    template: '%s · Dream Tech',
  },
  description:
    'Plataforma de gestão académica e financeira da associação Dream Tech. Candidaturas, documentos, mensagens e acompanhamento do percurso formativo.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1E3A8A',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-MZ">
      <body>{children}</body>
    </html>
  );
}
