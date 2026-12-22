import { ReactNode } from 'react';
import Header from './Header';
import Footer from './Footer';

interface LayoutProps {
  children: ReactNode;
  mode?: 'default' | 'chat';
}

export default function Layout({ children, mode = 'default' }: LayoutProps) {
  if (mode === 'chat') {
    return (
      <div className="flex flex-col h-screen overflow-hidden">
        <Header />
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col min-h-screen">
      <Header overlay />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
