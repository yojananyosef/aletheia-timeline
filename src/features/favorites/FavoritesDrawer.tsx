"use client";

import { useFavorites } from "./FavoritesContext";
import { Star, Trash2, X } from "lucide-react";

export function FavoritesDrawer({
  open,
  onClose,
  onSelect,
  events,
}: {
  open: boolean;
  onClose: () => void;
  onSelect?: (id: string) => void;
  events: { id: string; title: string; date: string }[];
}) {
  const { favorites, toggle, clear } = useFavorites();
  const list = events.filter((e) => favorites.has(e.id));

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-[88vw] max-w-[420px] bg-canvas border-l-4 border-black shadow-hard flex flex-col h-full">
        <div className="flex items-center justify-between p-5 border-b-4 border-black bg-white">
          <h3 className="text-lg font-black uppercase tracking-tighter flex items-center gap-2">
            <Star className="size-5 fill-black" />
            Favoritos ({list.length})
          </h3>
          <button onClick={onClose} className="p-2 border-2 border-black bg-white shadow-hard hover:bg-black hover:text-white transition-colors" aria-label="Cerrar">
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {list.length === 0 ? (
            <p className="text-sm opacity-60 font-medium p-6 text-center border-2 border-dashed border-black/20">Sin favoritos. Marca ★ en cualquier card.</p>
          ) : (
            list.map((e) => (
              <div key={e.id} className="flex items-center justify-between p-3 bg-white border-2 border-black shadow-hard gap-3 hover:shadow-[4px_4px_0_0_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all">
                <button onClick={() => onSelect?.(e.id)} className="flex-1 min-w-0 text-left">
                  <p className="text-xs font-black uppercase tracking-widest opacity-60">{e.date}</p>
                  <p className="text-sm font-bold truncate hover:underline">{e.title}</p>
                </button>
                <button onClick={() => toggle(e.id)} className="p-2 border-2 border-black bg-white hover:bg-black hover:text-white transition-colors shrink-0" aria-label={`Quitar ${e.title}`}>
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {list.length > 0 && (
          <div className="p-4 border-t-4 border-black bg-white flex gap-3">
            <button onClick={clear} className="flex-1 py-3 border-2 border-black bg-white font-black text-xs uppercase tracking-widest shadow-hard hover:bg-black hover:text-white transition-colors">
              Limpiar
            </button>
            <button onClick={onClose} className="flex-1 py-3 border-2 border-black bg-black text-white font-black text-xs uppercase tracking-widest shadow-hard">
              Cerrar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
