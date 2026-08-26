import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem } from '@/types/cart.types'
import type { StateCreator } from 'zustand'

interface CartStore {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (variantId: string) => void
  updateQuantity: (variantId: string, quantity: number) => void
  clearCart: () => void
  setItems: (items: CartItem[]) => void
  totalItems: () => number
  subtotal: () => number
}

const storeCreator: StateCreator<CartStore, [], []> = (set, get) => ({
  items: [],

  addItem: (item) => set((state) => {
    const existing = state.items.find((i) => i.variantId === item.variantId)
    if (existing) {
      return {
        items: state.items.map((i) =>
          i.variantId === item.variantId
            ? { ...i, quantity: Math.min(i.quantity + item.quantity, 10) }
            : i
        ),
      }
    }
    return { items: [...state.items, item] }
  }),

  removeItem: (variantId) => set((state) => ({
    items: state.items.filter((i) => i.variantId !== variantId),
  })),

  updateQuantity: (variantId, quantity) => set((state) => ({
    items: state.items.map((i) =>
      i.variantId === variantId ? { ...i, quantity: Math.min(quantity, 10) } : i
    ),
  })),

  clearCart: () => set({ items: [] }),

  setItems: (items) => set({ items }),

  totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

  subtotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
})

export const useCartStore = create<CartStore>()(
  persist(storeCreator, { name: 'guest-cart' })
)
