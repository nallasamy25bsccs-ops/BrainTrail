import type { ReactNode } from 'react';
import { Compass } from 'lucide-react';
import { BottomNav, type NavTab } from './BottomNav';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  headerRight?: ReactNode;
  children: ReactNode;
}

export function AppShell({ activeTab, onSelectTab, headerRight, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand" aria-label="BrainTrail">
          <Compass size={26} aria-hidden="true" />
          <span>BrainTrail</span>
        </div>
        {headerRight}
      </header>
      <main className="app-main" id="main-content">
        {children}
      </main>
      <BottomNav activeTab={activeTab} onSelectTab={onSelectTab} />
    </div>
  );
}
