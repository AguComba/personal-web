import { useLocation } from 'react-router'
import { modulos } from '@/layout/modulos.ts'

/**
 * El placeholder de los módulos que todavía no se construyeron.
 *
 * Son rutas reales y no ítems deshabilitados a propósito: es lo que permite
 * probar que el `try_files … /index.html` de nginx.conf devuelve el HTML al
 * entrar directo a `/notas` desde el celular. Cada etapa reemplaza el `element`
 * de su ruta en App.tsx y este componente no se toca.
 *
 * El texto sale de `modulos.ts` buscando por ruta, así que no duplica nada.
 */
export const EnConstruccion = () => {
  const { pathname } = useLocation()
  const modulo = modulos.find(({ ruta }) => ruta === pathname)

  return (
    <div className="mx-auto max-w-2xl space-y-2">
      <h1 className="font-medium text-xl">{modulo?.etiqueta ?? 'En construcción'}</h1>
      <p className="text-muted-foreground text-sm">
        {modulo ? `Se construye en la etapa ${modulo.etapa}.` : 'Todavía no está construido.'}
      </p>
    </div>
  )
}
