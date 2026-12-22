import { Link, useRouterState } from "@tanstack/react-router";
import { MotionConfig, motion } from "framer-motion";
import {
  Accessibility,
  Bell,
  ChevronLeft,
  Heart,
  House,
  Map as MapIcon,
  MapPin,
  Menu,
  Pause,
  Play,
  Plus,
  User,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type TouchEvent,
} from "react";

import { useA11y, useMedia } from "@/lib/rifq/a11y";
import { useT } from "@/lib/rifq/i18n";
import { getDb, initializeCloudSync, setDb, useDb } from "@/lib/rifq/store";
import { cn } from "@/lib/utils";

import { Drawer } from "./Drawer";
import { Onboarding } from "./Onboarding";
import { PaymentSheet, QrSheet, SurveySheet } from "./Overlays";
import { RifqIcon, RifqLogo } from "./RifqLogo";
import { EASE, Segmented } from "./ui";
import { PortalContext, UiContext, type PayRequest, type Ui } from "./ui-context";

const ISLAND_MS = 10000;

/** The demo is 100% client-side: render the app only once localStorage is readable. */
export function Shell({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
    initializeCloudSync();
  }, []);
  if (!hydrated) {
    return (
      <div className="grid h-dvh place-items-center ambient p-6">
        <RifqLogo />
      </div>
    );
  }
  return <App>{children}</App>;
}

function App({ children }: { children: ReactNode }) {
  const { t, lang, dir } = useT();
  const a = useA11y();
  const settings = useDb("settings");
  const desktop = useMedia("(min-width: 768px)");
  const motionDisabled = a.reduceMotion || a.reduceTransparency || a.hc;
  const canPhone = settings.textScale <= 150;
  const phone = desktop && settings.frame === "phone" && canPhone;
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const searchStr = useRouterState({ select: (s) => s.location.searchStr });
  const view = new URLSearchParams(searchStr).get("view");
  const standalone =
    pathname === "/" &&
    (view === "account" ||
      (view !== null && ["care", "health", "transport", "sign", "family"].includes(view)));
  const home = pathname === "/" && !standalone;

  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [onboarding, setOnboarding] = useState(() => !getDb().onboarded);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [pay, setPay] = useState<PayRequest | null>(null);
  const [survey, setSurvey] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const [island, setIsland] = useState(false);
  const [islandPaused, setIslandPaused] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);
  const touchX = useRef<number | null>(null);

  // Live accessibility settings: attributes + root font-size on <html>, no reload.
  useEffect(() => {
    const h = document.documentElement;
    h.lang = lang === "ary" ? "ar-MA" : lang;
    h.dir = dir;
    h.style.fontSize = `${a.scale}%`;
    h.setAttribute("data-scale", String(a.scale));
    h.setAttribute("data-theme", a.theme);
    h.setAttribute("data-hc", String(a.hc));
    h.setAttribute("data-rt", String(a.reduceTransparency));
    h.setAttribute("data-rm", String(a.reduceMotion));
    h.setAttribute("data-spacing", String(a.spacing));
  }, [lang, dir, a.scale, a.theme, a.hc, a.reduceTransparency, a.reduceMotion, a.spacing]);

  // New screen: back to the top and move focus to the content for screen readers.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    scroller.current?.scrollTo({ top: 0 });
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (!island || islandPaused) return;
    const id = window.setTimeout(() => setIsland(false), ISLAND_MS);
    return () => window.clearTimeout(id);
  }, [island, islandPaused]);

  const announce = useCallback((text: string) => setToast({ id: Date.now(), text }), []);
  const ui = useMemo<Ui>(
    () => ({
      announce,
      pay: setPay,
      survey: () => setSurvey(true),
      qr: setQr,
      openDrawer: () => setDrawer(true),
      openOnboarding: () => setOnboarding(true),
      notify: () => {
        setIslandPaused(false);
        setIsland(true);
      },
    }),
    [announce],
  );

  // Swipe from the end edge towards the centre opens the drawer (the Menu button does the same).
  const sign = dir === "rtl" ? -1 : 1;
  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    const box = e.currentTarget.getBoundingClientRect();
    const fromEdge = sign === 1 ? box.right - touch.clientX : touch.clientX - box.left;
    touchX.current = fromEdge <= 24 ? touch.clientX : null;
  };
  const onTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (touchX.current === null || !touch) return;
    if ((touchX.current - touch.clientX) * sign > 36) {
      touchX.current = null;
      setDrawer(true);
    }
  };

  const nav = [
    { to: "/", icon: House, label: t("nav_home") },
    { to: "/map", icon: MapIcon, label: t("nav_map") },
    { to: "/report", icon: Plus, label: t("nav_report") },
    { to: "/favorites", icon: Heart, label: t("nav_fav") },
    { to: "/profile", icon: User, label: t("nav_profile") },
  ] as const;

  return (
    <MotionConfig
      reducedMotion={motionDisabled ? "always" : "never"}
      transition={{ duration: 0.33, ease: EASE }}
    >
      <UiContext.Provider value={ui}>
        <PortalContext.Provider value={portal}>
          <div className="flex h-dvh flex-col">
            <div className="hidden flex-wrap items-center justify-center gap-2 p-2 md:flex">
              <Segmented
                label={t("demo_view")}
                value={phone ? "phone" : "full"}
                onChange={(frame) => setDb("settings", (s) => ({ ...s, frame }))}
                options={[
                  { value: "phone" as const, label: t("frame_phone"), disabled: !canPhone },
                  { value: "full" as const, label: t("frame_full") },
                ]}
              />
              {!canPhone && <span className="text-sm text-ink-2">{t("frame_disabled")}</span>}
            </div>
            <div className={cn("flex min-h-0 flex-1 justify-center", phone && "pb-3")}>
              <div
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                className={cn(
                  "relative h-full overflow-hidden ambient text-ink",
                  phone
                    ? "max-h-[900px] w-[432px] rounded-[48px] border-[10px] border-brand-navy shadow-2xl"
                    : "w-full",
                )}
              >
                <div
                  ref={scroller}
                  className="absolute inset-0 scroll-pb-32 scroll-pt-24 overflow-y-auto overflow-x-hidden"
                >
                  <a
                    href="#main"
                    className="btn btn-primary sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-40"
                  >
                    {t("skip_to_content")}
                  </a>
                  <header className="glass bar sticky top-0 z-20">
                    <div className="mx-auto flex w-full max-w-3xl items-center gap-1 px-3 py-1.5">
                      {standalone ? (
                        <>
                          <a href="/" className="btn btn-secondary min-h-[48px] !px-3">
                            <ChevronLeft className="rtl:rotate-180" aria-hidden />
                            <span>{t("back_rifq_home")}</span>
                          </a>
                          <strong className="min-w-0 flex-1 truncate text-center">
                            {view === "account"
                              ? t("account_title")
                              : `RIFQ ${view?.charAt(0).toUpperCase()}${view?.slice(1)}`}
                          </strong>
                          <Link
                            to="/accessibility"
                            className="btn btn-secondary min-h-[48px] !px-3"
                            aria-label={t("a11y_title")}
                          >
                            <Accessibility aria-hidden />
                          </Link>
                        </>
                      ) : home ? (
                        <RifqLogo variant="compact" />
                      ) : (
                        <>
                          <Link to="/" search={{}} className="icon-btn" aria-label={t("back_home")}>
                            <ChevronLeft className="rtl:rotate-180" aria-hidden />
                          </Link>
                          <RifqIcon className="size-9" />
                        </>
                      )}
                      <span className="flex-1" />
                      {home && (
                        <Link to="/favorites" className="icon-btn" aria-label={t("alerts")}>
                          <Bell aria-hidden />
                        </Link>
                      )}
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={t("menu")}
                        onClick={() => setDrawer(true)}
                      >
                        <Menu aria-hidden />
                        {standalone && <span className="sr-only">{t("menu")}</span>}
                      </button>
                    </div>
                  </header>
                  <motion.div
                    key={pathname}
                    initial={motionDisabled ? false : { opacity: 0, y: 10, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  >
                    <main
                      id="main"
                      ref={main}
                      tabIndex={-1}
                      className="mx-auto w-full max-w-3xl px-4 pb-28"
                    >
                      {children}
                    </main>
                  </motion.div>
                </div>

                {!standalone && (
                  <nav
                    aria-label={t("nav_main")}
                    className="glass bar absolute z-30 flex h-[3.75rem] items-center gap-1 rounded-full px-1.5 shadow-lg"
                    style={{
                      insetInline: "0.75rem",
                      bottom: "max(0.5rem, env(safe-area-inset-bottom))",
                    }}
                  >
                    {nav.map((n) => {
                      const center = n.to === "/report";
                      return (
                        <Link
                          key={n.to}
                          to={n.to}
                          activeOptions={{ exact: true }}
                          className={cn(
                            "group/nav relative flex min-h-[48px] min-w-[48px] flex-1 basis-0 flex-col items-center justify-center rounded-full data-[status=active]:font-bold",
                            center ? "bg-gold font-semibold text-gold-ink" : "text-ink",
                          )}
                        >
                          <n.icon className="size-[22px] shrink-0" aria-hidden />
                          <span className="nav-label max-w-full truncate px-0.5 text-sm leading-tight">
                            {n.label}
                          </span>
                          {!center && (
                            <span
                              className="absolute inset-x-0 top-0.5 mx-auto h-1 w-5 rounded-full bg-primary opacity-0 group-data-[status=active]/nav:opacity-100"
                              aria-hidden
                            />
                          )}
                        </Link>
                      );
                    })}
                  </nav>
                )}

                {/* Polite announcer, also visible as a short toast. */}
                <div
                  role="status"
                  aria-live="polite"
                  className="pointer-events-none absolute inset-x-4 bottom-[5.25rem] z-[60] flex justify-center"
                >
                  {toast && (
                    <p
                      key={toast.id}
                      className="card !rounded-2xl !px-4 !py-2 text-center font-medium"
                    >
                      {toast.text}
                    </p>
                  )}
                </div>

                {/* Dynamic-Island style contextual notification: only ever triggered manually. */}
                {island && (
                  <motion.div
                    role="status"
                    initial={
                      motionDisabled
                        ? false
                        : { opacity: 0, y: -16, scale: 0.96, filter: "blur(4px)" }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                    className="glass bar absolute inset-x-3 top-2 z-40 flex flex-wrap items-center gap-1 rounded-[1.75rem] border border-line p-2 shadow-lg"
                  >
                    <MapPin className="ms-2 size-5 shrink-0 text-primary" aria-hidden />
                    <p className="min-w-[8rem] flex-1 text-sm font-medium">{t("isl_text")}</p>
                    <Link
                      to="/map"
                      search={{ district: "maarif", view: "list" }}
                      className="btn btn-primary"
                      onClick={() => setIsland(false)}
                    >
                      {t("isl_see")}
                    </Link>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={t(islandPaused ? "resume" : "pause")}
                      onClick={() => setIslandPaused((p) => !p)}
                    >
                      {islandPaused ? <Play aria-hidden /> : <Pause aria-hidden />}
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={t("dismiss")}
                      onClick={() => setIsland(false)}
                    >
                      <X aria-hidden />
                    </button>
                  </motion.div>
                )}

                <div ref={setPortal} />
                <Drawer open={drawer} onClose={() => setDrawer(false)} />
                <Onboarding open={onboarding} onClose={() => setOnboarding(false)} />
                <PaymentSheet req={pay} onClose={() => setPay(null)} />
                <SurveySheet
                  open={survey}
                  onClose={() => setSurvey(false)}
                  onDone={() => {
                    setSurvey(false);
                    announce(t("sv_thanks"));
                  }}
                />
                <QrSheet placeId={qr} onClose={() => setQr(null)} />
              </div>
            </div>
          </div>
        </PortalContext.Provider>
      </UiContext.Provider>
    </MotionConfig>
  );
}
