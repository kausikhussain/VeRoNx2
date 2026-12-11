"use client";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useWardrobeStore } from "@/store/wardrobeStore";
import { products } from "@/data/products";
import type { Product } from "@/types";
import { TryNowStudio } from "./TryNowStudio";

export type TryNowStageView = "model" | "garment" | "compare" | "details";

type OpenTryNowOptions = {
  /** Additional products to equip together as a complete look */
  lookProducts?: Product[];
  /** Initial stage view mode */
  initialView?: TryNowStageView;
  /** Trigger element to restore focus to on close */
  trigger?: HTMLElement | null;
};

type TryNowContextValue = {
  isOpen: boolean;
  viewMode: TryNowStageView;
  setViewMode: (mode: TryNowStageView) => void;
  openTryNow: (product?: Product | null, options?: OpenTryNowOptions) => void;
  closeTryNow: () => void;
};

const TryNowContext = createContext<TryNowContextValue | null>(null);

export function TryNowProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState(0);
  const [viewMode, setViewMode] = useState<TryNowStageView>("model");
  const triggerElRef = useRef<HTMLElement | null>(null);

  const openTryNow = useCallback(
    (product?: Product | null, options?: OpenTryNowOptions) => {
      if (options?.trigger) {
        triggerElRef.current = options.trigger;
      } else if (
        typeof document !== "undefined" &&
        document.activeElement instanceof HTMLElement
      ) {
        triggerElRef.current = document.activeElement;
      }

      const store = useWardrobeStore.getState();

      if (options?.lookProducts && options.lookProducts.length > 0) {
        store.resetOutfit();
        for (const item of options.lookProducts) {
          store.equipItem(item);
        }
        if (product) {
          store.setActivePreviewProduct(product);
        }
      } else if (product) {
        store.equipItem(product);
      } else {
        const equipped = Object.values(store.outfit).filter(Boolean) as Product[];
        if (equipped.length === 0) {
          store.equipItem(products[0]);
        }
      }

      setViewMode(options?.initialView || "model");
      setSessionId((n) => n + 1);
      setIsOpen(true);
    },
    []
  );

  const closeTryNow = useCallback(() => {
    setIsOpen(false);
    const origin = triggerElRef.current;
    triggerElRef.current = null;
    if (origin && typeof origin.focus === "function") {
      window.setTimeout(() => {
        if (document.body.contains(origin)) {
          origin.focus();
        }
      }, 60);
    }
  }, []);

  const value = useMemo(
    () => ({ isOpen, viewMode, setViewMode, openTryNow, closeTryNow }),
    [isOpen, viewMode, openTryNow, closeTryNow]
  );

  return (
    <TryNowContext.Provider value={value}>
      {children}
      <TryNowStudio
        isOpen={isOpen}
        sessionId={sessionId}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onClose={closeTryNow}
      />
    </TryNowContext.Provider>
  );
}

export function useTryNow() {
  const ctx = useContext(TryNowContext);
  if (!ctx) {
    throw new Error("useTryNow must be used within TryNowProvider");
  }
  return ctx;
}
