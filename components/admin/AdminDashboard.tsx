"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import type { SiteMediaConfig, StorageStatusInfo } from "@/lib/media-types";
import {
  MediaPickerModal,
  type SelectedAssetResult,
} from "@/components/admin/MediaPickerModal";
import { ImageSlotCard } from "@/components/admin/ImageSlotCard";
import { CategoryGalleryEditor } from "@/components/admin/CategoryGalleryEditor";

type AdminSectionId =
  | "home"
  | "about"
  | "contact"
  | "portfolio-overview"
  | "categories"
  | "brand";

interface PickerState {
  open: boolean;
  title: string;
  onPick: ((asset: SelectedAssetResult) => void) | null;
}

export function AdminDashboard() {
  const [authState, setAuthState] = useState<
    "checking" | "unauthenticated" | "authenticated"
  >("checking");
  const [serverConfigured, setServerConfigured] = useState(true);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [savedConfig, setSavedConfig] = useState<SiteMediaConfig | null>(null);
  const [draftConfig, setDraftConfig] = useState<SiteMediaConfig | null>(null);
  const [storageInfo, setStorageInfo] = useState<StorageStatusInfo | null>(null);
  const [activeSection, setActiveSection] = useState<AdminSectionId>("home");
  const [selectedCategorySlug, setSelectedCategorySlug] =
    useState<string>("Architecture");

  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [picker, setPicker] = useState<PickerState>({
    open: false,
    title: "Select Image",
    onPick: null,
  });

  const loadConfig = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/media", { cache: "no-store" });
      if (res.status === 401) {
        setAuthState("unauthenticated");
        return;
      }
      if (!res.ok) throw new Error("Failed to load media configuration");
      const data = (await res.json()) as {
        config: SiteMediaConfig;
        storage?: StorageStatusInfo;
      };
      setSavedConfig(data.config);
      setDraftConfig(data.config);
      if (data.storage) setStorageInfo(data.storage);
      setAuthState("authenticated");
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to load data",
      });
    }
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch("/api/admin/login", { cache: "no-store" });
        const data = (await res.json()) as {
          authenticated: boolean;
          configured: boolean;
        };
        setServerConfigured(data.configured);
        if (data.authenticated) {
          await loadConfig();
        } else {
          setAuthState("unauthenticated");
        }
      } catch {
        setAuthState("unauthenticated");
      }
    };
    checkSession();
  }, [loadConfig]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        error?: string;
      };
      if (!res.ok || !data.authenticated) {
        throw new Error(data.error ?? "Login failed");
      }
      setPassword("");
      await loadConfig();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthState("unauthenticated");
    setSavedConfig(null);
    setDraftConfig(null);
  };

  const hasUnsavedChanges =
    savedConfig !== null &&
    draftConfig !== null &&
    JSON.stringify(savedConfig) !== JSON.stringify(draftConfig);

  const handleSave = async () => {
    if (!draftConfig) return;
    setSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/admin/media", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draftConfig),
      });
      const data = (await res.json()) as {
        config?: SiteMediaConfig;
        deletedAssetsCount?: number;
        storage?: StorageStatusInfo;
        error?: string;
      };
      if (!res.ok || !data.config) {
        throw new Error(data.error ?? "Failed to save changes");
      }
      setSavedConfig(data.config);
      setDraftConfig(data.config);
      if (data.storage) setStorageInfo(data.storage);
      const removedNote =
        data.deletedAssetsCount && data.deletedAssetsCount > 0
          ? ` Also deleted ${data.deletedAssetsCount} unused image(s) from storage.`
          : "";
      setStatusMessage({
        type: "success",
        text: `All changes saved and published to the live website.${removedNote}`,
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save changes",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (
      !window.confirm(
        "Reset all section images back to the original site defaults?"
      )
    ) {
      return;
    }
    setSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });
      const data = (await res.json()) as {
        config?: SiteMediaConfig;
        deletedAssetsCount?: number;
        storage?: StorageStatusInfo;
        error?: string;
      };
      if (!res.ok || !data.config) {
        throw new Error(data.error ?? "Reset failed");
      }
      setSavedConfig(data.config);
      setDraftConfig(data.config);
      if (data.storage) setStorageInfo(data.storage);
      const removedNote =
        data.deletedAssetsCount && data.deletedAssetsCount > 0
          ? ` Deleted ${data.deletedAssetsCount} uploaded image(s) from storage.`
          : "";
      setStatusMessage({
        type: "success",
        text: `All sections restored to default images.${removedNote}`,
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Reset failed",
      });
    } finally {
      setSaving(false);
    }
  };

  const openLibrary = (
    title: string,
    onPick: (asset: SelectedAssetResult) => void
  ) => {
    setPicker({ open: true, title, onPick });
  };

  const moveHeroSlide = (index: number, direction: -1 | 1) => {
    if (!draftConfig) return;
    const target = index + direction;
    if (target < 0 || target >= draftConfig.heroSlides.length) return;
    const nextSlides = [...draftConfig.heroSlides];
    const [moved] = nextSlides.splice(index, 1);
    nextSlides.splice(target, 0, moved);
    setDraftConfig({ ...draftConfig, heroSlides: nextSlides });
  };

  if (authState === "checking") {
    return (
      <div className="min-h-screen bg-[#FDF9EC] flex items-center justify-center p-6">
        <p className="tfp-detail text-[#2d2d2d]">Checking admin session...</p>
      </div>
    );
  }

  if (authState === "unauthenticated" || !draftConfig) {
    return (
      <div className="min-h-screen bg-[#FDF9EC] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-[440px] bg-white border border-black/10 p-8 sm:p-10 shadow-sm">
          <div className="text-center mb-8">
            <p className="tfp-subtitle text-[#C4900E] mb-2">SAPT.CHITRA</p>
            <h1 className="tfp-heading-display text-[2rem] tracking-[0.06rem] uppercase m-0">
              Media Admin
            </h1>
            <p className="text-[0.875rem] text-[#3a3a3a]/75 mt-2 mb-0">
              Sign in to manage and publish images across every section.
            </p>
          </div>

          {!serverConfigured && (
            <div className="mb-5 p-3 bg-[#C4900E]/10 text-[#C4900E] text-[0.8125rem]">
              Set <code>ADMIN_PASSWORD</code> in your server environment
              variables to enable admin login in production.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-[0.75rem] font-medium tracking-[0.14rem] uppercase text-[#2d2d2d] mb-2"
              >
                Admin Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
                placeholder="Enter password"
                className="w-full bg-transparent border-0 border-b border-[#362d30] px-0 py-2.5 text-[1rem] text-[#2d2d2d] focus:border-[#C4900E] focus:outline-none rounded-none"
              />
            </div>

            {loginError && (
              <p className="text-[0.8125rem] text-[#C4900E] m-0">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full tfp-button-pill bg-[#E5B324] text-[#1a1817] hover:opacity-90 cursor-pointer border-0"
            >
              {loggingIn ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-[0.75rem] uppercase tracking-[0.14rem] text-[#3a3a3a]/70 hover:text-[#C4900E]"
            >
              ← Back to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeCategory =
    draftConfig.categories.find(
      (c) => c.slug.toLowerCase() === selectedCategorySlug.toLowerCase()
    ) ?? draftConfig.categories[0];

  const navItems: { id: AdminSectionId; label: string; hint: string }[] = [
    {
      id: "home",
      label: "Home Hero Slider",
      hint: `${draftConfig.heroSlides.length} slides`,
    },
    { id: "about", label: "About Page", hint: "6 image slots" },
    { id: "contact", label: "Contact Page", hint: "Hero Banner" },
    {
      id: "portfolio-overview",
      label: "Portfolio Overview",
      hint: `Banner + ${draftConfig.portfolioLinkBlocks.length} cards`,
    },
    {
      id: "categories",
      label: "Category Galleries",
      hint: `${draftConfig.categories.length} pages`,
    },
    { id: "brand", label: "Brand & Assets", hint: "Logo + Favicon" },
  ];

  return (
    <div className="min-h-screen bg-[#FDF9EC] flex flex-col">
      {/* Top Action Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-black/10 px-4 sm:px-8 py-3.5">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <span className="tfp-heading-display text-[1.4rem] tracking-[0.08rem] uppercase text-[#2d2d2d]">
              SAPT.CHITRA · Admin
            </span>
            {storageInfo && (
              <span
                className={[
                  "px-2.5 py-0.5 text-[0.7rem] font-medium uppercase tracking-[0.12rem]",
                  storageInfo.configBackend === "ephemeral-readonly"
                    ? "bg-[#E5B324] text-[#1a1817]"
                    : "bg-[#FDF9EC] text-[#2d2d2d] border border-black/10",
                ].join(" ")}
                title={`Images: ${storageInfo.imageBackend} | Config: ${storageInfo.configBackend}`}
              >
                {storageInfo.configBackend === "upstash-kv" &&
                storageInfo.cloudinaryConfigured
                  ? "Cloudinary + KV"
                  : storageInfo.configBackend === "cloudinary-raw"
                  ? "Cloudinary Cloud"
                  : storageInfo.configBackend === "local-fs"
                  ? "Local Disk (Dev)"
                  : "Cloud Env Required"}
              </span>
            )}
            {hasUnsavedChanges ? (
              <span className="px-2.5 py-0.5 text-[0.7rem] font-medium uppercase tracking-[0.12rem] bg-[#C4900E]/15 text-[#C4900E]">
                Unsaved Changes
              </span>
            ) : (
              <span className="px-2.5 py-0.5 text-[0.7rem] font-medium uppercase tracking-[0.12rem] bg-black/5 text-[#3a3a3a]/70">
                Published
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasUnsavedChanges && (
              <button
                type="button"
                onClick={() => {
                  setDraftConfig(savedConfig);
                  setStatusMessage(null);
                }}
                className="px-3.5 py-2 text-[0.75rem] font-medium uppercase tracking-[0.12rem] bg-white text-[#3a3a3a] border border-black/15 hover:border-[#2d2d2d] cursor-pointer"
              >
                Discard
              </button>
            )}

            <button
              type="button"
              disabled={saving || !hasUnsavedChanges}
              onClick={handleSave}
              className="tfp-button-pill bg-[#E5B324] text-[#1a1817] hover:opacity-90 disabled:opacity-45 cursor-pointer border-0"
            >
              {saving ? "Publishing..." : "Save & Publish"}
            </button>

            <Link
              href="/"
              target="_blank"
              className="px-3.5 py-2 text-[0.75rem] font-medium uppercase tracking-[0.12rem] bg-white text-[#2d2d2d] border border-black/15 hover:border-[#C4900E]"
            >
              View Site ↗
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-2 text-[0.75rem] font-medium uppercase tracking-[0.12rem] bg-white text-[#3a3a3a]/75 border border-black/15 hover:text-[#C4900E] cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {storageInfo?.configBackend === "ephemeral-readonly" && (
        <div className="px-4 sm:px-8 py-3 text-[0.8125rem] bg-[#E5B324] text-[#1a1817]">
          <div className="max-w-[1440px] mx-auto">
            Running on Vercel without cloud storage environment variables. Add{" "}
            <code className="bg-black/20 px-1.5 py-0.5">
              CLOUDINARY_CLOUD_NAME
            </code>
            ,{" "}
            <code className="bg-black/20 px-1.5 py-0.5">
              CLOUDINARY_API_KEY
            </code>
            , and{" "}
            <code className="bg-black/20 px-1.5 py-0.5">
              CLOUDINARY_API_SECRET
            </code>{" "}
            (plus optional{" "}
            <code className="bg-black/20 px-1.5 py-0.5">
              UPSTASH_REDIS_REST_URL
            </code>{" "}
            /{" "}
            <code className="bg-black/20 px-1.5 py-0.5">
              UPSTASH_REDIS_REST_TOKEN
            </code>
            ) in Vercel Project Settings so uploads and edits persist cleanly.
          </div>
        </div>
      )}

      {statusMessage && (
        <div
          className={[
            "px-4 sm:px-8 py-3 text-[0.875rem] border-b",
            statusMessage.type === "success"
              ? "bg-[#2d2d2d] text-white border-[#2d2d2d]"
              : "bg-[#C4900E]/15 text-[#C4900E] border-[#C4900E]/30",
          ].join(" ")}
        >
          <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
            <span>{statusMessage.text}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-current opacity-75 hover:opacity-100 bg-transparent border-0 cursor-pointer text-lg leading-none"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Main Two-Column Workspace */}
      <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-8 flex flex-col lg:flex-row gap-8 items-start">
        {/* Section Sidebar */}
        <aside className="w-full lg:w-[270px] shrink-0 bg-white border border-black/10 p-4 space-y-2 lg:sticky lg:top-[84px]">
          <p className="text-[0.7rem] font-medium uppercase tracking-[0.16rem] text-[#3a3a3a]/60 px-2 pb-1 m-0">
            Website Sections
          </p>
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={[
                  "w-full text-left px-3 py-2.5 border transition-colors cursor-pointer flex items-center justify-between gap-2",
                  active
                    ? "bg-[#FDF9EC] border-[#C4900E] text-[#2d2d2d]"
                    : "bg-white border-transparent hover:bg-[#FDF9EC]/60 text-[#3a3a3a]",
                ].join(" ")}
              >
                <span className="text-[0.8125rem] font-medium tracking-[0.06rem] uppercase">
                  {item.label}
                </span>
                <span className="text-[0.7rem] text-[#3a3a3a]/60 shrink-0">
                  {item.hint}
                </span>
              </button>
            );
          })}

          <div className="pt-4 mt-4 border-t border-black/10">
            <button
              type="button"
              disabled={saving}
              onClick={handleResetDefaults}
              className="w-full px-3 py-2 text-[0.7rem] font-medium uppercase tracking-[0.12rem] text-[#C4900E] bg-white border border-[#C4900E]/30 hover:bg-[#C4900E]/10 cursor-pointer"
            >
              Reset All to Defaults
            </button>
          </div>
        </aside>

        {/* Section Editor Panel */}
        <main className="flex-1 min-w-0 w-full bg-white border border-black/10 p-6 sm:p-8">
          {/* 1. Home Hero Slider */}
          {activeSection === "home" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-black/10">
                <div>
                  <h2 className="tfp-heading-display text-[1.6rem] tracking-[0.04rem] uppercase m-0">
                    Home Hero Slider
                  </h2>
                  <p className="text-[0.875rem] text-[#3a3a3a]/75 m-0 mt-1">
                    Replace any slide photograph, click on a preview to adjust
                    its focal point, or reorder slides on{" "}
                    <code className="text-[0.8rem] bg-[#FDF9EC] px-1.5 py-0.5">
                      /
                    </code>
                    .
                  </p>
                </div>
                <Link
                  href="/"
                  target="_blank"
                  className="px-4 py-2 text-[0.75rem] font-medium uppercase tracking-[0.14rem] border border-black/15 text-[#2d2d2d] hover:border-[#C4900E]"
                >
                  View Home ↗
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {draftConfig.heroSlides.map((slide, idx) => (
                  <div key={`${slide.id}-${idx}`} className="space-y-2">
                    <div className="flex items-center justify-between gap-2 px-1">
                      <span className="text-[0.75rem] font-medium uppercase tracking-[0.12rem] text-[#C4900E]">
                        Slide {String(idx + 1).padStart(2, "0")} —{" "}
                        {slide.titleLines.join(" ")}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveHeroSlide(idx, -1)}
                          className="px-2 py-0.5 text-[0.75rem] border border-black/15 bg-white disabled:opacity-35 cursor-pointer"
                          title="Move slide up"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={idx === draftConfig.heroSlides.length - 1}
                          onClick={() => moveHeroSlide(idx, 1)}
                          className="px-2 py-0.5 text-[0.75rem] border border-black/15 bg-white disabled:opacity-35 cursor-pointer"
                          title="Move slide down"
                        >
                          ↓
                        </button>
                      </div>
                    </div>

                    <ImageSlotCard
                      label={slide.titleLines.join(" ")}
                      description={slide.subtitle}
                      image={slide.image}
                      objectPosition={slide.objectPosition ?? "50% 50%"}
                      onChangeImage={(asset) => {
                        const nextSlides = [...draftConfig.heroSlides];
                        nextSlides[idx] = { ...slide, image: asset.url };
                        setDraftConfig({
                          ...draftConfig,
                          heroSlides: nextSlides,
                        });
                      }}
                      onChangeObjectPosition={(pos) => {
                        const nextSlides = [...draftConfig.heroSlides];
                        nextSlides[idx] = { ...slide, objectPosition: pos };
                        setDraftConfig({
                          ...draftConfig,
                          heroSlides: nextSlides,
                        });
                      }}
                      onOpenLibrary={() =>
                        openLibrary(
                          `Slide ${String(idx + 1).padStart(2, "0")} — ${slide.titleLines.join(" ")}`,
                          (asset) => {
                            const nextSlides = [...draftConfig.heroSlides];
                            nextSlides[idx] = { ...slide, image: asset.url };
                            setDraftConfig({
                              ...draftConfig,
                              heroSlides: nextSlides,
                            });
                          }
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. About Page */}
          {activeSection === "about" && (() => {
            const about = draftConfig.sections.about;
            const updateAbout = (
              patch: Partial<typeof draftConfig.sections.about>
            ) => {
              setDraftConfig({
                ...draftConfig,
                sections: {
                  ...draftConfig.sections,
                  about: { ...about, ...patch },
                },
              });
            };

            return (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-black/10">
                  <div>
                    <h2 className="tfp-heading-display text-[1.6rem] tracking-[0.04rem] uppercase m-0">
                      About Page
                    </h2>
                    <p className="text-[0.875rem] text-[#3a3a3a]/75 m-0 mt-1">
                      Manage the top banner, bio portrait, quote background, and
                      3-photo Connect collage on{" "}
                      <code className="text-[0.8rem] bg-[#FDF9EC] px-1.5 py-0.5">
                        /about
                      </code>
                      .
                    </p>
                  </div>
                  <Link
                    href="/about"
                    target="_blank"
                    className="px-4 py-2 text-[0.75rem] font-medium uppercase tracking-[0.14rem] border border-black/15 text-[#2d2d2d] hover:border-[#C4900E]"
                  >
                    View About ↗
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <ImageSlotCard
                    label="1. Top Hero Banner"
                    description="Full-width image at the top of the About page."
                    image={about.heroImage}
                    objectPosition={about.heroObjectPosition}
                    onChangeImage={(asset) =>
                      updateAbout({ heroImage: asset.url })
                    }
                    onChangeObjectPosition={(pos) =>
                      updateAbout({ heroObjectPosition: pos })
                    }
                    onOpenLibrary={() =>
                      openLibrary("About Top Hero Banner", (asset) =>
                        updateAbout({ heroImage: asset.url })
                      )
                    }
                  />

                  <ImageSlotCard
                    label="2. Bio Portrait"
                    description="Vertical portrait beside the 'Hi, I am Malay Makwana' bio card."
                    previewShape="portrait"
                    image={about.portraitImage}
                    objectPosition={about.portraitObjectPosition ?? "50% 25%"}
                    onChangeImage={(asset) =>
                      updateAbout({ portraitImage: asset.url })
                    }
                    onChangeObjectPosition={(pos) =>
                      updateAbout({ portraitObjectPosition: pos })
                    }
                    onOpenLibrary={() =>
                      openLibrary("About Bio Portrait", (asset) =>
                        updateAbout({ portraitImage: asset.url })
                      )
                    }
                  />

                  <ImageSlotCard
                    label="3. Quote Banner Background"
                    description="Full-width dark-overlay photo behind the quote section."
                    image={about.quoteBgImage ?? "/images/slide-02.jpg"}
                    objectPosition={about.quoteBgObjectPosition ?? "50% 50%"}
                    onChangeImage={(asset) =>
                      updateAbout({ quoteBgImage: asset.url })
                    }
                    onChangeObjectPosition={(pos) =>
                      updateAbout({ quoteBgObjectPosition: pos })
                    }
                    onOpenLibrary={() =>
                      openLibrary("About Quote Background", (asset) =>
                        updateAbout({ quoteBgImage: asset.url })
                      )
                    }
                  />

                  <ImageSlotCard
                    label="4. Connect Collage — Center Card"
                    description="Center vertical photo behind 'Let's Connect' CTA."
                    previewShape="portrait"
                    image={about.ctaCenterImage ?? "/images/slide-01.jpg"}
                    onChangeImage={(asset) =>
                      updateAbout({ ctaCenterImage: asset.url })
                    }
                    onOpenLibrary={() =>
                      openLibrary("About CTA Center Photo", (asset) =>
                        updateAbout({ ctaCenterImage: asset.url })
                      )
                    }
                  />

                  <ImageSlotCard
                    label="5. Connect Collage — Left Photo"
                    description="Left flanking vertical photo in the bottom CTA collage."
                    previewShape="portrait"
                    image={about.ctaLeftImage ?? "/images/slide-09.jpg"}
                    onChangeImage={(asset) =>
                      updateAbout({ ctaLeftImage: asset.url })
                    }
                    onOpenLibrary={() =>
                      openLibrary("About CTA Left Photo", (asset) =>
                        updateAbout({ ctaLeftImage: asset.url })
                      )
                    }
                  />

                  <ImageSlotCard
                    label="6. Connect Collage — Right Photo"
                    description="Right flanking vertical photo in the bottom CTA collage."
                    previewShape="portrait"
                    image={about.ctaRightImage ?? "/images/slide-08.jpg"}
                    onChangeImage={(asset) =>
                      updateAbout({ ctaRightImage: asset.url })
                    }
                    onOpenLibrary={() =>
                      openLibrary("About CTA Right Photo", (asset) =>
                        updateAbout({ ctaRightImage: asset.url })
                      )
                    }
                  />
                </div>
              </div>
            );
          })()}

          {/* 3. Contact Page */}
          {activeSection === "contact" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-black/10">
                <div>
                  <h2 className="tfp-heading-display text-[1.6rem] tracking-[0.04rem] uppercase m-0">
                    Contact Page
                  </h2>
                  <p className="text-[0.875rem] text-[#3a3a3a]/75 m-0 mt-1">
                    Update the hero banner displayed on{" "}
                    <code className="text-[0.8rem] bg-[#FDF9EC] px-1.5 py-0.5">
                      /contact
                    </code>
                    .
                  </p>
                </div>
                <Link
                  href="/contact"
                  target="_blank"
                  className="px-4 py-2 text-[0.75rem] font-medium uppercase tracking-[0.14rem] border border-black/15 text-[#2d2d2d] hover:border-[#C4900E]"
                >
                  View Contact ↗
                </Link>
              </div>

              <div className="max-w-[560px]">
                <ImageSlotCard
                  label="Contact Hero Banner"
                  description="Full-width banner behind 'Get in Touch'"
                  image={draftConfig.sections.contact.heroImage}
                  objectPosition={
                    draftConfig.sections.contact.heroObjectPosition
                  }
                  onChangeImage={(asset) =>
                    setDraftConfig({
                      ...draftConfig,
                      sections: {
                        ...draftConfig.sections,
                        contact: {
                          ...draftConfig.sections.contact,
                          heroImage: asset.url,
                        },
                      },
                    })
                  }
                  onChangeObjectPosition={(pos) =>
                    setDraftConfig({
                      ...draftConfig,
                      sections: {
                        ...draftConfig.sections,
                        contact: {
                          ...draftConfig.sections.contact,
                          heroObjectPosition: pos,
                        },
                      },
                    })
                  }
                  onOpenLibrary={() =>
                    openLibrary("Contact Hero Banner", (asset) =>
                      setDraftConfig({
                        ...draftConfig,
                        sections: {
                          ...draftConfig.sections,
                          contact: {
                            ...draftConfig.sections.contact,
                            heroImage: asset.url,
                          },
                        },
                      })
                    )
                  }
                />
              </div>
            </div>
          )}

          {/* 4. Portfolio Overview */}
          {activeSection === "portfolio-overview" && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-black/10">
                <div>
                  <h2 className="tfp-heading-display text-[1.6rem] tracking-[0.04rem] uppercase m-0">
                    Portfolio Overview
                  </h2>
                  <p className="text-[0.875rem] text-[#3a3a3a]/75 m-0 mt-1">
                    Update the top banner and the 8 stacked feature link blocks
                    on{" "}
                    <code className="text-[0.8rem] bg-[#FDF9EC] px-1.5 py-0.5">
                      /new-page
                    </code>{" "}
                    &{" "}
                    <code className="text-[0.8rem] bg-[#FDF9EC] px-1.5 py-0.5">
                      /portfolio
                    </code>
                    .
                  </p>
                </div>
                <Link
                  href="/new-page"
                  target="_blank"
                  className="px-4 py-2 text-[0.75rem] font-medium uppercase tracking-[0.14rem] border border-black/15 text-[#2d2d2d] hover:border-[#C4900E]"
                >
                  View Portfolio ↗
                </Link>
              </div>

              <div className="max-w-[560px]">
                <ImageSlotCard
                  label="Portfolio Overview Hero Banner"
                  description="Full-width banner behind 'PORTFOLIO LINKS'"
                  image={draftConfig.sections.portfolioOverview.heroImage}
                  objectPosition={
                    draftConfig.sections.portfolioOverview.heroObjectPosition
                  }
                  onChangeImage={(asset) =>
                    setDraftConfig({
                      ...draftConfig,
                      sections: {
                        ...draftConfig.sections,
                        portfolioOverview: {
                          ...draftConfig.sections.portfolioOverview,
                          heroImage: asset.url,
                        },
                      },
                    })
                  }
                  onChangeObjectPosition={(pos) =>
                    setDraftConfig({
                      ...draftConfig,
                      sections: {
                        ...draftConfig.sections,
                        portfolioOverview: {
                          ...draftConfig.sections.portfolioOverview,
                          heroObjectPosition: pos,
                        },
                      },
                    })
                  }
                  onOpenLibrary={() =>
                    openLibrary("Portfolio Overview Hero Banner", (asset) =>
                      setDraftConfig({
                        ...draftConfig,
                        sections: {
                          ...draftConfig.sections,
                          portfolioOverview: {
                            ...draftConfig.sections.portfolioOverview,
                            heroImage: asset.url,
                          },
                        },
                      })
                    )
                  }
                />
              </div>

              <div>
                <h3 className="tfp-heading-display text-[1.25rem] tracking-[0.05rem] uppercase mb-4">
                  Stacked Category Feature Blocks
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {draftConfig.portfolioLinkBlocks.map((block, idx) => (
                    <ImageSlotCard
                      key={`${block.href}-${idx}`}
                      label={block.title}
                      description={`Links to ${block.href}`}
                      image={block.image}
                      objectPosition={block.objectPosition ?? "50% 50%"}
                      onChangeImage={(asset) => {
                        const nextBlocks = [...draftConfig.portfolioLinkBlocks];
                        nextBlocks[idx] = { ...block, image: asset.url };
                        setDraftConfig({
                          ...draftConfig,
                          portfolioLinkBlocks: nextBlocks,
                        });
                      }}
                      onChangeObjectPosition={(pos) => {
                        const nextBlocks = [...draftConfig.portfolioLinkBlocks];
                        nextBlocks[idx] = { ...block, objectPosition: pos };
                        setDraftConfig({
                          ...draftConfig,
                          portfolioLinkBlocks: nextBlocks,
                        });
                      }}
                      onOpenLibrary={() =>
                        openLibrary(block.title, (asset) => {
                          const nextBlocks = [
                            ...draftConfig.portfolioLinkBlocks,
                          ];
                          nextBlocks[idx] = { ...block, image: asset.url };
                          setDraftConfig({
                            ...draftConfig,
                            portfolioLinkBlocks: nextBlocks,
                          });
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. Category Galleries */}
          {activeSection === "categories" && activeCategory && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2 pb-4 border-b border-black/10">
                {draftConfig.categories.map((cat) => {
                  const active = cat.slug === activeCategory.slug;
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => setSelectedCategorySlug(cat.slug)}
                      className={[
                        "px-3 py-1.5 text-[0.75rem] font-medium uppercase tracking-[0.1rem] border cursor-pointer transition-colors",
                        active
                          ? "bg-[#2d2d2d] text-white border-[#2d2d2d]"
                          : "bg-[#FDF9EC] text-[#2d2d2d] border-black/10 hover:border-[#C4900E]",
                      ].join(" ")}
                    >
                      {cat.name} ({cat.projects.length})
                    </button>
                  );
                })}
              </div>

              <CategoryGalleryEditor
                category={activeCategory}
                onUpdateCategory={(updated) => {
                  const nextCategories = draftConfig.categories.map((c) =>
                    c.slug === updated.slug ? updated : c
                  );
                  setDraftConfig({
                    ...draftConfig,
                    categories: nextCategories,
                  });
                }}
                onOpenLibrary={openLibrary}
              />
            </div>
          )}

          {/* 6. Brand & Assets */}
          {activeSection === "brand" && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-black/10">
                <h2 className="tfp-heading-display text-[1.6rem] tracking-[0.04rem] uppercase m-0">
                  Brand & Site Assets
                </h2>
                <p className="text-[0.875rem] text-[#3a3a3a]/75 m-0 mt-1">
                  Update your header logo and browser tab favicon across all
                  pages.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ImageSlotCard
                  label="Header Logo (White PNG)"
                  description="Displayed in the top navigation bar across all pages."
                  previewShape="logo"
                  image={draftConfig.brand.logoImage}
                  onChangeImage={(asset) =>
                    setDraftConfig({
                      ...draftConfig,
                      brand: { ...draftConfig.brand, logoImage: asset.url },
                    })
                  }
                  onOpenLibrary={() =>
                    openLibrary("Select Header Logo", (asset) =>
                      setDraftConfig({
                        ...draftConfig,
                        brand: { ...draftConfig.brand, logoImage: asset.url },
                      })
                    )
                  }
                />

                <ImageSlotCard
                  label="Browser Favicon"
                  description="Square icon displayed in browser tabs and bookmarks."
                  previewShape="logo"
                  image={draftConfig.brand.faviconImage}
                  onChangeImage={(asset) =>
                    setDraftConfig({
                      ...draftConfig,
                      brand: {
                        ...draftConfig.brand,
                        faviconImage: asset.url,
                      },
                    })
                  }
                  onOpenLibrary={() =>
                    openLibrary("Select Favicon", (asset) =>
                      setDraftConfig({
                        ...draftConfig,
                        brand: {
                          ...draftConfig.brand,
                          faviconImage: asset.url,
                        },
                      })
                    )
                  }
                />
              </div>
            </div>
          )}
        </main>
      </div>

      {picker.open && (
        <MediaPickerModal
          open={picker.open}
          title={picker.title}
          onClose={() => setPicker((prev) => ({ ...prev, open: false }))}
          onSelect={(asset) => {
            picker.onPick?.(asset);
          }}
          onDeletedUrl={(deletedUrl) => {
            setDraftConfig((prev) => {
              if (!prev) return prev;
              return {
                ...prev,
                categories: prev.categories.map((cat) => ({
                  ...cat,
                  projects: cat.projects.filter(
                    (proj) => proj.image !== deletedUrl
                  ),
                })),
              };
            });
          }}
        />
      )}
    </div>
  );
}
