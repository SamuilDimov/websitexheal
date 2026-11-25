"use client";

import { useEffect, useRef, useState } from "react";
import ThemedScreen from "@/components/ui/ThemedScreen";
import { useTranslations } from "next-intl";
import PhoneFrame from "@/components/ui/PhoneFrame";
import DeviceCanvas from "@/components/ui/DeviceCanvas";
import ScrollReveal from "@/components/ui/ScrollReveal";
import WorkflowStepHeading from "@/components/ui/WorkflowStepHeading";

const SCREENS = [
  {
    src: "/images/screenshots/app-timeline.webp",
    darkSrc: "/images/screenshots/app-timeline-dark.webp",
    width: 1206,
    height: 2622,
  },
  {
    src: "/images/screenshots/app-awareness.webp",
    darkSrc: "/images/screenshots/app-awareness-dark.webp",
    width: 1206,
    height: 2622,
  },
  {
    src: "/images/screenshots/app-doctor-ready.webp",
    darkSrc: "/images/screenshots/app-doctor-ready-dark.webp",
    width: 1206,
    height: 2622,
  },
] as const;

/**
 * How xHeal works: three steps scroll past a pinned phone whose screen
 * crossfades to the active step. The pin is CSS `position: sticky`, the
 * active step comes from an IntersectionObserver on a band around the
 * viewport centre, so there is nothing to tear down and reduced-motion
 * simply gets no crossfade. Under 768 px each step carries its own screen.
 */
export default function HowItWorksSection() {
  const t = useTranslations("HowItWorks");
  const [active, setActive] = useState(0);
  const stepRefs = useRef<Array<HTMLLIElement | null>>([]);

  const steps = [1, 2, 3].map((n, index) => ({
    title: t(`step${n}Heading`),
    text: t(`step${n}Text`),
    alt: t(`step${n}Alt`),
    screen: SCREENS[index],
  }));

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const nodes = stepRefs.current.filter(Boolean) as HTMLLIElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const index = Number((entry.target as HTMLElement).dataset.step);
            if (!Number.isNaN(index)) setActive(index);
          }
        }
      },
      // A 20 % band around the viewport centre decides the active step.
      { rootMargin: "-40% 0px -40% 0px", threshold: 0 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <section aria-labelledby="how-heading" className="bg-xbg">
      <div className="x-container x-section">
        <ScrollReveal>
          <div className="flex flex-col gap-4">
            <h2 id="how-heading" className="t-display2 text-xprimary max-w-[18ch]">
              {t("title")}
            </h2>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid gap-12 md:mt-16 md:grid-cols-12 md:gap-8">
          <ol role="list" className="flex flex-col md:col-span-6 lg:col-span-6">
            {steps.map((step, index) => (
              <li
                key={step.title}
                data-step={index}
                ref={(node) => {
                  stepRefs.current[index] = node;
                }}
                className="how-step flex flex-col gap-5 border-t x-hairline py-10 md:min-h-[56vh] md:justify-center md:py-14"
                data-active={active === index ? "true" : "false"}
              >
                <WorkflowStepHeading title={step.title} text={step.text} />

                {/* Mobile: each step carries its own screen */}
                <div className="mt-4 md:hidden">
                  <PhoneFrame
                    className="mx-auto w-[52%] max-w-[220px]"
                    aspectRatio={`${step.screen.width} / ${step.screen.height}`}
                    tilt
                    chrome
                  >
                    <ThemedScreen
                      src={step.screen.src}
                      darkSrc={step.screen.darkSrc}
                      alt={step.alt}
                      width={step.screen.width}
                      height={step.screen.height}
                      sizes="62vw"
                      className="h-full w-full object-cover"
                    />
                  </PhoneFrame>
                </div>
              </li>
            ))}
          </ol>

          {/* Desktop: pinned phone, live. The step change swaps the screen
              texture on the same device rather than crossfading two flat
              images, so the phone stays one object through the section. */}
          <div className="hidden md:col-span-6 md:flex md:items-start md:justify-center lg:col-span-5 lg:col-start-8">
            <div className="how-device">
              <DeviceCanvas
                screen={steps[active].screen.src}
                screenDark={steps[active].screen.darkSrc}
                alt={steps[active].alt}
                posterContent={
                  <div role="img" aria-label={steps[active].alt} className="flex h-full items-center justify-center">
                    {/* Match the 90% model fill, including the frame asset's 3% transparent margin. */}
                    <PhoneFrame chrome className="h-[92.7%]">
                      <ThemedScreen
                        src={steps[active].screen.src}
                        darkSrc={steps[active].screen.darkSrc}
                        alt=""
                        width={steps[active].screen.width}
                        height={steps[active].screen.height}
                        sizes="(max-width: 1023px) 24vw, 250px"
                        className="h-full w-full object-cover"
                      />
                    </PhoneFrame>
                  </div>
                }
                entrance="none"
                parallax={0}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
