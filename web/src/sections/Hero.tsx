import { Check, Copy, Download, QrCode, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useRef, useState } from 'react';

import { config } from '../config';
import { EASE_OUT, Panel } from '../ui';

export function Hero() {
  const reduce = useReducedMotion();
  const [qrOpen, setQrOpen] = useState(false);

  return (
    <header className="mx-auto flex min-h-[92svh] max-w-6xl flex-col justify-center px-4 py-16">
      {/* Lead: the System window materializes — blur, scale and opacity together. */}
      <motion.div
        initial={{ opacity: 0, scale: reduce ? 1 : 0.96, filter: reduce ? 'none' : 'blur(8px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className="mx-auto w-full max-w-2xl"
      >
        <Panel title="System Notification" right={<VersionBadge />}>
          <h1 className="font-display text-3xl font-bold leading-[1.1] tracking-tight sm:text-5xl">
            A New Player Has <span className="text-cyan">Awakened</span>.
          </h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, ease: EASE_OUT, delay: 0.12 }}
            className="mt-5 text-lg leading-relaxed text-muted sm:text-xl"
          >
            You have acquired the qualifications to be a Player. Statup turns every push-up, squat and kilometre
            into experience points. Clear Daily Quests, raid Instant Dungeons, extract Shadows — or face the
            Penalty Zone.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE_OUT, delay: 0.2 }}
            className="mt-8 flex flex-col gap-3 sm:flex-row"
          >
            <a
              href={config.apkUrl}
              download
              className="press inline-flex min-h-13 flex-1 items-center justify-center gap-2 bg-cyan px-6 font-display text-sm font-bold uppercase tracking-[0.15em] text-void"
            >
              <Download size={18} aria-hidden /> Download APK
            </a>
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="press inline-flex min-h-13 flex-1 items-center justify-center gap-2 border border-cyan bg-cyan/10 px-6 font-display text-sm font-bold uppercase tracking-[0.15em] text-cyan"
            >
              <QrCode size={18} aria-hidden /> iOS / Expo Go
            </button>
          </motion.div>

          <Checksum />
        </Panel>
      </motion.div>

      <AnimatePresence>{qrOpen ? <QrModal onClose={() => setQrOpen(false)} /> : null}</AnimatePresence>
    </header>
  );
}

function VersionBadge() {
  return (
    <span className="num whitespace-nowrap border border-cyan/40 px-2 py-0.5 font-display text-[0.65rem] tracking-[0.15em] text-cyan">
      v{config.version} · BUILD {config.build}
    </span>
  );
}

function Checksum() {
  const [copied, setCopied] = useState(false);
  const hash = config.sha256;
  const copy = async () => {
    if (!hash) return;
    try {
      await navigator.clipboard.writeText(hash);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked — the hash is still selectable */
    }
  };
  return (
    <div className="mt-6 border-t border-cyan/15 pt-4">
      <div className="flex items-center justify-between gap-3">
        <span className="sys-label text-muted">SHA-256</span>
        {config.sizeBytes ? (
          <span className="num text-sm text-muted">{(config.sizeBytes / 1_048_576).toFixed(1)} MB</span>
        ) : null}
      </div>
      <div className="mt-2 flex items-start gap-2">
        <code className="num min-w-0 flex-1 break-all font-mono text-xs leading-relaxed text-ink/80 select-all">
          {hash ?? 'Checksum is published with each release build.'}
        </code>
        {hash ? (
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? 'Copied' : 'Copy checksum'}
            className="press grid size-11 shrink-0 place-items-center border border-cyan/40 text-cyan"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        ) : null}
      </div>
    </div>
  );
}

function QrModal({ onClose }: { onClose: () => void }) {
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true" aria-labelledby="qr-title">
      <motion.button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        className="absolute inset-0 cursor-default bg-[rgba(2,4,10,0.8)]"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      />
      {/* Modals stay centred; exit mirrors the entrance, a little faster. */}
      <motion.div
        className="relative w-full max-w-sm"
        initial={{ opacity: 0, scale: reduce ? 1 : 0.95 }}
        animate={{ opacity: 1, scale: 1, transition: { duration: 0.25, ease: EASE_OUT } }}
        exit={{ opacity: 0, scale: reduce ? 1 : 0.97, transition: { duration: 0.15, ease: EASE_OUT } }}
      >
        <Panel
          title="Scan to Enter"
          right={
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="press -m-2 grid size-11 place-items-center text-muted"
            >
              <X size={18} />
            </button>
          }
        >
          <h3 id="qr-title" className="sr-only">
            Open Statup in Expo Go
          </h3>
          <div className="mx-auto w-fit bg-white p-3">
            <QRCodeSVG value={config.expoGoUrl} size={200} level="M" />
          </div>
          <ol className="mt-5 space-y-2 text-base text-muted">
            <li>1. Install <span className="text-ink">Expo Go</span> from the App Store or Google Play.</li>
            <li>2. iOS: scan with the Camera app. Android: scan from inside Expo Go.</li>
            <li>3. The System will load directly on your device.</li>
          </ol>
          {config.testflightUrl ? (
            <a
              href={config.testflightUrl}
              className="press mt-5 flex min-h-12 items-center justify-center border border-cyan font-display text-xs font-bold uppercase tracking-[0.15em] text-cyan"
            >
              Join TestFlight
            </a>
          ) : null}
        </Panel>
      </motion.div>
    </div>
  );
}
