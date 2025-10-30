import type { Metadata } from 'next';
import { ReactNode } from 'react';
import { WebVitals } from '@/components/WebVitals/WebVitals';

export const metadata: Metadata = {
  title: 'Lumina Onboarding',
  description: 'Get started with your personalized learning journey',
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps): React.JSX.Element {
  return (
    <html lang="en">
      <body>
        <WebVitals />
        {children}
      </body>
    </html>
  );
}
