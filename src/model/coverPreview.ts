import { create } from 'zustand'

/*
 * Opening percentage (0-100) of window coverings that have no cover motor bound, switched on this screen only.
 * The counterpart of localDevices.ts for a continuous position: nothing is stored in the plan, nothing is sent to HA,
 * and a bound motor always takes over. The 3D shade and the room lighting read this through the scene so that a local
 * change is animated by the same useFollow path as a real motor.
 */

interface CoverPreview {
  /** Opening percentage by item id. */
  pos: Record<string, number>
  set: (id: string, pos: number) => void
  clear: (id: string) => void
}

export const useCoverPreview = create<CoverPreview>((set) => ({
  pos: {},
  set: (id, pos) => set((s) => ({ pos: { ...s.pos, [id]: Math.max(0, Math.min(100, pos)) } })),
  clear: (id) =>
    set((s) => {
      const pos = { ...s.pos }
      delete pos[id]
      return { pos }
    }),
}))
