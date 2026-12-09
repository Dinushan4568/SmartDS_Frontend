import type { Metadata } from 'next';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { NotificationProvider } from '@/components/ui/NotificationProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'Divisional Secretariat ERP | සූරියවැව ප්‍රාදේශීය ලේකම් කාර්යාලය',
  description:
    'Enterprise Resource Planning & Public Administration System - Divisional Secretariat Sooriyawewa',
  icons: {
    icon: '/logo.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 antialiased"
      >
        <LanguageProvider>
          <NotificationProvider>{children}</NotificationProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
