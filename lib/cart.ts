"use client";
import { useEffect, useState } from "react";
export type CartItem = { id: string; name: string; price: number; qty: number };
const KEY = "gp_cart";
export function readCart(): CartItem[] { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } }
export function writeCart(c: CartItem[]) { localStorage.setItem(KEY, JSON.stringify(c)); window.dispatchEvent(new Event("cart")); }
export function useCart() {
  const [items, set] = useState<CartItem[]>([]);
  useEffect(() => { const f = () => set(readCart()); f(); window.addEventListener("cart", f); return () => window.removeEventListener("cart", f); }, []);
  return items;
}
