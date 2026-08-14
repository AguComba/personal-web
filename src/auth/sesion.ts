import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { pedir } from '@/api/cliente.ts'

// Copiados a mano de api/README.md: los dos repos son independientes, no hay
// paquete compartido ni cliente generado (alcance §3).
export const loginSchema = z.object({
  password: z.string().min(1),
})

const sesionSchema = z.object({
  autenticado: z.boolean(),
})

export const claveSesion = ['sesion']

export const useSesion = () =>
  useQuery({
    queryKey: claveSesion,
    queryFn: async () => sesionSchema.parse(await pedir('/auth/sesion')),
    // No hay nada que revalidar por tiempo: la sesión solo cambia por login,
    // logout o un 401, y los tres escriben esta entrada de la cache a mano.
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  })

export const useLogin = () => {
  const cache = useQueryClient()

  return useMutation({
    mutationFn: (password: string) =>
      pedir('/auth/login', {
        method: 'POST',
        body: JSON.stringify(loginSchema.parse({ password })),
      }),
    onSuccess: () => cache.setQueryData(claveSesion, { autenticado: true }),
  })
}

export const useLogout = () => {
  const cache = useQueryClient()

  return useMutation({
    mutationFn: () => pedir('/auth/logout', { method: 'POST' }),
    onSuccess: () => {
      cache.setQueryData(claveSesion, { autenticado: false })

      // Los datos de la sesión anterior no tienen por qué quedar en memoria, y la
      // próxima sesión los vuelve a pedir. Se van con removeQueries y no con
      // clear(): clear() también tira la entrada de la sesión, y el observador ya
      // montado se queda enganchado a la entrada vieja mostrando la app como si
      // nada. Todo menos la sesión, entonces.
      cache.removeQueries({ predicate: (query) => query.queryKey[0] !== claveSesion[0] })
    },
  })
}
