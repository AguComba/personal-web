import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

/**
 * El preview de RF-N2. `react-markdown` no usa `dangerouslySetInnerHTML`: parsea
 * a un árbol de React y descarta el HTML embebido, así que lo que se escribe en
 * una nota no puede inyectar nada.
 *
 * Los estilos salen de la clase `.markdown` de `index.css` y no de utilidades
 * acá: el HTML lo genera la librería, así que no hay dónde colgarle clases.
 */
export const Vista = ({ contenido }: { contenido: string }) => {
  if (!contenido.trim()) {
    return <p className="text-muted-foreground text-sm">Todavía no escribiste nada.</p>
  }

  return (
    <div className="markdown">
      <Markdown remarkPlugins={[remarkGfm]}>{contenido}</Markdown>
    </div>
  )
}
