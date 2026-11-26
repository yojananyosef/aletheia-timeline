"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Book, Quote, Info, X, ExternalLink, Star } from "lucide-react";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "@/i18n/context";
import { translateCategory, formatDateString } from "@/i18n/utils";
import { getLocalizedEvent } from "@/i18n/content";
import { useFavorites } from "@/features/favorites/FavoritesContext";
import { highlight } from "@/features/search/SearchBar";
import { withBase } from "@/lib/base-path";

interface BiblicalEvent {
  id: string;
  title: string;
  description: string;
  fullArticle?: string;
  verse: string;
  date: string;
  year: number;
  category: string;
  era?: string;
  eraDescription?: string;
  imageUrl?: string | null;
  slug?: string;
  period?: string;
  dates?: string;
  scriptures?: { reference: string; verses: { number: string; line: string }[] }[];
  related?: { slug: string; title: string }[];
  row?: number;
  startdate?: number;
  enddate?: number;
  images?: string[];
  videos?: string[];
}

interface TimelineCardProps {
  event: BiblicalEvent;
  index: number;
  searchQuery?: string;
}

export default function TimelineCard({ event, index, searchQuery = "" }: TimelineCardProps) {
  const { locale, t } = useTranslation();
  const { isFavorite, toggle } = useFavorites();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const fav = isFavorite(event.id);

  useEffect(() => {
    setMounted(true);
  }, []);

  const localized = getLocalizedEvent(event as any, locale) as BiblicalEvent & { _fallback?: boolean };
  const displayTitle = localized.title;
  const displayDescription = localized.description;
  const displayCategory = translateCategory(event.category, locale);
  const displayDate = formatDateString(event.date, locale);

  return (
    <>
      <motion.article 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: false, margin: "200px" }}
        style={{ 
          transform: `rotate(${index % 3 === 0 ? '0.4deg' : index % 3 === 1 ? '-0.5deg' : '0.3deg'})`,
        }}
        className="snap-center shrink-0 w-[85vw] md:w-[60vw] lg:w-[45vw] min-h-[320px] h-auto flex flex-col gap-3 self-center overflow-visible"
      >
        {/* PHASE 1: ATTENTION (Date & Title) */}
        <header data-aida="attention" className="flex flex-col gap-2 shrink-0 min-h-0 overflow-visible pt-1">
          <span className="text-xl md:text-2xl font-black bg-intent-action inline-block self-start px-3 py-1.5 border-structure border-black shadow-hard">
            {displayDate}
          </span>
          <h2 
            style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'visible' } as React.CSSProperties}
            className="text-2xl md:text-3xl lg:text-4xl leading-[1.08] tracking-[-0.02em] text-text-main wrap-break-word uppercase font-black hyphens-auto overflow-visible pt-1 pb-1"
          >
            {searchQuery ? highlight(displayTitle, searchQuery) : displayTitle}
          </h2>
        </header>

        {/* PHASE 2: INTEREST (Description) */}
        <section 
          data-aida="interest"
          onClick={() => setIsModalOpen(true)}
          className="flex flex-col gap-4 bg-white border-structure border-black shadow-hard p-5 md:p-7 cursor-pointer group hover:bg-canvas hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0_0_#000] active:translate-x-px active:translate-y-px active:shadow-[2px_2px_0_0_#000] transition-all duration-150 relative will-change-transform"
        >
          <div className="absolute top-3 right-3 flex items-center gap-2 z-10">
            <button
              onClick={(e) => { e.stopPropagation(); toggle(event.id); }}
              aria-label={fav ? "Quitar de favoritos" : "Añadir a favoritos"}
              aria-pressed={fav}
              className={`p-1.5 border-2 border-black shadow-hard transition-colors ${fav ? "bg-black text-white" : "bg-white text-black hover:bg-black hover:text-white"}`}
            >
              <Star className={`size-4 ${fav ? "fill-white" : ""}`} />
            </button>
            <div className="p-1.5 bg-white border-2 border-black shadow-hard group-hover:bg-intent-attention group-hover:text-white transition-all">
              <Info className="size-4" />
            </div>
          </div>
 
          <div className="flex items-center gap-2 text-intent-attention font-black uppercase tracking-widest text-[11px] md:text-xs pr-8">
            <Book className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{displayCategory}</span>
          </div>
           
          <p className="text-sm md:text-[15px] leading-[1.7] tracking-[0.01em] word-spacing-[0.08em] text-text-main font-medium wrap-break-word hyphens-auto">
            {searchQuery ? highlight(displayDescription, searchQuery) : displayDescription}
            {localized._fallback && locale === 'es' && (
              <span className="ml-2 inline-flex text-[9px] font-black tracking-widest uppercase bg-black text-white px-1.5 py-0.5 align-middle" title={t("card.untranslatedTooltip")}>
                {t("card.untranslatedBadge")}
              </span>
            )}
          </p>
      </section>

      </motion.article>

      {/* EVENT MODAL - PORTALED to Body to avoid z-index/transform issues */}
      {mounted && createPortal(
        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 z-9999 flex items-center justify-center p-4 md:p-8 isolate">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsModalOpen(false)}
                className="fixed inset-0 bg-black/80 backdrop-blur-md"
                style={{ zIndex: -1 }}
              />
              <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="relative w-full max-w-4xl bg-canvas border-structure border-black shadow-hard flex flex-col md:flex-row overflow-hidden max-h-[90vh] z-10"
              >
                <div className="absolute top-4 right-4 flex gap-2 z-110">
                  <button
                    onClick={() => toggle(event.id)}
                    className={`p-2 border-2 border-black shadow-hard transition-colors ${fav ? "bg-black text-white" : "bg-white text-black hover:bg-black hover:text-white"}`}
                    aria-label={fav ? "Quitar favorito" : "Añadir favorito"}
                    aria-pressed={fav}
                  >
                    <Star className={`size-6 ${fav ? "fill-white" : ""}`} />
                  </button>
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="p-2 bg-white border-2 border-black shadow-hard hover:bg-intent-danger hover:text-white transition-all"
                  >
                    <X className="size-8" />
                  </button>
                </div>

                {/* Image Section - placeholder adaptativo (sin externas). Futuro: /images/{slug}.jpg */}
                <div className="w-full md:w-[42%] lg:w-[420px] shrink-0 bg-white flex items-center justify-center border-b-4 md:border-b-0 md:border-r-4 border-black p-6 md:p-8 min-h-[220px] md:min-h-[420px] aspect-[16/10] md:aspect-auto">
                  <img 
                    src={withBase("/placeholder.svg")} 
                    alt={displayTitle} 
                    className="w-full h-auto max-h-[32vh] md:max-h-[52vh] max-w-[340px] md:max-w-full object-contain opacity-60"
                    loading="lazy"
                  />
                </div>

                {/* Content Section */}
                <div className="flex-1 p-8 md:p-12 overflow-y-auto">
                  <header className="mb-8">
                    <span className="text-intent-attention font-black tracking-widest text-xs uppercase mb-2 block">
                      {displayDate} • {displayCategory}
                    </span>
                    <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-none mb-4">
                      {displayTitle}
                    </h2>
                    <div className="h-2 w-24 bg-intent-action shadow-hard"></div>
                  </header>

                  <div className="prose prose-xl max-w-none font-medium text-text-main/90 mb-8">
                    <div 
                      dangerouslySetInnerHTML={{ __html: event.fullArticle || event.description }} 
                      className="article-content"
                    />
                  </div>

                  <div className="p-6 bg-white border-structure border-black shadow-hard mt-8">
                    <h4 className="text-lg font-black uppercase mb-4 flex items-center gap-2 text-intent-attention">
                      <ExternalLink className="w-5 h-5" />
                      {t("card.referenceVerse")}
                    </h4>
                    <p className="text-xl font-bold italic leading-relaxed">
                      "{event.verse}"
                    </p>
                  </div>

                  {event.scriptures && event.scriptures.length > 0 && (
                    <div className="p-6 bg-white border-structure border-black shadow-hard mt-6">
                      <h4 className="text-lg font-black uppercase mb-4 flex items-center gap-2 text-intent-attention">
                        <ExternalLink className="w-5 h-5" />
                        {t("card.scriptures")}
                      </h4>
                      <div className="flex flex-col gap-3">
                        {event.scriptures.map((s, idx) => (
                          <div key={`${s.reference}-${idx}`} className="border-l-4 border-intent-action pl-4">
                            <p className="font-black text-sm uppercase tracking-widest mb-1">{s.reference}</p>
                            {s.verses.map((v, vi) => (
                              <p key={vi} className="text-sm leading-relaxed">
                                <span className="font-black mr-2">{v.number}.</span>
                                <span>{v.line}</span>
                              </p>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {event.related && event.related.length > 0 && (
                    <div className="p-6 bg-white border-structure border-black shadow-hard mt-6">
                      <h4 className="text-lg font-black uppercase mb-4 flex items-center gap-2 text-intent-attention">
                        <ExternalLink className="w-5 h-5" />
                        {t("card.relatedEvents")}
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {event.related.map((r) => (
                          <span key={r.slug} className="inline-flex text-[10px] font-black tracking-widest uppercase bg-canvas border-2 border-black px-2 py-1">
                            → {r.title}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}
