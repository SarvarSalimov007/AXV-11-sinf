import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { ItMentorWidget } from '@/components/ui/ItMentorWidget';

export const metadata: Metadata = {
  title: 'IT LAB 11 — Interaktiv Dasturlash va IT Ta\'lim Platformasi',
  description: '11-sinf o\'quvchilari uchun zamonaviy IT ta\'lim platformasi. Dasturiy ta\'minot, Git, DevOps, Docker, Cloud va Startup yo\'nalishlarini o\'rganing.',
  manifest: '/manifest.json',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'IT LAB 11',
  },
};

export const viewport: Viewport = {
  themeColor: '#2563eb',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider>
          {children}
          <ItMentorWidget />
        </ThemeProvider>
      </body>
    </html>
  );
}
