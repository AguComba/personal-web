import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Junta clases y resuelve los conflictos de Tailwind quedándose con la última.
 * Es lo que permite que un `<Button className="w-full">` pise la clase de la
 * variante en vez de depender del orden en que Tailwind emitió el CSS.
 *
 * Es la utilidad que esperan los componentes de shadcn/ui cuando se copian al
 * repo: la ruta `@/lib/utils` está en `components.json`.
 */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))
