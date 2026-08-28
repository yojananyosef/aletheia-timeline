"use client";

import { useState, useEffect, useMemo } from "react";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
  count?: number;
  total?: number;
  placeholder?: string;
}

export default function SearchBar({ value, onChange, count, total, placeholder = "Buscar..." }: SearchBarProps) {
  const [local, setLocal] = useState(value);

  useEffect(() => setLocal(value), [value]);

  // debounce 300ms
  useEffect(() => {
    const t = setTimeout(() => {
      if (local !== value) onChange(local);
    }, 300);
    return () => clearTimeout(t);
  }, [local, value, onChange]);

  // immediate on clear
  const handleClear = () => {
    setLocal("");
    onChange("");
  };

  return (
    <div className="relative flex items-center gap-2">
      <div className="relative flex-1 flex items-center">
        <Search className="absolute left-3 size-4 opacity-40 pointer-events-none" />
        <input
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2.5 bg-white border-2 border-black shadow-hard text-sm font-medium placeholder:opacity-40 focus:outline-none focus:shadow-[4px_4px_0_0_#000] transition-shadow min-h-[44px]"
          aria-label="Buscar eventos"
        />
        {local && (
          <button onClick={handleClear} className="absolute right-2 p-1.5 border-2 border-black bg-white shadow-hard hover:bg-black hover:text-white transition-colors" aria-label="Limpiar búsqueda">
            <X className="size-3.5" />
          </button>
        )}
      </div>
      {typeof count === "number" && typeof total === "number" && value && (
        <span className="hidden md:inline-flex text-xs font-black tracking-widest uppercase bg-black text-white px-2 py-1 shrink-0">
          {count}/{total}
        </span>
      )}
    </div>
  );
}

function stripAccents(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function accentInsensitivePattern(query: string) {
  const map: Record<string, string> = {
    a: "[aáàäâãå]",
    e: "[eéèëê]",
    i: "[iíìïî]",
    o: "[oóòöôõ]",
    u: "[uúùüû]",
    n: "[nñ]",
    c: "[cç]",
  };
  return stripAccents(query)
    .split("")
    .map((ch) => {
      const lower = ch.toLowerCase();
      if (map[lower]) return map[lower];
      // escape regex special
      return ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("");
}

export function highlight(text: string, query: string) {
  if (!query) return text;
  const pattern = accentInsensitivePattern(query);
  if (!pattern) return text;
  const regex = new RegExp(`(${pattern})`, "gi");
  const parts = text.split(regex);
  // Need to reset regex lastIndex for test
  return parts.map((part, i) => {
    // test each part with regex (without global state issues, create new regex)
    const testRegex = new RegExp(`^${pattern}$`, "i");
    const isMatch = testRegex.test(part);
    return isMatch ? (
      <mark key={i} className="bg-intent-action px-0.5">
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    );
  });
}
