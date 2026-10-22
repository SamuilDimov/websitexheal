import Image from "next/image";
import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/site";

/** Google's badge is wider than Apple's; both are drawn at the same height. */
const PLAY_RATIO = 180 / 53.333;
/** Both badges side by side are this many heights wide. */
const ROW = 3 + PLAY_RATIO;

/**
 * Both store badges. With `qr`, each badge carries a QR code for its own store
 * beneath it, from 768px only: on a phone you are already on the device you
 * would scan with.
 */
export default function AppDownloadLinks({
  priority = false,
  width = 168,
  qr,
}: {
  priority?: boolean;
  width?: number;
  qr?: { appStore: string; googlePlay: string; hint: string };
}) {
  const height = Math.round(width / 3);
  const play = Math.round(height * PLAY_RATIO);
  // Keep the pair on one line: on a narrow phone both shrink together to the
  // width available (viewport less the page gutters and the gap).
  const fit = `min(${height}px, calc((100vw - 54px) / ${ROW.toFixed(3)}))`;
  const stores = [
    {
      href: APP_STORE_URL,
      badge: "/images/app-store-badge.svg",
      alt: "Download on the App Store",
      width,
      ratio: "3 / 1",
      code: "/images/qr-app-store.svg",
      codeAlt: qr?.appStore,
    },
    {
      href: PLAY_STORE_URL,
      badge: "/images/google-play-badge.svg",
      alt: "Get it on Google Play",
      width: play,
      ratio: "180 / 53.333",
      code: "/images/qr-google-play.svg",
      codeAlt: qr?.googlePlay,
    },
  ];

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap items-start gap-1.5 sm:gap-3">
        {stores.map((store) => (
          <div key={store.href} className="flex shrink-0 flex-col items-start gap-3">
            <a href={store.href} target="_blank" rel="noopener noreferrer" className="x-store-badge">
              <Image
                src={store.badge}
                alt={store.alt}
                width={store.width}
                height={height}
                style={{ width: "auto", height: fit, aspectRatio: store.ratio }}
                priority={priority}
              />
            </a>
            {qr && (
              <Image
                src={store.code}
                alt={store.codeAlt ?? ""}
                width={88}
                height={88}
                unoptimized
                className="hidden size-[88px] rounded-[12px] border x-hairline bg-white p-1.5 md:block"
              />
            )}
          </div>
        ))}
      </div>
      {qr && <p className="hidden t-data text-xtertiary md:block">{qr.hint}</p>}
    </div>
  );
}
