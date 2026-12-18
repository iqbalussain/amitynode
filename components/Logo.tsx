import { LOGO_MARK_DATA_URI } from "../lib/logo-data";

/**
 * Amity Node logo lockup: Bao's logo mark beside the "Amity Node"
 * wordmark in site typography. The mark is embedded as a data URI
 * (lib/logo-data.ts) so it can be pushed via text-only GitHub
 * snapshot; public/logo-mark.png is kept locally but not yet pushed.
 * Note: the wordmark baked into Bao's original image reads
 * "amityode", so the full-logo image is intentionally not used; the
 * text here is the correct brand name.
 */
export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="logo-lockup">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="logo-mark"
        src={LOGO_MARK_DATA_URI}
        alt="Amity Node logo"
        width={256}
        height={259}
      />
      {!compact && <span className="logo-word">Amity&nbsp;Node</span>}
    </span>
  );
}
