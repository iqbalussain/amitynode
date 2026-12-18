import Image from "next/image";

/**
 * Amity Node logo lockup: Bao's logo mark (/public/logo-mark.png,
 * transparent) beside the "Amity Node" wordmark in site typography.
 * Note: the wordmark baked into Bao's original image reads "amityode",
 * so the full-logo image is intentionally not used; the text here is
 * the correct brand name.
 */
export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="logo-lockup">
      <Image
        className="logo-mark"
        src="/logo-mark.png"
        alt="Amity Node logo"
        width={391}
        height={395}
        priority
      />
      {!compact && <span className="logo-word">Amity&nbsp;Node</span>}
    </span>
  );
}
