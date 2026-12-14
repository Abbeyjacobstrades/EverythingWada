import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EverythingWada — Your digital headquarters',
  description: 'One hub for all your websites, applications and digital projects.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
