import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'THE SYSTEM - Alistair Rodrigues',
  description: 'Double Dungeon - an interactive System portfolio.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
