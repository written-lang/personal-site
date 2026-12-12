"use client";

import { useEffect, useState } from "react";
import { trpc } from "@/trpc/client";
import { isConfiguredProfileValue } from "@/lib/isConfiguredProfileValue";

export function ProfileSection() {
  const utils = trpc.useUtils();
  const { data, isLoading } = trpc.profile.get.useQuery();
  const update = trpc.profile.update.useMutation({
    onSuccess: () => utils.profile.get.invalidate(),
  });

  const [form, setForm] = useState<any>(null);

  useEffect(() => {
    if (data) {
      setForm({
        ...data,
        email: isConfiguredProfileValue(data.email) ? data.email : "",
        phone: data.phone || "",
        whatsapp: data.whatsapp || "",
        github: isConfiguredProfileValue(data.github) ? data.github : "",
        githubHandle: isConfiguredProfileValue(data.githubHandle) ? data.githubHandle : "",
        linkedin: isConfiguredProfileValue(data.linkedin) ? data.linkedin : "",
        xUrl: isConfiguredProfileValue(data.xUrl) ? data.xUrl : "",
        instagramUrl: isConfiguredProfileValue(data.instagramUrl) ? data.instagramUrl : "",
      });
    }
  }, [data]);

  if (isLoading || !form) return <p className="mono">Loading…</p>;

  function set(key: string, value: string) {
    setForm((f: any) => ({ ...f, [key]: value }));
  }

  return (
    <div className="admin-card">
      <h3>Hero & contact</h3>
      <div className="field">
        <label>Eyebrow</label>
        <input value={form.eyebrow} onChange={(e) => set("eyebrow", e.target.value)} />
      </div>
      <div className="field">
        <label>Title</label>
        <input value={form.title} onChange={(e) => set("title", e.target.value)} />
      </div>
      <div className="field">
        <label>Lede</label>
        <textarea value={form.lede} onChange={(e) => set("lede", e.target.value)} />
      </div>
      <div className="field">
        <label>Primary button label</label>
        <input value={form.ctaPrimaryLabel} onChange={(e) => set("ctaPrimaryLabel", e.target.value)} />
      </div>
      <div className="field">
        <label>Primary button link</label>
        <input value={form.ctaPrimaryHref} onChange={(e) => set("ctaPrimaryHref", e.target.value)} />
      </div>
      <div className="field">
        <label>Secondary button label</label>
        <input value={form.ctaSecondaryLabel} onChange={(e) => set("ctaSecondaryLabel", e.target.value)} />
      </div>
      <div className="field">
        <label>Secondary button link</label>
        <input value={form.ctaSecondaryHref} onChange={(e) => set("ctaSecondaryHref", e.target.value)} />
      </div>
      <div className="field">
        <label>Email (optional)</label>
        <input value={form.email} onChange={(e) => set("email", e.target.value)} />
      </div>
      <div className="field">
        <label>Phone (optional)</label>
        <input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
      </div>
      <div className="field">
        <label>WhatsApp number (optional; include country code)</label>
        <input type="tel" value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} />
      </div>
      <div className="field">
        <label>GitHub URL (optional)</label>
        <input value={form.github} onChange={(e) => set("github", e.target.value)} />
      </div>
      <div className="field">
        <label>GitHub username (powers the &quot;recent on GitHub&quot; widget)</label>
        <input value={form.githubHandle} onChange={(e) => set("githubHandle", e.target.value)} />
      </div>
      <div className="field">
        <label>LinkedIn URL (optional)</label>
        <input value={form.linkedin} onChange={(e) => set("linkedin", e.target.value)} />
      </div>
      <div className="field">
        <label>X profile URL (optional)</label>
        <input type="url" value={form.xUrl} onChange={(e) => set("xUrl", e.target.value)} />
      </div>
      <div className="field">
        <label>Instagram profile URL (optional)</label>
        <input type="url" value={form.instagramUrl} onChange={(e) => set("instagramUrl", e.target.value)} />
      </div>
      <div className="field">
        <label>Résumé URL (e.g. /resume.pdf, or a link to a hosted PDF)</label>
        <input value={form.resumeUrl} onChange={(e) => set("resumeUrl", e.target.value)} />
      </div>
      <div className="field">
        <label>Social preview image URL (shown when the site is shared as a link — optional)</label>
        <input value={form.ogImageUrl} onChange={(e) => set("ogImageUrl", e.target.value)} />
      </div>
      <div className="row-actions">
        <button
          className="btn primary"
          disabled={update.isLoading}
          onClick={() =>
            update.mutate({
              eyebrow: form.eyebrow,
              title: form.title,
              lede: form.lede,
              ctaPrimaryLabel: form.ctaPrimaryLabel,
              ctaPrimaryHref: form.ctaPrimaryHref,
              ctaSecondaryLabel: form.ctaSecondaryLabel,
              ctaSecondaryHref: form.ctaSecondaryHref,
              email: form.email,
              phone: form.phone,
              whatsapp: form.whatsapp,
              github: form.github,
              githubHandle: form.githubHandle,
              linkedin: form.linkedin,
              xUrl: form.xUrl,
              instagramUrl: form.instagramUrl,
              resumeUrl: form.resumeUrl,
              ogImageUrl: form.ogImageUrl,
            })
          }
        >
          {update.isLoading ? "Saving…" : "Save changes"}
        </button>
      </div>
      {update.error && (
        <p className="mono" role="alert" style={{ color: "var(--error, #b42318)", marginTop: 8 }}>
          {update.error.message}
        </p>
      )}
      {update.isSuccess && <p className="mono" style={{ color: "var(--teal)", marginTop: 8 }}>Saved.</p>}
    </div>
  );
}
