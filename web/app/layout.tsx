import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FindJob - Elite Job Search',
  description: 'The elite job search engine for high-clearance, tech, and specialized roles.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}
