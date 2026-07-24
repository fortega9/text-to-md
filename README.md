# Texto a Markdown

Herramienta local y ligera para transformar texto sin formato en Markdown estructurado. Está pensada para convertir notas, correos, actas o apuntes en un documento limpio que puedas copiar y pegar donde lo necesites.

No requiere instalación, cuenta ni conexión a un servidor: abre el archivo `index.html` en tu navegador y empieza a usarla.

## Características

- Convierte texto libre en Markdown de forma automática.
- Detecta títulos, listas con viñetas, listas numeradas, citas y párrafos.
- Ofrece dos modos de formato: estructura inteligente y formato simple.
- Muestra una previsualización legible del resultado.
- Permite copiar el Markdown o el texto limpio con un clic.
- Incluye atajo de teclado: `Ctrl + Enter` en Windows/Linux o `Cmd + Enter` en macOS.
- Procesa el texto en el navegador: no se envía a ningún servidor.
- Puede traducir el contenido de salida al inglés si el navegador incorpora la API local `window.Translator`.

## Capturas

Las capturas destinadas al repositorio se guardan en [`capturas/`](capturas/). La carpeta ya está incluida para que Git mantenga esa estructura.

> Nota: la funcionalidad de traducción al inglés depende de que el navegador proporcione un traductor local compatible. Si no está disponible, la herramienta muestra un aviso y no envía el texto a servicios externos.

## Uso rápido

1. Descarga o clona este repositorio.
2. Abre `index.html` con un navegador moderno.
3. Pega el texto en el panel **Tu texto**.
4. Elige el idioma de salida y el modo de formato.
5. Pulsa **Convertir** o usa `Ctrl/Cmd + Enter`.
6. Revisa la previsualización y pulsa **Copiar Markdown** o **Copiar texto**.

## Ejemplo

Texto de entrada:

```text
Reunión de proyecto
Hemos acordado lanzar la prueba el viernes.
- Ana prepara el contenido
- Carlos valida las métricas
```

Resultado con **Estructura inteligente**:

```md
# Reunión de proyecto

Hemos acordado lanzar la prueba el viernes.

- Ana prepara el contenido
- Carlos valida las métricas
```

## Modos de formato

| Modo | Comportamiento |
| --- | --- |
| **Estructura inteligente** | Identifica encabezados breves y los convierte en títulos Markdown. Conserva listas, citas y encabezados ya escritos en Markdown. |
| **Solo párrafos y listas** | Conserva el contenido en párrafos, listas, citas y encabezados existentes sin promover frases a títulos. |

## Idiomas

- **Español:** genera el Markdown directamente a partir del texto introducido.
- **English:** primero genera la estructura Markdown y después intenta traducir el contenido al inglés mediante la capacidad local del navegador. Los prefijos Markdown (`#`, `>`, `-`, `1.`) se conservan.

La opción English no usa una API externa ni consume créditos. Su disponibilidad depende del navegador y de sus paquetes de idioma instalados.

## Privacidad

La conversión se ejecuta en el propio navegador. El proyecto no tiene backend, base de datos, analítica ni llamadas a APIs externas para procesar el texto.

La hoja de estilos importa tipografías desde Google Fonts; si el navegador tiene conexión podrá descargarlas. Esta carga no contiene el texto que escribas en la herramienta.

## Estructura del proyecto

```text
.
├── index.html          # Interfaz de la herramienta
├── styles.css          # Diseño y comportamiento responsive
├── app.js              # Conversión, copia y traducción local
├── markdown-icon.ico   # Icono para el acceso directo de Windows
├── capturas/           # Imágenes para la documentación
└── README.md           # Documentación del proyecto
```

## Compatibilidad

La conversión principal funciona en navegadores modernos con JavaScript habilitado. Para copiar el resultado se utiliza la API del portapapeles y existe una alternativa para navegadores que no la admiten.

La traducción al inglés requiere soporte para `window.Translator`; no todos los navegadores la incluyen actualmente. El resto de la herramienta seguirá funcionando con normalidad aunque no esté disponible.

## Desarrollo local

No hay dependencias ni proceso de compilación. Puedes editar los tres archivos principales y recargar `index.html` para comprobar los cambios:

- `index.html`
- `styles.css`
- `app.js`

## Licencia

Este repositorio no incluye una licencia todavía. Añade una licencia antes de distribuirlo o reutilizarlo públicamente si quieres definir de forma explícita sus condiciones de uso.
