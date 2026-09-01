import { useQuery } from '@tanstack/react-query'
import { pedir } from '@/api/cliente.ts'
import { resultadosSchema } from './busqueda.ts'

/**
 * RF-X1. La clave no cuelga de `['notas']` ni de `['tareas']`: es una lectura de
 * los dos módulos y no se invalida con ninguno. Que una nota editada en otra
 * pestaña no se refresque en una búsqueda ya hecha no le importa a nadie —lo que
 * se hace con un resultado es abrirlo—, y su `staleTime` la vuelve a pedir sola.
 */
export const claveBusqueda = ['busqueda']

export const useBusqueda = (q: string) =>
  useQuery({
    queryKey: [...claveBusqueda, q],
    queryFn: async () =>
      resultadosSchema.parse(await pedir(`/busqueda?q=${encodeURIComponent(q)}`)),
    // Sin texto no se pregunta nada: el backend devolvería las dos listas
    // vacías igual, pero es una ida a la Pi por cada pantalla que se abre.
    enabled: q.length > 0,
    staleTime: 30_000,
    // Mientras se escribe la lista no se vacía: se muestra lo anterior hasta
    // que llega lo nuevo.
    placeholderData: (anterior) => anterior,
  })
