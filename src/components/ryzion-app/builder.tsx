import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Layout } from "./shell";
import {
  Type, Image as ImageIcon, Square, Columns, Sparkles, Undo2, Redo2, Save, Globe, Monitor, Tablet, Smartphone,
  MousePointer2, Layers, Palette, Plus, Play, Search, History, Loader2, Check, FileText,
} from "lucide-react";
import {
  listBuilderData, createSite, saveSite, listVersions, restoreVersion, publishSite, generateAiCopy,
} from "@/lib/builder.functions";

type Section = { type: string; variant?: string; props?: Record<string, any> };
type Content = { sections: Section[] };

const blockKinds: { icon: any; label: string; type: string }[] = [
  { icon: Type, label: "Heading", type: "heading" },
  { icon: Type, label: "Text", type: "text" },
  { icon: ImageIcon, label: "Image", type: "image" },
  { icon: Columns, label: "Columns", type: "columns" },
  { icon: Square, label: "Card", type: "card" },
  { icon: Play, label: "Video", type: "video" },
];

const tones = ["romantic", "modern", "minimal", "playful", "traditional"] as const;

export function BuilderPage() {
  const list = useServerFn(listBuilderData);
  const create = useServerFn(createSite);
  const save = useServerFn(saveSite);
  const listV = useServerFn(listVersions);
  const restore = useServerFn(restoreVersion);
  const publish = useServerFn(publishSite);
  const aiCopy = useServerFn(generateAiCopy);
  const qc = useQueryClient();

  const [device, setDevice] = useState<"d" | "t" | "m">("d");
  const [activeSiteId, setActiveSiteId] = useState<string | null>(null);
  const [aiPrompt, setAiPrompt] = useState("Aarav & Sneha, Chennai, Dec 14 2026, blend of Tamil + North Indian traditions");
  const [aiTone, setAiTone] = useState<(typeof tones)[number]>("modern");
  const [showVersions, setShowVersions] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  const dataQ = useQuery({ queryKey: ["builder"], queryFn: () => list({ data: undefined as never }) });

  const activeSite = useMemo(
    () => dataQ.data?.sites.find((s: any) => s.id === activeSiteId) ?? dataQ.data?.sites[0] ?? null,
    [dataQ.data, activeSiteId],
  );

  // Local content buffer for undo/redo + autosave
  const [content, setContent] = useState<Content>({ sections: [] });
  const [title, setTitle] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDesc, setSeoDesc] = useState("");
  const historyRef = useRef<Content[]>([]);
  const futureRef = useRef<Content[]>([]);
  const skipHistory = useRef(false);

  useEffect(() => {
    if (!activeSite) return;
    setContent((activeSite.content as Content) ?? { sections: [] });
    setTitle(activeSite.title ?? "");
    setSeoTitle(activeSite.seo_title ?? "");
    setSeoDesc(activeSite.seo_description ?? "");
    historyRef.current = [];
    futureRef.current = [];
  }, [activeSite?.id]);

  const pushHistory = (next: Content) => {
    if (skipHistory.current) { skipHistory.current = false; return; }
    historyRef.current.push(content);
    if (historyRef.current.length > 100) historyRef.current.shift();
    futureRef.current = [];
    setContent(next);
  };

  const undo = () => {
    const prev = historyRef.current.pop();
    if (!prev) return;
    futureRef.current.push(content);
    skipHistory.current = true;
    setContent(prev);
  };
  const redo = () => {
    const next = futureRef.current.pop();
    if (!next) return;
    historyRef.current.push(content);
    skipHistory.current = true;
    setContent(next);
  };

  // Autosave (debounced 1200ms)
  const saveMut = useMutation({
    mutationFn: (v: { snapshot: boolean; label?: string }) =>
      save({ data: { siteId: activeSite!.id, content, title, seoTitle, seoDescription: seoDesc, snapshot: v.snapshot, label: v.label } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["builder"] }),
  });
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  useEffect(() => {
    if (!activeSite) return;
    const initial = JSON.stringify(activeSite.content ?? {}) === JSON.stringify(content)
      && activeSite.title === title && (activeSite.seo_title ?? "") === seoTitle
      && (activeSite.seo_description ?? "") === seoDesc;
    if (initial) return;
    const t = setTimeout(() => {
      saveMut.mutate({ snapshot: true, label: "autosave" }, { onSuccess: () => setSavedAt(new Date()) });
    }, 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, title, seoTitle, seoDesc, activeSite?.id]);

  const versionsQ = useQuery({
    queryKey: ["builder-versions", activeSite?.id],
    queryFn: () => listV({ data: { siteId: activeSite!.id } }),
    enabled: !!activeSite && showVersions,
  });

  const createMut = useMutation({
    mutationFn: (v: { slug: string; title: string; templateCode?: string }) => create({ data: v }),
    onSuccess: (site: any) => {
      qc.invalidateQueries({ queryKey: ["builder"] });
      setActiveSiteId(site.id);
    },
  });

  const publishMut = useMutation({
    mutationFn: (published: boolean) => publish({ data: { siteId: activeSite!.id, published } }),
    onSuccess: (s: any) => {
      qc.invalidateQueries({ queryKey: ["builder"] });
      setFlash(s.published ? "Published to " + s.slug + ".ryzion.site" : "Unpublished");
      setTimeout(() => setFlash(null), 2500);
    },
  });

  const aiMut = useMutation({
    mutationFn: () => aiCopy({ data: { siteId: activeSite?.id, prompt: aiPrompt, tone: aiTone } }),
    onSuccess: (o: any) => {
      pushHistory({
        sections: [
          { type: "hero", props: { headline: o.headline, subheadline: o.subheadline, cta: o.cta } },
          { type: "story", props: { body: o.story } },
          ...content.sections.filter((s) => s.type !== "hero" && s.type !== "story"),
        ],
      });
      if (!seoTitle) setSeoTitle(o.seo_title);
      if (!seoDesc) setSeoDesc(o.seo_description);
      setFlash("AI copy inserted · Cmd+Z to undo");
      setTimeout(() => setFlash(null), 3000);
    },
    onError: (e: any) => setFlash(String(e?.message ?? e).slice(0, 120)),
  });

  const insertBlock = (type: string) => pushHistory({ sections: [...content.sections, { type }] });

  // Keyboard shortcuts
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") { e.preventDefault(); if (activeSite) saveMut.mutate({ snapshot: true, label: "manual" }); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSite?.id, content]);

  const hero = (content.sections.find((s) => s.type === "hero")?.props ?? {}) as Record<string, any>;
  const story = (content.sections.find((s) => s.type === "story")?.props ?? {}) as Record<string, any>;

  // Reference-style hero: split "A & B" headline into two names + joiner
  const rawHead: string = hero.headline ?? title ?? "Asha & Rohan";
  const parts = rawHead.split(/\s*&\s*|\s+and\s+/i);
  const nameA = hero.nameA ?? parts[0] ?? "Asha";
  const nameB = hero.nameB ?? parts[1] ?? "Rohan";
  const joiner = hero.joiner ?? "&";
  const eyebrow = hero.eyebrow ?? "Together with their families";
  const tagline = hero.subheadline ?? hero.tagline ?? "Two families, one celebration";
  const dateLabel = hero.dateLabel ?? "Thursday, 20 August 2026";
  const venueLine = hero.venueLine ?? "The Leela Palace, Bengaluru";
  const ctaLabel = hero.cta ?? "RSVP now";
  const hashtag = hero.hashtag ?? `#${nameA}Weds${nameB}`.replace(/\s+/g, "");

  // Live countdown to wedding_date if parseable, else 41d shell
  const target = useMemo(() => {
    const s = hero.weddingDate ?? (activeSite as any)?.wedding_date ?? "2026-08-20T18:00:00";
    const d = new Date(s);
    return isNaN(d.getTime()) ? new Date(Date.now() + 41 * 864e5) : d;
  }, [hero.weddingDate, (activeSite as any)?.wedding_date]);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  const diff = Math.max(0, target.getTime() - now);
  const dd = Math.floor(diff / 864e5);
  const hh = Math.floor((diff % 864e5) / 36e5);
  const mm = Math.floor((diff % 36e5) / 6e4);
  const ss = Math.floor((diff % 6e4) / 1e3);

  if (dataQ.isLoading) {
    return <Layout activePath="/app/builder" breadcrumb={["Studio", "Website Builder"]}>
      <div className="flex items-center justify-center py-24 text-white/40"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Loading…</div>
    </Layout>;
  }

  if (!activeSite) {
    return <Layout activePath="/app/builder" breadcrumb={["Studio", "Website Builder"]}>
      <NewSiteEmpty templates={dataQ.data?.templates ?? []} onCreate={(v) => createMut.mutate(v)} pending={createMut.isPending} />
    </Layout>;
  }

  return (
    <Layout activePath="/app/builder" breadcrumb={["Studio", "Website Builder", activeSite.title]}>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <select
            value={activeSite.id}
            onChange={(e) => setActiveSiteId(e.target.value)}
            className="rounded-xl border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-xs text-white/80"
          >
            {dataQ.data?.sites.map((s: any) => <option key={s.id} value={s.id} className="bg-black">{s.title}</option>)}
          </select>
          <div>
            <input
              value={title} onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-transparent text-2xl font-semibold tracking-tight focus:outline-none"
            />
            <p className="mt-0.5 text-xs text-white/50">
              {activeSite.slug}.ryzion.site · {savedAt ? <>Saved {savedAt.toLocaleTimeString()}</> : saveMut.isPending ? "Saving…" : "All changes saved"}
              {activeSite.published && <span className="ml-2 rounded-full bg-emerald-400/15 px-1.5 py-0.5 text-[10px] text-emerald-300">Live</span>}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {flash && <span className="rounded-lg border border-[var(--op-brand)]/30 bg-[var(--op-brand)]/10 px-3 py-1.5 text-[11px] text-[#a8bcff]">{flash}</span>}
          <div className="flex items-center gap-1 rounded-xl border border-[var(--op-line-strong)] bg-white/5 p-1">
            <button onClick={undo} disabled={!historyRef.current.length} className="rounded-lg p-1.5 text-white/60 hover:text-white disabled:opacity-30"><Undo2 className="h-4 w-4" /></button>
            <button onClick={redo} disabled={!futureRef.current.length} className="rounded-lg p-1.5 text-white/60 hover:text-white disabled:opacity-30"><Redo2 className="h-4 w-4" /></button>
            <div className="mx-1 h-4 w-px bg-white/10" />
            <button onClick={() => setDevice("d")} className={`rounded-lg p-1.5 ${device === "d" ? "bg-white text-black" : "text-white/60"}`}><Monitor className="h-4 w-4" /></button>
            <button onClick={() => setDevice("t")} className={`rounded-lg p-1.5 ${device === "t" ? "bg-white text-black" : "text-white/60"}`}><Tablet className="h-4 w-4" /></button>
            <button onClick={() => setDevice("m")} className={`rounded-lg p-1.5 ${device === "m" ? "bg-white text-black" : "text-white/60"}`}><Smartphone className="h-4 w-4" /></button>
          </div>
          <button onClick={() => setShowVersions(v => !v)} className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-xs"><History className="h-3.5 w-3.5" />History</button>
          <button onClick={() => saveMut.mutate({ snapshot: true, label: "manual" })} className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--op-line-strong)] bg-white/5 px-3 py-2 text-xs">
            {saveMut.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}Save
          </button>
          <button onClick={() => publishMut.mutate(!activeSite.published)} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-medium text-black">
            <Globe className="h-3.5 w-3.5" />{activeSite.published ? "Unpublish" : "Publish"}
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[220px_1fr_280px]">
        {/* Left */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-4 backdrop-blur-xl">
            <div className="mb-3 text-[11px] uppercase tracking-widest text-white/40">Blocks</div>
            <div className="grid grid-cols-2 gap-2">
              {blockKinds.map((b) => (
                <button key={b.label} onClick={() => insertBlock(b.type)} className="flex flex-col items-center gap-1.5 rounded-xl border border-white/5 bg-white/[0.02] p-3 text-[11px] text-white/70 transition hover:border-[var(--op-brand)]/40 hover:bg-[var(--op-brand)]/5">
                  <b.icon className="h-4 w-4" />{b.label}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-4 backdrop-blur-xl">
            <div className="mb-3 text-[11px] uppercase tracking-widest text-white/40">Templates</div>
            <div className="space-y-2">
              {dataQ.data?.templates.map((t: any) => (
                <button key={t.code} onClick={() => pushHistory({ sections: t.sections })} className="flex w-full items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-2 text-left transition hover:border-white/20">
                  <div className={`h-10 w-14 rounded-lg bg-gradient-to-br ${t.tint}`} />
                  <div>
                    <div className="text-xs font-medium">{t.name}</div>
                    <div className="text-[10px] text-white/40">{(t.sections?.length ?? 0)} sections</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center */}
        <div className="relative overflow-hidden rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.02] p-4 backdrop-blur-xl">
          <div className="mb-3 flex items-center justify-between text-[11px] text-white/40">
            <span className="inline-flex items-center gap-1.5"><MousePointer2 className="h-3.5 w-3.5" />{content.sections.length} sections</span>
            <span>{device === "m" ? "375" : device === "t" ? "768" : "1440"} × auto</span>
          </div>
          <motion.div layout className={`mx-auto overflow-hidden rounded-2xl border border-black/5 shadow-2xl ${device === "m" ? "max-w-[320px]" : device === "t" ? "max-w-[640px]" : "max-w-full"}`}>
            {/* Hero — eternal-invite reference aesthetic: cream canvas + floating pastel blobs */}
            <div className="relative overflow-hidden bg-[#fbf7f2] text-[#1a1730]" style={{ minHeight: device === "m" ? 520 : 640 }}>
              {/* soft pastel blobs */}
              <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#ffe9c9] opacity-70 blur-3xl" />
              <div className="pointer-events-none absolute -right-24 top-16 h-96 w-96 rounded-full bg-[#ffd9e0] opacity-60 blur-3xl" />
              <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-[#e7dcff] opacity-50 blur-3xl" />
              {/* confetti dots */}
              {[
                ["left-[8%] top-[14%] bg-[#f5c37a]", 8],
                ["left-[22%] top-[8%] bg-[#f4a6b6]", 6],
                ["right-[16%] top-[10%] bg-[#f4c86a]", 7],
                ["right-[8%] top-[26%] bg-[#f6b3c3]", 10],
                ["left-[14%] bottom-[22%] bg-[#f7d281]", 6],
                ["right-[20%] bottom-[14%] bg-[#efd0da]", 8],
                ["left-[46%] top-[18%] bg-[#f2c1cf]", 5],
                ["right-[34%] bottom-[8%] bg-[#f5d089]", 7],
              ].map(([cls, sz], i) => (
                <span key={i} className={`absolute rounded-full ${cls} opacity-80`} style={{ width: sz as number, height: sz as number }} />
              ))}

              <div className="relative flex flex-col items-center justify-center px-6 py-16 text-center">
                <div className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#1a1730]/55">{eyebrow}</div>
                <h2 className="mt-6 flex flex-wrap items-baseline justify-center gap-x-4 font-normal leading-[0.95]"
                    style={{ fontFamily: "'Instrument Serif', serif", fontSize: device === "m" ? 56 : 96 }}>
                  <span>{nameA}</span>
                  <span className="italic text-[#c99a3d]">{joiner}</span>
                  <span>{nameB}</span>
                </h2>
                <p className="mt-4 italic text-[#1a1730]/60" style={{ fontFamily: "'Instrument Serif', serif", fontSize: device === "m" ? 15 : 18 }}>
                  {tagline}
                </p>

                <div className="mt-8 text-[11px] font-medium uppercase tracking-[0.28em] text-[#1a1730]/75">{dateLabel}</div>
                <div className="mt-1 text-[13px] text-[#1a1730]/55">{venueLine}</div>

                {/* Countdown */}
                <div className="mt-8 grid grid-cols-4 gap-2 sm:gap-3">
                  {[
                    { n: dd, l: "Days" },
                    { n: hh, l: "Hours" },
                    { n: mm, l: "Minutes" },
                    { n: ss, l: "Seconds" },
                  ].map((b) => (
                    <div key={b.l} className="min-w-[64px] rounded-xl bg-white/90 px-3 py-3 shadow-sm ring-1 ring-black/[0.04]">
                      <div className="font-normal text-[#1a1730]" style={{ fontFamily: "'Instrument Serif', serif", fontSize: device === "m" ? 26 : 34 }}>
                        {String(b.n).padStart(2, "0")}
                      </div>
                      <div className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.22em] text-[#1a1730]/55">{b.l}</div>
                    </div>
                  ))}
                </div>

                {/* CTAs */}
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <button className="inline-flex items-center gap-2 rounded-full bg-[#c99a3d] px-5 py-2.5 text-[13px] font-medium text-white shadow-sm hover:bg-[#b6862e]">
                    <span className="text-base leading-none">♡</span>{ctaLabel}
                  </button>
                  <button className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13px] font-medium text-[#1a1730] shadow-sm ring-1 ring-black/[0.06] hover:bg-black/[0.03]">
                    <span>🗓</span>View schedule
                  </button>
                </div>

                <div className="mt-10 text-[12px] font-medium tracking-wider text-[#c99a3d]">{hashtag}</div>
              </div>
            </div>

            {(story as any).body && (
              <div className="border-t border-black/5 bg-white px-8 py-10 text-center text-sm leading-relaxed text-black/70" style={{ fontFamily: "'Instrument Serif', serif" }}>
                {(story as any).body}
              </div>
            )}
          </motion.div>

        </div>

        {/* Right */}
        <div className="space-y-4">
          {showVersions ? (
            <div className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-4 backdrop-blur-xl">
              <div className="mb-3 flex items-center justify-between text-[11px] uppercase tracking-widest text-white/40">
                <span className="inline-flex items-center gap-1.5"><History className="h-3 w-3" />Versions</span>
                <button onClick={() => setShowVersions(false)} className="text-white/40 hover:text-white">×</button>
              </div>
              <div className="space-y-1 text-xs">
                {(versionsQ.data ?? []).map((v: any) => (
                  <button
                    key={v.id}
                    onClick={async () => {
                      await restore({ data: { versionId: v.id } });
                      qc.invalidateQueries({ queryKey: ["builder"] });
                      setFlash("Restored version");
                      setTimeout(() => setFlash(null), 2000);
                    }}
                    className="flex w-full items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-2 py-1.5 text-left hover:border-white/20"
                  >
                    <span className="text-white/70">{v.label}</span>
                    <span className="text-[10px] text-white/40">{new Date(v.created_at).toLocaleTimeString()}</span>
                  </button>
                ))}
                {versionsQ.data?.length === 0 && <div className="text-white/40">No versions yet.</div>}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-4 backdrop-blur-xl">
              <div className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-widest text-white/40"><Layers className="h-3 w-3" />Layers</div>
              <div className="space-y-1 text-xs">
                {content.sections.map((s, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg px-2 py-1.5 text-white/60 hover:bg-white/5">
                    <span className="capitalize">{s.type}</span>
                    <button
                      onClick={() => pushHistory({ sections: content.sections.filter((_, j) => j !== i) })}
                      className="text-[10px] text-white/30 hover:text-rose-300"
                    >remove</button>
                  </div>
                ))}
                {content.sections.length === 0 && <div className="text-white/40">Insert a block or apply a template.</div>}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-4 backdrop-blur-xl">
            <div className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-widest text-white/40"><Search className="h-3 w-3" />SEO</div>
            <div className="space-y-2 text-xs">
              <label className="block">
                <span className="text-white/40">Title <span className={seoTitle.length > 60 ? "text-rose-300" : ""}>({seoTitle.length}/60)</span></span>
                <input value={seoTitle} onChange={e => setSeoTitle(e.target.value)} placeholder="Aarav & Sneha · Dec 2026"
                  className="mt-1 w-full rounded-lg border border-[var(--op-line-strong)] bg-white/[0.02] px-2 py-1.5 focus:border-[var(--op-brand)]/40 focus:outline-none" />
              </label>
              <label className="block">
                <span className="text-white/40">Description <span className={seoDesc.length > 155 ? "text-rose-300" : ""}>({seoDesc.length}/155)</span></span>
                <textarea value={seoDesc} onChange={e => setSeoDesc(e.target.value)} rows={2}
                  className="mt-1 w-full resize-none rounded-lg border border-[var(--op-line-strong)] bg-white/[0.02] px-2 py-1.5 focus:border-[var(--op-brand)]/40 focus:outline-none" />
              </label>
              <div className="rounded-lg border border-white/5 bg-white/[0.02] p-2">
                <div className="text-[10px] text-white/40">Google preview</div>
                <div className="mt-1 truncate text-[11px] text-[#8ab4f8]">{seoTitle || title || "Your site title"}</div>
                <div className="text-[10px] text-emerald-400">{activeSite.slug}.ryzion.site</div>
                <div className="text-[10px] text-white/60">{seoDesc || "Your SEO description will appear here."}</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--op-brand)]/30 bg-[var(--op-brand)]/8 p-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium"><Sparkles className="h-3.5 w-3.5 text-[var(--op-brand)]" />AI Copy</div>
            <textarea value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} rows={3}
              className="mt-2 w-full resize-none rounded-lg border border-white/10 bg-black/20 px-2 py-1.5 text-[11px] leading-relaxed focus:border-[var(--op-brand)]/50 focus:outline-none" />
            <div className="mt-2 flex flex-wrap gap-1">
              {tones.map(t => (
                <button key={t} onClick={() => setAiTone(t)}
                  className={`rounded-md px-2 py-0.5 text-[10px] capitalize ${aiTone === t ? "bg-white text-black" : "border border-white/10 text-white/60"}`}>{t}</button>
              ))}
            </div>
            <button onClick={() => aiMut.mutate()} disabled={aiMut.isPending}
              className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-medium text-black disabled:opacity-60">
              {aiMut.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
              {aiMut.isPending ? "Generating…" : "Generate hero + story + SEO"}
            </button>
          </div>

          <div className="rounded-2xl border border-[var(--op-line-strong)] bg-white/[0.03] p-4 backdrop-blur-xl">
            <div className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-widest text-white/40"><Palette className="h-3 w-3" />Global styles</div>
            <div className="flex gap-1.5">
              {["bg-rose-300","bg-orange-200","bg-amber-100","bg-stone-900","bg-white"].map((c) => <div key={c} className={`h-6 w-6 rounded-md ${c} ring-1 ring-white/10`} />)}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function NewSiteEmpty({ templates, onCreate, pending }: { templates: any[]; onCreate: (v: { slug: string; title: string; templateCode?: string }) => void; pending: boolean }) {
  const [title, setTitle] = useState("Aarav & Sneha");
  const [slug, setSlug] = useState("aarav-sneha");
  const [tpl, setTpl] = useState<string | undefined>(templates[0]?.code);
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 flex items-center gap-2 text-xs text-white/50"><FileText className="h-3.5 w-3.5" />No sites yet — spin one up in 20 seconds.</div>
      <div className="rounded-3xl border border-[var(--op-line-strong)] bg-white/[0.03] p-8 backdrop-blur-xl">
        <h1 className="text-3xl font-semibold tracking-tight">New wedding site</h1>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="block text-xs">
            <span className="text-white/50">Title</span>
            <input value={title} onChange={e => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--op-line-strong)] bg-white/[0.02] px-3 py-2 focus:border-[var(--op-brand)]/40 focus:outline-none" />
          </label>
          <label className="block text-xs">
            <span className="text-white/50">Subdomain</span>
            <div className="mt-1 flex items-center rounded-lg border border-[var(--op-line-strong)] bg-white/[0.02] focus-within:border-[var(--op-brand)]/40">
              <input value={slug} onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                className="flex-1 bg-transparent px-3 py-2 focus:outline-none" />
              <span className="pr-3 text-white/40">.ryzion.site</span>
            </div>
          </label>
        </div>
        <div className="mt-6">
          <div className="mb-2 text-[11px] uppercase tracking-widest text-white/40">Starting template</div>
          <div className="grid gap-3 md:grid-cols-4">
            {templates.map((t: any) => (
              <button key={t.code} onClick={() => setTpl(t.code)}
                className={`overflow-hidden rounded-xl border p-2 text-left transition ${tpl === t.code ? "border-[var(--op-brand)]/60 bg-[var(--op-brand)]/5" : "border-[var(--op-line-strong)] bg-white/[0.02]"}`}>
                <div className={`h-16 rounded-lg bg-gradient-to-br ${t.tint}`} />
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span>{t.name}</span>
                  {tpl === t.code && <Check className="h-3.5 w-3.5 text-[var(--op-brand)]" />}
                </div>
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={() => onCreate({ title, slug, templateCode: tpl })}
          disabled={pending || !title || !slug}
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-medium text-black disabled:opacity-60"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}Create site
        </button>
      </div>
    </div>
  );
}
