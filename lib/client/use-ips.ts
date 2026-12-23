"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ZoneIpsPayload } from "@/lib/safety/ips";

export type IpsApiResponse = {
  ok: boolean;
  generatedAt: string;
  fetchedAt: string;
  source: string;
  cacheTtlSec: number;
  zones: ZoneIpsPayload[];
  errors?: string[];
  notes?: {
    officialAlertsIntegrated: boolean;
    officialAlertsSource?: string | null;
    officialAlertsFetchedAt?: string | null;
    officialAlerts?: Array<{
      area: string;
      event: string;
      severity: "amarilla" | "naranja" | "roja";
      onset: string | null;
      expires: string | null;
    }>;
    disclaimer: string;
  };
};

export type IpsState = {
  data: IpsApiResponse | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  reload: () => void;
};

const REFRESH_MS = 5 * 60 * 1000;

/** Hook compartido para el IPS (una sola petición por página, refresco cada 5 min). */
export function useIps(): IpsState {
  const [data, setData] = useState<IpsApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasData = useRef(false);

  const load = useCallback(async () => {
    if (hasData.current) setRefreshing(true);
    try {
      const res = await fetch("/api/safety/ips", { cache: "no-store" });
      const payload = (await res.json().catch(() => null)) as IpsApiResponse | null;
      if (!res.ok || !payload?.ok || !Array.isArray(payload.zones)) {
        throw new Error(payload ? "No se pudo calcular el IPS" : `HTTP ${res.status}`);
      }
      hasData.current = true;
      setData(payload);
      setError(null);
    } catch (err) {
      // Nunca se muestran datos antiguos como si fueran actuales: si falla el refresco
      // se conserva el último dato marcándolo como desactualizado.
      setError(err instanceof Error ? err.message : "Sin conexión con el servicio meteorológico");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") void load();
    }, REFRESH_MS);
    const onOnline = () => void load();
    window.addEventListener("online", onOnline);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("online", onOnline);
    };
  }, [load]);

  return { data, loading, refreshing, error, reload: () => void load() };
}
