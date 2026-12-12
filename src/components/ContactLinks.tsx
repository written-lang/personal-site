import { isConfiguredProfileValue } from "@/lib/isConfiguredProfileValue";
import { getPhoneHref, getWhatsAppHref } from "@/lib/contactLinks";

type ContactProfile = {
  email: string;
  phone: string;
  whatsapp: string;
  github: string;
  linkedin: string;
  xUrl: string;
  instagramUrl: string;
};

export function ContactLinks({ profile }: { profile: ContactProfile }) {
  const links: { label: string; href: string; external: boolean }[] = [];
  const whatsappHref = getWhatsAppHref(profile.whatsapp);
  const phoneHref = getPhoneHref(profile.phone);

  if (isConfiguredProfileValue(profile.whatsapp) && whatsappHref) {
    links.push({ label: "WhatsApp", href: whatsappHref, external: true });
  }
  if (isConfiguredProfileValue(profile.email)) {
    links.push({ label: "Email", href: `mailto:${profile.email}`, external: false });
  }
  if (isConfiguredProfileValue(profile.phone) && phoneHref) {
    links.push({ label: "Call", href: phoneHref, external: false });
  }
  if (isConfiguredProfileValue(profile.github)) {
    links.push({ label: "GitHub", href: profile.github, external: true });
  }
  if (isConfiguredProfileValue(profile.linkedin)) {
    links.push({ label: "LinkedIn", href: profile.linkedin, external: true });
  }
  if (isConfiguredProfileValue(profile.xUrl)) {
    links.push({ label: "X", href: profile.xUrl, external: true });
  }
  if (isConfiguredProfileValue(profile.instagramUrl)) {
    links.push({ label: "Instagram", href: profile.instagramUrl, external: true });
  }

  if (links.length === 0) return null;

  return (
    <div className="contact-links" role="group" aria-label="Contact and social links">
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target={link.external ? "_blank" : undefined}
          rel={link.external ? "noopener noreferrer" : undefined}
        >
          {link.label} <span aria-hidden="true">↗</span>
        </a>
      ))}
    </div>
  );
}
