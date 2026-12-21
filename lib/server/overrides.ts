import { randomUUID } from "crypto";
import { createServerClient } from "@/lib/supabase/server";
import { fallbackStore } from "./fallback-store";
import type { IpsOverrideDto } from "@/lib/types/domain";

export type CreateOverrideInput = {
  zoneId: string;
  level: 1 | 2 | 3;
  reason: string;
  createdBy: string;
  expiresAt: string;
};

export async function listActiveOverrides(now = new Date()): Promise<IpsOverrideDto[]> {
  const iso = now.toISOString();
  const supabase = createServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("safety_overrides")
      .select("id, zone_id, level, reason, created_by, active, created_at, expires_at")
      .eq("active", true)
      .gt("expires_at", iso)
      .order("created_at", { ascending: false });
    if (error) return [];
    type Row = {
      id: string;
      zone_id: string;
      level: number;
      reason: string;
      created_by: string;
      active: boolean;
      created_at: string;
      expires_at: string;
    };
    return ((data ?? []) as Row[]).map((r) => ({
      id: r.id,
      zoneId: r.zone_id,
      level: (r.level === 2 ? 2 : r.level === 3 ? 3 : 1) as 1 | 2 | 3,
      reason: r.reason,
      createdBy: r.created_by,
      active: r.active,
      createdAt: r.created_at,
      expiresAt: r.expires_at,
    }));
  }
  return fallbackStore()
    .overrides.filter((o) => o.active && new Date(o.expiresAt).getTime() > now.getTime())
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function createOverride(input: CreateOverrideInput): Promise<IpsOverrideDto> {
  const now = new Date().toISOString();
  const dto: IpsOverrideDto = {
    id: randomUUID(),
    zoneId: input.zoneId,
    level: input.level,
    reason: input.reason,
    createdBy: input.createdBy,
    active: true,
    createdAt: now,
    expiresAt: input.expiresAt,
  };
  const supabase = createServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("safety_overrides")
      .insert({
        id: dto.id,
        zone_id: dto.zoneId,
        level: dto.level,
        reason: dto.reason,
        created_by: dto.createdBy,
        active: true,
        created_at: dto.createdAt,
        expires_at: dto.expiresAt,
      })
      .select("id")
      .single();
    if (error) throw new Error(`No se pudo guardar la anulación: ${error.message}`);
    void data;
    return dto;
  }
  fallbackStore().overrides.push(dto);
  return dto;
}
