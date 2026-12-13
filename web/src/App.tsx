import { Hero } from './sections/Hero';
import { Install } from './sections/Install';
import { Previews } from './sections/Previews';

export default function App() {
  return (
    <>
      <nav className="sticky top-0 z-40 border-b border-cyan/15 bg-void/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <span className="font-display text-sm font-bold tracking-[0.3em] text-cyan">STATUP</span>
          <div className="flex gap-5 text-sm">
            <a href="#features" className="sys-label text-muted hover:text-ink">Features</a>
            <a href="#install" className="sys-label text-muted hover:text-ink">Install</a>
          </div>
        </div>
      </nav>
      <main>
        <Hero />
        <Previews />
        <Install />
      </main>
      <footer className="border-t border-cyan/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:justify-between">
          <span className="sys-label">Statup · Player System</span>
          <span>Train daily. The System is watching.</span>
        </div>
      </footer>
    </>
  );
}
