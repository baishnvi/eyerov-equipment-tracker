import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header.jsx';
import { Sidebar } from './Sidebar.jsx';

export function AppLayout() {
  const { pathname } = useLocation();
  // The drawer remembers which route it was opened on, so any navigation
  // closes it automatically without an extra reset effect.
  const [mobileNav, setMobileNav] = useState({ open: false, path: pathname });
  const mobileNavOpen = mobileNav.open && mobileNav.path === pathname;

  const closeNav = useCallback(() => {
    setMobileNav((current) => (current.open ? { open: false, path: current.path } : current));
  }, []);

  const openNav = useCallback(() => setMobileNav({ open: true, path: pathname }), [pathname]);

  // Lock page scrolling and allow Escape to dismiss the mobile navigation drawer.
  useEffect(() => {
    if (!mobileNavOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeNav();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileNavOpen, closeNav]);

  return (
    <div className="min-h-screen bg-[#f3f6f4]">
      <Sidebar open={mobileNavOpen} onClose={closeNav} />

      <div className="flex min-h-screen flex-col lg:pl-[264px]">
        <Header onOpenSidebar={openNav} />

        <main className="relative flex-1">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(65%_100%_at_50%_0%,rgba(23,157,162,0.06),transparent_72%)]"
          />

          <div className="relative mx-auto w-full max-w-[1480px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            <Outlet />
          </div>
        </main>

        <footer className="relative border-t border-slate-200/70 px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1480px] flex-col gap-1 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>EyeROV Equipment Tracker · R&amp;D Operations</p>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em]">
              Live register · Socket.IO
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
