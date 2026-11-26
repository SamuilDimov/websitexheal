import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import ComplianceStrip from "@/components/sections/ComplianceStrip";
import ProHeroLaptop from "@/components/professionals/ProHeroLaptop";
import ProTour from "@/components/professionals/ProTour";

/** Where DeviceCanvas mounts the live model; the preloads use the same query. */
const LIVE_MEDIA = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

/**
 * The four screens and where the pointer goes on them, as fractions of the
 * screenshot (captured at 1728 x 1117, 26 Nov 2026). `entry` is the sidebar
 * item that opens the screen. In the walk, the client record is opened from
 * the open appointment's View client link and the patient dashboard from the
 * record's Vitals tab, so `fromPrevious` clicks those instead of going back to
 * the sidebar. `rest` is where the pointer settles to look at the screen.
 * Recapturing the screens means re-measuring these.
 */
const SCREENS = [
  { file: "analytics", key: "Analytics", entry: { x: 0.0286, y: 0.1397 }, rest: { x: 0.3034, y: 0.3741 } },
  { file: "appointments", key: "Appointments", entry: { x: 0.0286, y: 0.197 }, rest: { x: 0.62, y: 0.42 } },
  {
    file: "client-profile",
    key: "ClientProfile",
    entry: { x: 0.0286, y: 0.2543 },
    fromPrevious: { x: 0.7067, y: 0.2292 },
    rest: { x: 0.5917, y: 0.17 },
  },
  {
    file: "patient-dashboard",
    key: "PatientDashboard",
    entry: { x: 0.0286, y: 0.2543 },
    fromPrevious: { x: 0.3576, y: 0.0349 },
    rest: { x: 0.45, y: 0.45 },
  },
];

/**
 * Professionals hero.
 *
 * Laid out the way the consumer hero is: copy and the ask on the left, the
 * device on the right. It was centred with the machine underneath until
 * Samuil asked for the two to match — one company, one hero shape, and the
 * switch between them should change the audience, not the furniture.
 *
 * The device is a laptop rather than a phone because the thing being sold is
 * a screen somebody sits in front of all day, and the screen on it is the
 * real workspace — Analytics, Appointments, a client record and the patient
 * dashboard take turns on it (see ProHeroLaptop). It runs the same live 3D
 * pipeline as the phone (`laptop.glb` -> `DeviceModel`) for one reason: a
 * laptop's gesture is the
 * lid, and a CSS bezel around a screenshot cannot open. The `open` entrance
 * brings it up shut from below with the consumer hero's turn and speed, and
 * swings the lid up on the way.
 *
 * The columns are 6/6 rather than the consumer hero's 7/5. A phone is
 * portrait and takes the narrow half happily; a laptop in that slot is a
 * postage stamp.
 */
export default function ProHero() {
  const t = useTranslations("Pro");

  return (
    <section id="pro-hero" className="pro-hero relative overflow-hidden pt-[72px]">
      <div className="x-container relative">
        {/* Three items rather than two columns, for the reason the consumer
            hero gives: stacked on a phone the DOM order is what runs, and
            heading -> device -> ask puts the machine between the claim and
            the button instead of after it. On md the two text blocks go back
            into one column by row and the device spans both rows on the
            right. Rows are pinned `auto 1fr` because a row-spanning item
            otherwise shares its height across the rows it spans and pushes
            the buttons halfway down the column. */}
        <div className="grid gap-10 pt-14 md:grid-cols-12 md:grid-rows-[auto_1fr] md:gap-x-8 md:gap-y-6 md:pt-24">
          <div className="flex flex-col items-start gap-5 md:col-span-6 md:col-start-1 md:row-start-1">
            <h1 className="t-display1 text-xprimary max-w-[15ch]">
              {t("heroHeading")}
            </h1>
            <p className="t-lead text-xsecondary max-w-[46ch]">{t("heroLead")}</p>
          </div>

          {/* The live laptop only runs where DeviceCanvas mounts it, so the
              model and first screen are fetched early under the same query
              and never on a phone. React hoists these into the head. */}
          <link rel="preload" href="/models/laptop.glb" as="fetch" crossOrigin="anonymous" fetchPriority="high" media={LIVE_MEDIA} />
          <link rel="preload" href={`/images/professionals/screen-${SCREENS[0].file}.webp`} as="image" crossOrigin="anonymous" media={LIVE_MEDIA} />
          <div className="relative flex items-center md:col-span-6 md:col-start-7 md:row-span-2 md:row-start-1">
            <ProHeroLaptop
              poster="/images/professionals/laptop-poster.webp"
              posterDark="/images/professionals/laptop-poster-dark.webp"
              label={t("heroScreensLabel")}
              screens={SCREENS.map(({ file, key, ...points }) => ({
                ...points,
                src: `/images/professionals/screen-${file}.webp`,
                darkSrc: `/images/professionals/screen-${file}-dark.webp`,
                label: t(`heroScreen${key}Label`),
                alt: t(`heroScreen${key}Alt`),
              }))}
            />
          </div>

          <div className="flex flex-col items-start gap-6 pb-2 md:col-span-6 md:col-start-1 md:row-start-2 md:self-start md:pb-16">
            <div className="flex flex-wrap items-center gap-3">
              <Link href="#book-demo" className="x-btn x-btn--primary" data-magnetic>
                <span data-magnetic-inner>{t("heroCta")}</span>
              </Link>
              <ProTour label={t("heroTourLabel")} open={t("heroTour")} close={t("heroTourClose")} />
            </div>

            <p className="t-caption text-xtertiary max-w-[46ch] whitespace-pre-line">{t("heroNote")}</p>
            <ComplianceStrip compact />
          </div>
        </div>
      </div>
    </section>
  );
}
