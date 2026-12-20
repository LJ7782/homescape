import { domainOf, num } from '@/ha/derive'
import type { HassEntity } from '@/ha/types'

/*
 * One place that reads the state of a window covering motor. The 3D shade, the room lighting and the inspector all need
 * the same opening percentage; keeping the conversion here avoids three copies drifting apart (model/coverPreview.ts
 * holds the local, this-screen-only value used when no motor is bound).
 */

/** Minimal entity view needed here; a scene Visual and a bare HassEntity both fit. */
export interface CoverSource {
  domain?: string
  state?: string
  attrs?: Record<string, unknown>
  related?: HassEntity[]
}

export interface CoverState {
  /** 0 = closed, 100 = fully open. */
  pos: number
  /** 0 = slats closed / bands aligned, 100 = slats open / bands half-covered; null when the motor reports none. */
  tilt: number | null
}

/** Opening used when no motor is bound: drapes are drawn, a roller is mostly up, slats are down. */
export function defaultCoverPos(variant?: string): number {
  return variant === 'curtain' ? 90 : variant === 'roller' ? 75 : 0
}

/**
 * Opening percentage and tilt of the cover motor bound to a window (main entity or one of the extras).
 * Returns null when there is no cover: the caller then uses defaultCoverPos(variant).
 * Pure: no store, no scene types — shared by the 3D scene, room lighting and the inspector.
 */
export function coverState(src: CoverSource): CoverState | null {
  const e = src.domain === 'cover' ? { state: src.state ?? '', attributes: src.attrs ?? {} } : src.related?.find((x) => domainOf(x.entity_id) === 'cover')
  if (!e) return null
  const pos = num(e.attributes.current_position) ?? (e.state === 'open' || e.state === 'opening' ? 100 : e.state === 'closing' ? 50 : 0)
  return { pos: Math.min(100, Math.max(0, pos)), tilt: num(e.attributes.current_tilt_position) }
}
