import { useForm } from 'react-hook-form'
import { ErrorApi } from '@/api/cliente.ts'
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

        <input
          {...register('password', { required: 'Escribí la contraseña.' })}
          type="password"
          autoComplete="current-password"
          // biome-ignore lint/a11y/noAutofocus: es el único campo de la pantalla
          autoFocus
          aria-label="Contraseña"
          aria-invalid={mensaje !== null && mensaje !== undefined}
          // text-base y no text-sm: abajo de 16px iOS hace zoom al enfocar el input.
          className="w-full rounded-md border border-input bg-card px-3 py-2 text-base aria-invalid:border-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        />

        {mensaje && (
          <p role="alert" className="text-destructive text-sm">
            {mensaje}
          </p>
        )}

        <button
          type="submit"
          disabled={login.isPending}
          // min-h-11 son los 44px de área táctil mínima.
          className="min-h-11 w-full rounded-md bg-primary px-3 py-2 font-medium text-primary-foreground text-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50"
        >
          {login.isPending ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  )
}
