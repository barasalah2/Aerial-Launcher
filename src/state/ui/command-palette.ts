import { create } from 'zustand'

export type UICommandPaletteState = {
  open: boolean

  setOpen: (value: boolean) => void
}

export const useUICommandPaletteStore = create<UICommandPaletteState>()(
  (set) => ({
    open: false,

    setOpen: (open) => set({ open }),
  })
)
