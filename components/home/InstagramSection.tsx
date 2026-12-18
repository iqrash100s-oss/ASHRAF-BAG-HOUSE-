"use client";

/* Instagram / social proof grid — links to the brand profile. */
import Image from "next/image";
import { Heart } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { site } from "@/lib/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { InstagramIcon } from "@/components/ui/SocialIcons";

const POSTS = [
  { src: "/images/products/heritage-tote.jpg", alt: "Ashraf Heritage Tote" },
  { src: "/images/products/quilted-shoulder.jpg", alt: "Noor Quilted Shoulder Bag" },
  { src: "/images/products/campus-backpack.jpg", alt: "Campus Canvas Backpack" },
  { src: "/images/products/wayfarer-duffel.jpg", alt: "Wayfarer Travel Duffel" },
  { src: "/images/products/nomad-crossbody.jpg", alt: "Nomad Crossbody Sling" },
  { src: "/images/products/trek-backpack.jpg", alt: "Trek Daypack" },
];

export function InstagramSection() {
  const { t } = useSettings();
  const ig = t.sections.instagram;

  return (
    <section id="instagram" className="scroll-mt-28 bg-surface py-16 lg:py-24">
      <div className="container-site">
        <Reveal>
          <SectionHeading
            eyebrow={ig.eyebrow}
            title={ig.title}
            subtitle={ig.subtitle}
            action={
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-6 text-sm font-semibold text-foreground transition hover:border-gold hover:text-gold"
              >
                <InstagramIcon className="h-4 w-4" />
                {ig.follow}
              </a>
            }
          />
        </Reveal>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {POSTS.map((post, i) => (
            <Reveal key={post.src} delay={i * 60}>
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${ig.postAlt} — ${post.alt}`}
                className="group relative block aspect-square overflow-hidden rounded-xl"
              >
                <Image
                  src={post.src}
                  alt={`${ig.postAlt} — ${post.alt}`}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                  <InstagramIcon className="h-7 w-7 text-white" />
                  <Heart className="absolute bottom-3 end-3 h-4 w-4 text-white/90" />
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
