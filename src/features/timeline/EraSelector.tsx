"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, BookOpen, Info, X, ChevronRight } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "@/i18n/context";
import { translateEra, translateEraDescription, translateCategory } from "@/i18n/utils";

interface Era {
  name: string;
  description: string;
  firstEventId: string;
  periods: { name: string; firstEventId: string }[];
}

interface EraSelectorProps {
  eras: Era[];
  onSelectEra: (eventId: string) => void;
}

export default function EraSelector({ eras, onSelectEra }: EraSelectorProps) {
  const { locale, t } = useTranslation();
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <div className="flex-1 flex flex-col gap-4 md:gap-5 max-w-7xl mx-auto w-full px-4 md:px-6 py-4 min-h-0">
      <header className="flex flex-col gap-1.5 text-center md:text-left flex-shrink-0">
        <motion.h2 
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="text-3xl md:text-5xl font-black uppercase tracking-tighter leading-none"
        >
          {t("eras.title")} <span className="text-intent-attention">{t("eras.titleAccent")}</span>
        </motion.h2>
        <div className="h-1.5 w-20 bg-intent-action mx-auto md:mx-0 shadow-hard"></div>
      </header>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 auto-rows-fr flex-1 min-h-0"
      >
        {eras.map((era) => (
          <motion.div
            key={era.name}
            variants={item}
            whileHover={{ x: -2, y: -2 }}
            whileTap={{ x: 1, y: 1 }}
            className="group relative flex flex-col border-structure border-black bg-white shadow-hard hover:shadow-[6px_6px_0_0_#000] active:shadow-[2px_2px_0_0_#000] transition-shadow duration-150 will-change-transform min-h-0"
          >
            {/* ERA HEADER (Arch Style) */}
            <div className="bg-black text-white px-4 py-3 text-center border-b-4 border-black flex-shrink-0">
              <h3 className="text-lg md:text-xl font-black uppercase tracking-widest">{translateEra(era.name, locale)}</h3>
            </div>

            <div className="p-5 md:p-6 flex flex-col flex-1 min-h-0">
              <p className="text-sm md:text-[13px] font-bold leading-snug opacity-70 mb-4 line-clamp-2 flex-shrink-0">
                {translateEraDescription(era.name, locale) || era.description}
              </p>

              {/* LISTA DE PERIODOS (TODOS) */}
              <div className="flex flex-col gap-1.5 flex-1 min-h-0 overflow-visible pb-1">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 mb-1 flex-shrink-0">{t("eras.periodsLabel")}</span>
                {era.periods.map((period) => (
                  <button
                    key={period.name}
                    onClick={() => onSelectEra(period.firstEventId)}
                    className="flex items-center justify-between p-2.5 text-[11px] font-black uppercase tracking-widest bg-canvas border-2 border-black hover:bg-intent-action hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0_0_#000] active:translate-x-[0px] active:translate-y-[0px] transition-all text-left flex-shrink-0 will-change-transform"
                  >
                    <span className="truncate pr-2">{translateCategory(period.name, locale)}</span>
                    <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
