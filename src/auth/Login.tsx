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
    <main className="grid min-h-dvh place-items-center bg-white p-6 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <form onSubmit={enviar} noValidate className="w-full max-w-xs space-y-4">
        <div className="space-y-1">
          <h1 className="font-medium text-lg">personal</h1>
          <p className="text-neutral-500 text-sm">Entrá con tu contraseña.</p>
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
          className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-base outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:focus:border-neutral-100"
        />

        {mensaje && (
          <p role="alert" className="text-red-600 text-sm dark:text-red-400">
            {mensaje}
          </p>
        )}

        <button
          type="submit"
          disabled={login.isPending}
          className="w-full rounded-md bg-neutral-900 px-3 py-2 font-medium text-sm text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
        >
          {login.isPending ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  )
}
