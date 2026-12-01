"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import TimelineCard from "./TimelineCard";
import EraSelector from "./EraSelector";
import { ChevronLeft, ChevronRight, Home, LayoutGrid, Wind, Eye, EyeOff, Star } from "lucide-react";
import Link from "next/link";
import TimeScale from "./TimeScale";
import { useTranslation } from "@/i18n/context";
import {
  translateEra,
  translateCategory,
  translateEraDescription,
  formatDateString,
} from "@/i18n/utils";
import {
  getLocalizedEvent,
  localizeEvents,
  type LocalizableEvent,
} from "@/i18n/content";
import eventsData from "@/data/events.json";
import { FavoritesProvider, useFavorites } from "@/features/favorites/FavoritesContext";
import { FavoritesDrawer } from "@/features/favorites/FavoritesDrawer";
import SearchBar from "@/features/search/SearchBar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
function cn(...inputs: (string | false | null | undefined)[]) {
  return inputs.filter(Boolean).join(" ");
}
function normalizeForSearch(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

interface BiblicalEvent {
  id: string;
  title: string;
  description: string;
  verse: string;
  date: string;
  year: number;
  category: string;
  era: string;
  eraDescription: string;
  slug?: string;
  period?: string;
  dates?: string;
  scriptures?: { reference: string; verses: { number: string; line: string }[] }[];
  related?: { slug: string; title: string }[];
  row?: number;
  startdate?: number;
  enddate?: number;
  imageUrl: string | null;
  images?: string[];
  videos?: string[];
}

interface Era {
  name: string;
  description: string;
  firstEventId: string;
  periods: { name: string; firstEventId: string }[];
}

type ViewMode = "eras" | "timeline";

function TimelineContainerInner() {
  const { t, locale } = useTranslation();
  const { favorites } = useFavorites();
  const [events, setEvents] = useState<BiblicalEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("eras");
  const [activeEra, setActiveEra] = useState<string>("");
  const [currentYear, setCurrentYear] = useState<number>(0);
  const [scrollPercent, setScrollPercent] = useState<number>(0);
  const [isCalmMode, setIsCalmMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef<number>(0); // Track active index efficiently without state lag

  // Calculate Eras and Periods from events
  const eras = useMemo(() => {
    const eraMap = new Map<string, Era>();
    const sorted = [...events].sort((a, b) => a.year - b.year);
    
    sorted.forEach((event) => {
      // FORZAR ERA SEGÚN CATEGORÍA (Mapeo Estricto)
      let finalEra = event.era;
      let finalEraDescription = event.eraDescription;

      const catNum = parseInt(event.category.split(' - ')[0]) || 0;
      
      if (catNum >= 1 && catNum <= 4) {
        finalEra = "AGE of PATRIARCHS";
        finalEraDescription = "Desde la creación hasta el establecimiento de la promesa con los patriarcas.";
      } else if (catNum >= 5 && catNum <= 8) {
        finalEra = "AGE of ISRAEL";
        finalEraDescription = "La historia de la nación judía, desde el Éxodo hasta los profetas.";
      } else if (catNum >= 9 && catNum <= 13) {
        finalEra = "AGE of CHRIST";
        finalEraDescription = "La vida de Jesús, el nacimiento de la iglesia y el cumplimiento profético.";
      }

      if (!eraMap.has(finalEra)) {
        eraMap.set(finalEra, {
          name: finalEra,
          description: finalEraDescription,
          firstEventId: event.id,
          periods: []
        });
      }
      
      const era = eraMap.get(finalEra)!;
      if (!era.periods.some(p => p.name === event.category)) {
        era.periods.push({
          name: event.category,
          firstEventId: event.id
        });
        
        // ORDENAR NUMÉRICAMENTE POR EL PREFIJO (01, 02, etc.)
        era.periods.sort((a, b) => {
          const numA = parseInt(a.name.split(' - ')[0]) || 0;
          const numB = parseInt(b.name.split(' - ')[0]) || 0;
          return numA - numB;
        });
      }
    });
    return Array.from(eraMap.values());
  }, [events]);

  const filteredEvents = useMemo(() => {
    let filtered = events;
    if (favoritesOnly) {
      filtered = filtered.filter((e) => favorites.has(e.id));
    }
    if (searchQuery.trim()) {
      const q = normalizeForSearch(searchQuery.trim());
      filtered = filtered.filter((e) => {
        const localized = getLocalizedEvent(e as any, locale) as BiblicalEvent;
        const cat = translateCategory(e.category, locale);
        const hay = normalizeForSearch(`${localized.title} ${localized.description} ${e.verse} ${cat}`);
        return hay.includes(q);
      });
    }
    return filtered;
  }, [events, searchQuery, favoritesOnly, locale, favorites]);

  const filteredEras = useMemo(() => {
    if (!searchQuery.trim() && !favoritesOnly) return eras;
    // Build set of categories present in filteredEvents
    const cats = new Set(filteredEvents.map((e) => e.category));
    return eras
      .map((era) => ({
        ...era,
        periods: era.periods.filter((p) => cats.has(p.name)),
      }))
      .filter((era) => era.periods.length > 0);
  }, [eras, filteredEvents, searchQuery, favoritesOnly]);

  useEffect(() => {
    // Export estático: el corpus viaja con la app, sin depender de /api/events.
    const data = (localizeEvents(
      eventsData as unknown as LocalizableEvent[],
      locale,
    ) as unknown as BiblicalEvent[])
      .map((event) => ({
        ...event,
        category: translateCategory(event.category, locale),
        era: translateEra(event.era, locale),
        eraDescription: translateEraDescription(event.era, locale),
        date: formatDateString(event.date, locale),
        dates: event.dates ? formatDateString(event.dates, locale) : event.dates,
      }))
      .sort((a, b) => a.year - b.year);
    setEvents(data);
    if (data.length > 0) {
      setActiveEra(data[0].era);
      setCurrentYear(data[0].year);
    }
    setLoading(false);
  }, [locale]);

  // Progress + wheel horizontal — con poll para esperar montaje tras motion
  useEffect(() => {
    if (viewMode !== "timeline" || filteredEvents.length === 0) return;

    let container: HTMLDivElement | null = containerRef.current;

    if (!container) {
      let pollCount = 0;
      const poll = setInterval(() => {
        pollCount++;
        container = containerRef.current;
        if (container || pollCount > 20) {
          clearInterval(poll);
          if (!container) return;
          attachListeners(container);
        }
      }, 50);
      return () => clearInterval(poll);
    }

    return attachListeners(container);

    function attachListeners(container: HTMLDivElement) {

    let ticking = false;
    const updateProgress = () => {
      if (!container) return;
      const { scrollLeft, scrollWidth, offsetWidth } = container;
      const denom = scrollWidth - offsetWidth;
      const raw = denom > 0 ? scrollLeft / denom : 0;
      const progress = Number.isFinite(raw) ? Math.min(1, Math.max(0, raw)) : 0;
      setScrollPercent(progress);
      if (filteredEvents.length > 1) {
        const approxIdx = Math.round(progress * (filteredEvents.length - 1));
        const clamped = Math.min(filteredEvents.length - 1, Math.max(0, approxIdx));
        const ev = filteredEvents[clamped];
        if (ev && clamped !== activeIndexRef.current) {
          activeIndexRef.current = clamped;
          setActiveEra(ev.era);
          setCurrentYear(ev.year);
        } else if (ev && progress === 0) {
          activeIndexRef.current = clamped;
          setActiveEra(ev.era);
          setCurrentYear(ev.year);
        }
      }
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    };
    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        container.scrollLeft += e.deltaY;
        e.preventDefault();
        onScroll();
      }
    };
    container.addEventListener("wheel", handleWheel, { passive: false });
    container.addEventListener("scroll", onScroll, { passive: true });
    // inicial con rAF para asegurar que scrollWidth ya está calculado tras render
    const raf = window.requestAnimationFrame(updateProgress);
    return () => {
      container.removeEventListener("wheel", handleWheel);
      container.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(raf);
    };
  }
  }, [filteredEvents, viewMode]);

  // Active card via IntersectionObserver + fallback scan (funciona con drag/swipe)
  useEffect(() => {
    if (viewMode !== "timeline" || filteredEvents.length === 0) return;
    let container: HTMLDivElement | null = containerRef.current;
    if (!container) {
      let c = 0;
      const p = setInterval(() => {
        c++;
        container = containerRef.current;
        if (container || c > 20) {
          clearInterval(p);
          if (!container) return;
          attachObserver(container);
        }
      }, 50);
      return () => clearInterval(p);
    }
    return attachObserver(container);

    function attachObserver(container: HTMLDivElement) {

    // Fallback scan para navegadores sin observer o para cálculo inicial
    const scanClosest = () => {
      const viewportCenter = container.getBoundingClientRect().left + container.offsetWidth / 2;
      let bestIdx = activeIndexRef.current;
      let minDist = Infinity;
      for (let i = 0; i < filteredEvents.length; i++) {
        const el = document.getElementById(`event-${filteredEvents[i].id}`);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.right < -400 || r.left > window.innerWidth + 400) continue;
        const c = r.left + r.width / 2;
        const d = Math.abs(viewportCenter - c);
        if (d < minDist) { minDist = d; bestIdx = i; }
      }
      if (bestIdx !== activeIndexRef.current) {
        activeIndexRef.current = bestIdx;
        const ev = filteredEvents[bestIdx];
        if (ev) { setActiveEra(ev.era); setCurrentYear(ev.year); }
      } else if (filteredEvents[bestIdx]) {
        // asegura que año/era estén sincronizados aunque índice no cambie (carga inicial)
        const ev = filteredEvents[bestIdx];
        setActiveEra(ev.era);
        setCurrentYear(ev.year);
      }
    };

    // Observer principal: detecta el card más visible (60%+) en el viewport del contenedor
    const observer = new IntersectionObserver(
      (entries) => {
        let bestEntry: any = null;
        let maxRatio = 0;
        entries.forEach((en: any) => {
          if (en.isIntersecting && en.intersectionRatio > maxRatio) {
            maxRatio = en.intersectionRatio;
            bestEntry = en;
          }
        });
        if (bestEntry) {
          const id = (bestEntry.target as HTMLElement).id.replace("event-", "");
          const idx = filteredEvents.findIndex((ev) => ev.id === id);
          if (idx !== -1 && idx !== activeIndexRef.current) {
            activeIndexRef.current = idx;
            setActiveEra(filteredEvents[idx].era);
            setCurrentYear(filteredEvents[idx].year);
          }
        }
      },
      {
        root: container,
        threshold: [0, 0.25, 0.5, 0.75, 1],
        rootMargin: "0px -30% 0px -30%", // solo cuenta como activo el centro 40% del contenedor
      }
    );

    // observa todos los cards
    let observed = 0;
    filteredEvents.forEach((ev) => {
      const el = document.getElementById(`event-${ev.id}`);
      if (el) { observer.observe(el); observed++; }
    });

    // fallback por si observer no dispara (ej. carga inicial sin scroll)
    let fallbackRaf = 0;
    const doScan = () => { scanClosest(); };
    fallbackRaf = window.requestAnimationFrame(doScan);

    // también escanea en scroll para cubrir swipe/drag continuo
    let ticking = false;
    const onScrollScan = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(() => { scanClosest(); ticking = false; });
      }
    };
    container.addEventListener("scroll", onScrollScan, { passive: true });

    return () => {
      observer.disconnect();
      container.removeEventListener("scroll", onScrollScan);
      if (fallbackRaf) window.cancelAnimationFrame(fallbackRaf);
    };
  }
  }, [filteredEvents, viewMode]);

  const handleSelectEra = (eventId: string) => {
    setViewMode("timeline");
    
    // Encontrar índice y actualizar ref inmediatamente
    const index = filteredEvents.findIndex(e => e.id === eventId);
    if (index !== -1) {
      activeIndexRef.current = index;
      const initialEvent = filteredEvents[index];
      setCurrentYear(initialEvent.year);
      setActiveEra(initialEvent.era);
    }
    
    const checkAndScroll = () => {
      const element = document.getElementById(`event-${eventId}`);
      if (element && containerRef.current) {
        element.scrollIntoView({
          behavior: "auto",
          inline: "center",
          block: "nearest"
        });
        return true;
      }
      return false;
    };

    let attempts = 0;
    const interval = setInterval(() => {
      attempts++;
      if (checkAndScroll() || attempts > 20) {
        clearInterval(interval);
      }
    }, 30);
  };

  const scroll = (direction: "left" | "right") => {
    if (containerRef.current) {
      // Navegación Instantánea basada en índice (O(1))
      const currentIndex = activeIndexRef.current;
      let nextIndex = direction === "left" ? currentIndex - 1 : currentIndex + 1;

      // Limites
      if (nextIndex < 0) nextIndex = 0;
      if (nextIndex >= filteredEvents.length) nextIndex = filteredEvents.length - 1;

      // 1. Actualizar estado VISUAL inmediatamente (sin esperar scroll)
      const targetEvent = filteredEvents[nextIndex];
      if (targetEvent) {
        setCurrentYear(targetEvent.year);
        setActiveEra(targetEvent.era);
        activeIndexRef.current = nextIndex; // Actualizamos ref para la siguiente acción
      }

      // 2. Iniciar Scroll Suave
      const targetEl = document.getElementById(`event-${targetEvent?.id}`);
      if (targetEl) {
        targetEl.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest"
        });
      }
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-canvas h-screen">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-black border-t-intent-action"
        />
      </div>
    );
  }

  const handleSelectFavorite = (id: string) => {
    setShowFavorites(false);
    // Limpiar filtros para asegurar que el evento sea visible
    setSearchQuery("");
    setFavoritesOnly(false);
    setViewMode("timeline");
    // Buscar en events originales, no filtered
    const idx = events.findIndex((e) => e.id === id);
    if (idx !== -1) {
      activeIndexRef.current = idx;
      const ev = events[idx];
      setActiveEra(ev.era);
      setCurrentYear(ev.year);
    }
    // Delay para que filteredEvents se actualice tras limpiar filtros
    setTimeout(() => {
      const el = document.getElementById(`event-${id}`);
      if (el) el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }, 80);
  };

  return (
    <div className={cn(
      "relative flex-1 flex flex-col transition-colors duration-1000 overflow-hidden min-h-screen",
      isCalmMode ? "bg-stone-100" : "bg-canvas"
    )}>
      {/* Navigation Bar — single line, search encogible, pegado derecha, overlay tooltips */}
      <TooltipProvider delayDuration={200}>
      <nav className={cn(
        "fixed top-0 left-0 right-0 z-50 p-2 md:p-3 flex items-center gap-2 transition-all duration-700",
        isCalmMode ? "pointer-events-none bg-transparent border-transparent" : "bg-canvas/90 backdrop-blur-xs border-b-structure border-black"
      )}>
        <div className={cn("flex gap-2 items-center shrink-0 transition-opacity duration-700", isCalmMode && "opacity-0 pointer-events-none")}>
          <Link
            href={`/${locale}`}
            className="hidden xl:inline-flex items-baseline gap-1 pl-1 pr-2 text-[10px] font-black uppercase tracking-[0.24em]"
          >
            Aletheia <span className="text-intent-attention">Timeline</span>
          </Link>
          <Link href={`/${locale}`} className="btn-secondary flex items-center gap-1.5 bg-white text-xs px-2.5 py-2">
            <Home className="w-4 h-4" />
            <span className="hidden md:inline">{t("common.home")}</span>
          </Link>
          {viewMode === "timeline" && (
            <button 
              onClick={() => setViewMode("eras")}
              className="btn-secondary flex items-center gap-1.5 bg-white text-xs px-2.5 py-2"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden md:inline">{t("common.changeEra")}</span>
            </button>
          )}
        </div>

        {viewMode === "timeline" && (
          <div className={cn("flex-1 min-w-0 max-w-[420px] mx-1 md:mx-2 transition-opacity duration-700", isCalmMode && "opacity-0 pointer-events-none")}>
            <SearchBar value={searchQuery} onChange={setSearchQuery} count={filteredEvents.length} total={events.length} placeholder={locale === "es" ? "Buscar..." : "Search..."} />
          </div>
        )}

        {viewMode === "timeline" && (
          <div className={cn("flex gap-1.5 md:gap-2 items-center shrink-0 ml-auto transition-opacity duration-700", isCalmMode && "opacity-0 pointer-events-none")}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setFavoritesOnly(!favoritesOnly)}
                  aria-pressed={favoritesOnly}
                  className={cn("px-2.5 py-2 border-2 border-black shadow-hard text-xs font-black uppercase tracking-widest flex items-center gap-1 min-h-[36px]", favoritesOnly ? "bg-black text-white" : "bg-white text-black hover:bg-black hover:text-white")}
                >
                  {favoritesOnly ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                  <span className="hidden xl:inline">{favoritesOnly ? (locale === "es" ? "Todos" : "All") : (locale === "es" ? "Favoritos" : "Favorites")}</span>
                  <span className={cn("text-[10px] px-1 py-0.5 border hidden sm:inline", favoritesOnly ? "bg-white text-black border-white" : "bg-black text-white border-black")}>{favorites.size}</span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-black text-white border-black">
                {favoritesOnly ? (locale === "es" ? "Mostrar todos" : "Show all") : (locale === "es" ? "Solo favoritos" : "Only favorites")}
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setShowFavorites(true)}
                  className="px-2.5 py-2 bg-white border-2 border-black shadow-hard text-xs font-black uppercase tracking-widest flex items-center gap-1 min-h-[36px] hover:bg-black hover:text-white"
                >
                  <Star className="size-3.5" />
                  <span className="hidden xl:inline">{locale === "es" ? "Ver" : "View"}</span> <span className="hidden sm:inline">({favorites.size})</span><span className="sm:hidden">({favorites.size})</span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-black text-white border-black">
                {locale === "es" ? "Ver favoritos" : "View favorites"}
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  onClick={() => scroll("left")}
                  className="btn-secondary bg-white p-1.5 md:p-2"
                  aria-label={t("common.scrollLeft")}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-black text-white border-black">{t("common.scrollLeft")}</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button 
                  onClick={() => scroll("right")}
                  className="btn-secondary bg-white p-1.5 md:p-2"
                  aria-label={t("common.scrollRight")}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-black text-white border-black">{t("common.scrollRight")}</TooltipContent>
            </Tooltip>
          </div>
        )}
        {viewMode === "timeline" && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => setIsCalmMode(!isCalmMode)}
                className={cn(
                  "p-1.5 md:p-2 rounded-full border-2 border-black shadow-hard transition-all duration-500 group relative pointer-events-auto shrink-0",
                  isCalmMode 
                    ? "bg-stone-800 text-stone-100 rotate-180 scale-110" 
                    : "bg-white text-black hover:bg-intent-action hover:text-white"
                )}
                aria-label={isCalmMode ? t("common.exitCalm") : t("common.enterCalm")}
              >
                {isCalmMode ? <EyeOff className="w-4 h-4" /> : <Wind className="w-4 h-4" />}
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="bg-black text-white border-black">
              {isCalmMode ? t("common.exitCalm") : t("common.enterCalm")}
            </TooltipContent>
          </Tooltip>
        )}
      </nav>
      </TooltipProvider>

      <FavoritesDrawer open={showFavorites} onClose={() => setShowFavorites(false)} onSelect={handleSelectFavorite} events={events.map((e) => { const loc = getLocalizedEvent(e as any, locale) as BiblicalEvent; return { id: e.id, title: loc.title, date: e.date }; })} />

      <AnimatePresence mode="wait">
        {viewMode === "eras" ? (
          <motion.div
            key="eras-view"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex-1 flex flex-col pt-20 md:pt-24 pb-4 min-h-0 overflow-hidden"
          >
            {filteredEras.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <p className="text-lg font-black uppercase tracking-tighter"> {locale === "es" ? "Sin resultados" : "No results"} </p>
                <p className="text-sm opacity-60 mt-2 max-w-[40ch]">{locale === "es" ? `No hay eras con "${searchQuery}"${favoritesOnly ? " en favoritos" : ""}.` : `No eras match "${searchQuery}"${favoritesOnly ? " in favorites" : ""}.`}</p>
                <button onClick={() => { setSearchQuery(""); setFavoritesOnly(false); }} className="mt-4 px-6 py-3 bg-black text-white border-2 border-black shadow-hard text-xs font-black uppercase tracking-widest">
                  {locale === "es" ? "Limpiar filtros" : "Clear filters"}
                </button>
              </div>
            ) : (
              <EraSelector eras={filteredEras} onSelectEra={handleSelectEra} />
            )}
          </motion.div>
        ) : (
          <motion.div
            key="timeline-view"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            className="flex-1 flex flex-col min-h-0 pt-20 md:pt-20"
          >
            {/* Timeline Scrollable Area — centered in usable viewport (minus topbar + footer) */}
            <div 
              ref={containerRef}
              className={cn(
                "flex-1 overflow-x-auto snap-x snap-mandatory flex items-center py-8 md:py-10 gap-[5vw] px-[10vw] no-scrollbar transition-all duration-1000 min-h-0",
                isCalmMode ? "gap-[15vw] brightness-95 grayscale-[0.3]" : ""
              )}
              style={{ overflowY: 'visible' }}
            >
              {filteredEvents.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center min-w-[60vw] mx-auto">
                  <p className="text-lg font-black uppercase tracking-tighter">{locale === "es" ? "Sin resultados" : "No results"}</p>
                  <p className="text-sm opacity-60 mt-2 max-w-[40ch]">{locale === "es" ? `Ningún evento coincide con "${searchQuery}"${favoritesOnly ? " en favoritos" : ""}.` : `No events match "${searchQuery}"${favoritesOnly ? " in favorites" : ""}.`}</p>
                  <button onClick={() => { setSearchQuery(""); setFavoritesOnly(false); }} className="mt-4 px-6 py-3 bg-black text-white border-2 border-black shadow-hard text-xs font-black uppercase tracking-widest">
                    {locale === "es" ? "Limpiar filtros" : "Clear filters"}
                  </button>
                </div>
              ) : (
                filteredEvents.map((event, index) => (
                <div 
                  key={event.id} 
                  id={`event-${event.id}`}
                  className="snap-center relative z-10"
                >
                  <TimelineCard event={event} index={index} searchQuery={searchQuery} />
                </div>
                ))
              )}
            </div>

            {/* TimeScale Component for Progression Sense */}
            <div className={cn(
              "transition-all duration-700",
              isCalmMode ? "opacity-30 scale-95 translate-y-4" : "opacity-100"
            )}>
              <TimeScale 
                currentYear={currentYear} 
                progress={scrollPercent} 
                era={activeEra}
              />
            </div>

            {/* Background Text Decor */}
            <div className={cn(
              "fixed top-1/2 left-0 right-0 -z-10 select-none pointer-events-none -translate-y-1/2 overflow-hidden transition-opacity duration-1000",
              isCalmMode ? "opacity-0" : "opacity-[0.01] md:opacity-[0.02]"
            )}>
              <h2 className="text-[25vw] md:text-[30vw] leading-none font-black text-black whitespace-nowrap text-center">
                {(() => {
                  const translated = activeEra ? translateEra(activeEra, locale) : t("timeline.decorFallback");
                  const parts = translated.split(" ");
                  return parts[parts.length - 1] || t("timeline.decorFallback");
                })()}
              </h2>
            </div>

            {/* Ambient Background Elements for Calm Mode */}
            <AnimatePresence>
              {isCalmMode && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 -z-20 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] from-stone-200 via-stone-100 to-stone-50"
                />
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function TimelineContainer() {
  return (
    <FavoritesProvider>
      <TimelineContainerInner />
    </FavoritesProvider>
  );
}
