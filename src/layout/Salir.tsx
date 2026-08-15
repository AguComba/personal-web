import { LogOut } from 'lucide-react'
import { useLogout } from '@/auth/sesion.ts'
import { Button } from '@/components/ui/button.tsx'

/**
 * El botón de cerrar sesión. Aparece en el encabezado en celular y al pie del
 * rail en desktop: son dos lugares, así que vive en su propio componente.
 */
export const Salir = () => {
  const logout = useLogout()

  return (
    <Button
      variant="ghost"
      // Cuadrado de 44px en celular; en desktop se estira y suma la etiqueta.
      size="icon"
      onClick={() => logout.mutate()}
      disabled={logout.isPending}
      // El ícono solo no dice nada a un lector de pantalla, y en desktop el
      // texto va al lado pero en celular no.
      aria-label="Cerrar sesión"
      className="text-muted-foreground md:w-full md:justify-start md:px-3"
    >
      <LogOut aria-hidden />
      <span className="hidden md:inline">Cerrar sesión</span>
    </Button>
  )
}
