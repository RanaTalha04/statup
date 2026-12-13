import { Panel, Reveal, SectionHeading } from '../ui';

const ANDROID = [
  'Tap Download APK on this page. Chrome may warn that the file can harm your device — choose Download anyway.',
  'Open the downloaded file. Android will ask you to allow installs from this source: Settings → Install unknown apps → your browser → Allow from this source.',
  'Go back and tap Install. Optional: compare the SHA-256 above with the file using a checksum app.',
  'Open Statup and accept the System’s offer.',
];

const EXPO = [
  'Install Expo Go from the App Store (iOS) or Google Play (Android).',
  'Tap iOS / Expo Go above to show the QR code.',
  'iOS: point the Camera app at the code. Android: open Expo Go and tap Scan QR code.',
  'The app loads over the network — keep your phone online for the first launch.',
];

export function Install() {
  return (
    <section id="install" className="mx-auto max-w-6xl px-4 py-20">
      <SectionHeading kicker="Installation Guide" title="Enter the System in under a minute." />
      <div className="grid gap-6 md:grid-cols-2">
        <Reveal>
          <Steps title="Android · Sideload APK" steps={ANDROID} />
        </Reveal>
        <Reveal delay={0.06}>
          <Steps title="iOS & Android · Expo Go" steps={EXPO} />
        </Reveal>
      </div>
    </section>
  );
}

function Steps({ title, steps }: { title: string; steps: string[] }) {
  return (
    <Panel title={title} className="h-full">
      <ol className="space-y-4">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-4">
            <span className="num grid size-8 shrink-0 place-items-center border border-cyan/40 font-display text-xs text-cyan">
              {i + 1}
            </span>
            <span className="text-lg leading-snug text-ink/90">{s}</span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
