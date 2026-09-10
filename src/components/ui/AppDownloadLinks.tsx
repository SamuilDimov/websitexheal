import Image from "next/image";
import { APP_STORE_URL } from "@/lib/site";

export default function AppDownloadLinks({
  priority = false,
  width = 168,
}: {
  priority?: boolean;
  width?: number;
}) {
  const height = Math.round(width / 3);

  return (
    <div className="flex flex-wrap items-start gap-1.5 sm:gap-3">
      <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="x-store-badge shrink-0">
        <Image
          src="/images/app-store-badge.svg"
          alt="Download on the App Store"
          width={width}
          height={height}
          style={{ width, height: "auto", aspectRatio: "3 / 1" }}
          priority={priority}
        />
      </a>
      <Image
        data-android-coming-soon
        src="/images/google-play-coming-soon.png"
        alt="Google Play for Android, coming soon"
        width={width}
        height={height}
        style={{ width, height: "auto", aspectRatio: "3 / 1" }}
        className="shrink-0"
        priority={priority}
      />
    </div>
  );
}
