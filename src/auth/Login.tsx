import { useForm } from 'react-hook-form'
import { ErrorApi } from '@/api/cliente.ts'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { useLogin } from './sesion.ts'

type Campos = { password: string }

const mensajeDeError = (error: Error | null) => {
  if (!error) return null
  if (!(error instanceof ErrorApi)) return 'Error inesperado'

  // El backend frena la fuerza bruta y dice cuánto falta: mostrarlo evita que
  // uno siga probando contra una puerta que ya no responde.
  if (error.status === 429 && error.reintentarEn) {
    return `Demasiados intentos. Probá de nuevo en ${error.reintentarEn} segundos.`
  }

  return error.message
}

export const Login = () => {
  const login = useLogin()
  const { formState, handleSubmit, register } = useForm<Campos>({
    defaultValues: { password: '' },
  })

  const enviar = handleSubmit(({ password }) => login.mutate(password))
  const mensaje = formState.errors.password?.message ?? mensajeDeError(login.error)

  return (
    <main className="grid min-h-dvh place-items-center bg-background p-6 text-foreground">
      <form onSubmit={enviar} noValidate className="w-full max-w-xs space-y-4">
        <div className="space-y-1">
          <h1 className="font-medium text-lg">personal</h1>
          <p className="text-muted-foreground text-sm">Entrá con tu contraseña.</p>
        </div>

        <Input
          {...register('password', { required: 'Escribí la contraseña.' })}
          type="password"
          autoComplete="current-password"
          // Es el único campo de la pantalla, así que enfocarlo no le roba el
          // foco a nada.
          autoFocus
          aria-label="Contraseña"
          aria-invalid={mensaje !== null && mensaje !== undefined}
        />

        {mensaje && (
          <p role="alert" className="text-destructive text-sm">
            {mensaje}
          </p>
        )}

        <Button type="submit" disabled={login.isPending} className="w-full">
          {login.isPending ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>
    </main>
  )
}
