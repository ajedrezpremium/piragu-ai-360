import type { SupabaseClient } from "@supabase/supabase-js";
import { BALIZAS_INICIALES, ZONAS_PELIGROSAS } from "@/lib/data/balizas";
import { DIRECTORIO } from "@/lib/data/directorio";
import { GALERIA } from "@/lib/data/galeria";
import { OFERTA_TURISTICA, OPERADORES } from "@/lib/data/turismo";
import { createServerClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { adminTokenMatches, configuredAdminToken } from "@/lib/server/admin";
import { clientIpFromHeaders } from "@/lib/security/sanitize";
import { rateLimit } from "@/lib/security/rate-limit";
import { jsonError, jsonOk, rateLimitResponse } from "@/lib/server/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/admin/seed · siembra idempotente del catálogo de lib/data/* en Supabase.
 * Solo administración (cabecera x-admin-token = ADMIN_TOKEN) y requiere Supabase.
 */

async function upsertAll(
  supabase: SupabaseClient,
  table: string,
  rows: Array<Record<string, unknown>>
): Promise<number> {
  if (rows.length === 0) return 0;
  // Lotes pequeños: el catálogo completo cabe en uno o dos envíos por tabla.
  const CHUNK = 200;
  for (let i = 0; i < rows.length; i += CHUNK) {
    const { error } = await supabase.from(table).upsert(rows.slice(i, i + CHUNK), { onConflict: "id" });
    if (error) throw new Error(`${table}: ${error.message}`);
  }
  return rows.length;
}

export async function GET() {
  return jsonError(405, "Método no permitido", { code: "method_not_allowed" });
}

export async function POST(req: Request) {
  const ip = clientIpFromHeaders(req.headers);
  const rl = await rateLimit(ip, { limit: 6, windowMs: 60_000, prefix: "admin-seed" });
  if (!rl.success) return rateLimitResponse(rl.retryAfterSec, rl.limit);

  const expected = configuredAdminToken();
  if (!expected) {
    return jsonError(503, "La siembra no está configurada (define ADMIN_TOKEN).", { code: "not_configured" });
  }
  if (!adminTokenMatches(expected, req.headers.get("x-admin-token"))) {
    return jsonError(401, "No autorizado", { code: "unauthorized" });
  }
  if (!isSupabaseServerConfigured()) {
    return jsonError(503, "Supabase no está configurado en este entorno.", { code: "persistence_unavailable" });
  }
  const supabase = createServerClient();
  if (!supabase) {
    return jsonError(503, "Supabase no está configurado en este entorno.", { code: "persistence_unavailable" });
  }

  try {
    const counts: Record<string, number> = {};
    counts.directory_entities = await upsertAll(
      supabase,
      "directory_entities",
      DIRECTORIO.map((e) => ({
        id: e.id,
        name: e.nombre,
        type: e.tipo,
        scope: e.ambito,
        city: e.ciudad,
        province: e.provincia ?? null,
        country: e.pais,
        description_gl: e.descripcion.gl,
        description_es: e.descripcion.es,
        description_en: e.descripcion.en,
        website: e.web,
        email: e.email ?? null,
        phone: e.telefono ?? null,
        verified: e.verificada,
        tags: e.etiquetas,
      }))
    );

    counts.tourism_operators = await upsertAll(
      supabase,
      "tourism_operators",
      OPERADORES.map((o) => ({
        id: o.id,
        directory_entity_id: o.directorioId ?? null,
        name: o.nombre,
        kind: o.tipo,
        zone: o.zona,
        city: o.ciudad,
        description_gl: o.descripcion.gl,
        description_es: o.descripcion.es,
        description_en: o.descripcion.en,
        web: o.web ?? null,
        email: o.email ?? null,
        phone: o.telefono ?? null,
        verified: o.verificada,
      }))
    );

    counts.tourism_offers = await upsertAll(
      supabase,
      "tourism_offers",
      OFERTA_TURISTICA.map((o) => ({
        id: o.id,
        operator_id: o.operadorId,
        name: o.nombre,
        segment: o.segmento,
        category: o.categoria,
        zone: o.zona,
        level: o.nivel,
        duration_min: o.duracionMin,
        distance_km: o.distanciaKm ?? null,
        frequency_gl: o.frecuencia?.gl ?? null,
        frequency_es: o.frecuencia?.es ?? null,
        frequency_en: o.frecuencia?.en ?? null,
        price: o.precio,
        price_unit: o.unidadPrecio,
        places_per_slot: o.plazasPorTurno,
        slots: o.horarios,
        description_gl: o.descripcion.gl,
        description_es: o.descripcion.es,
        description_en: o.descripcion.en,
        tags: o.etiquetas,
        featured: o.destacada ?? false,
        is_new: o.nueva ?? false,
      }))
    );

    counts.hazard_zones = await upsertAll(
      supabase,
      "hazard_zones",
      ZONAS_PELIGROSAS.map((z) => ({
        id: z.id,
        name_gl: z.nombre.gl,
        name_es: z.nombre.es,
        name_en: z.nombre.en,
        kind: z.tipo,
        level: z.nivel,
        center_lat: z.lat,
        center_lon: z.lon,
        radius_km: z.radioKm,
        recommendation_gl: z.recomendacion.gl,
        recommendation_es: z.recomendacion.es,
        recommendation_en: z.recomendacion.en,
        active: true,
      }))
    );

    counts.gps_beacons = await upsertAll(
      supabase,
      "gps_beacons",
      BALIZAS_INICIALES.map((b) => ({
        id: b.id,
        boat_name: b.embarcacion,
        athlete_name: b.deportista,
        club_name: b.club,
        boat_type: b.tipo,
        activity: b.actividad,
        status: b.estado,
        last_lat: b.lat,
        last_lon: b.lon,
        heading_deg: b.rumbo,
        speed_knots: b.velocidadNudos,
        battery_pct: b.bateria,
        last_seen_at: new Date(Date.now() - b.ultimaSenalSeg * 1000).toISOString(),
        zone_label: b.zona,
      }))
    );

    counts.gallery_items = await upsertAll(
      supabase,
      "gallery_items",
      GALERIA.map((g, i) => ({
        id: g.id,
        src: g.src,
        category: g.categoria,
        title_gl: g.titulo.gl,
        title_es: g.titulo.es,
        title_en: g.titulo.en,
        description_gl: g.descripcion.gl,
        description_es: g.descripcion.es,
        description_en: g.descripcion.en,
        alt_gl: g.alt.gl,
        alt_es: g.alt.es,
        alt_en: g.alt.en,
        location: g.lugar,
        sort_order: i,
      }))
    );

    const total = Object.values(counts).reduce((acc, n) => acc + n, 0);
    return jsonOk({ seededAt: new Date().toISOString(), total, counts });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido";
    return jsonError(500, `No se pudo sembrar la base de datos: ${message}`, { code: "seed_failed" });
  }
}
