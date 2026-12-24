import type { SocialMediaLink } from "@/db/schema/inbox";

export const socialLogos: Record<string, React.ReactNode> = {
  instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="2" width="20" height="20" rx="5.5" />
      <circle cx="12" cy="12" r="4.6" />
      <circle cx="17.4" cy="6.6" r="1.2" fill="currentColor" stroke="none" />
    </g>
  ),
  linkedin: (
    <path
      fill="currentColor"
      d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
    />
  ),
};

/** Logo-only links. The name stays available to assistive technology, and platforms without a logo show it. */
export function SocialLinks({ links }: { links: SocialMediaLink[] }) {
  if (links.length === 0) return null;
  return (
    <ul className="social-links">
      {links.map(({ platform, label, url }, i) => {
        const logo = socialLogos[platform.trim().toLowerCase()];
        return (
          <li key={`${platform}-${i}`}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${platform}: ${label}`}
              title={`${platform}: ${label}`}
            >
              {logo ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {logo}
                </svg>
              ) : (
                platform
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
