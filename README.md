# Josué Luna · Plantilla web de asesor inmobiliario

Página de muestra de marca personal para un asesor inmobiliario de ProMax en Guatemala. Es un sitio estático (HTML, CSS y JavaScript, sin compilar) listo para GitHub Pages.

## Páginas

| Archivo | Qué es |
|---|---|
| `index.html` | Inicio: primer panel con buscador y formulario breve, Quién soy, destacadas, contacto |
| `propiedades.html` | Catálogo con buscador por texto, filtros y orden. Los filtros quedan en la URL |
| `propiedad.html?id=<slug>` | Ficha de una propiedad: galería, datos, WhatsApp, compartir y similares |

## Cómo cambiar los datos

Todo lo del asesor sale de **`datos/marca.json`**: nombre, título, empresa, especialidad, zonas, WhatsApp, correo, foto, texto de "Quién soy", cifras, colores y textos de SEO. Para adaptar la plantilla a otro asesor basta con cambiar ese archivo y las imágenes de `img/`.

- `whatsapp`: solo números con código de país, sin `+` ni espacios. Ejemplo: `50255551234`.
- `quienSoy`: separá los párrafos con una línea en blanco (`\n\n`).
- `colores`: se aplican como variables CSS (`--marino`, `--dorado`, `--plateado`, `--negro`, `--claro`).
- Fotos: reemplazá `img/josue.jpg` (retrato vertical 4:5, unos 800 × 1000 px), `img/logo.svg` y `img/og.jpg` (1200 × 630, es la imagen que aparece al compartir el enlace por WhatsApp).

**Excepción:** las etiquetas `<title>`, `<meta name="description">`, Open Graph y el JSON-LD del `<head>` también están escritas en cada HTML, porque WhatsApp y otros servicios leen la página sin ejecutar JavaScript. Si cambiás de asesor, actualizalas también.

### Propiedades

Están en **`datos/propiedades.json`**. Más adelante este archivo se va a llenar desde Notion, así que mantené exactamente estos campos:

`codigo`, `slug`, `titulo`, `estado`, `operacion`, `tipo`, `zona`, `sector`, `precio`, `moneda`, `mostrarPrecio`, `habitaciones`, `banos`, `parqueos`, `construccionM2`, `terrenoM2`, `descripcion`, `amenidades`, `fotos`, `ubicacionMapa`, `destacada`.

- `estado`: `Borrador`, `Publicada`, `Reservada` o `Vendida`. Solo se muestran `Publicada` y `Reservada`.
- `operacion`: `Venta` o `Renta` (la renta se muestra "/ mes").
- `moneda`: `Q` o `US$`. Para ordenar por precio se convierte US$ a Q con 7.70; nunca se muestra convertido.
- `mostrarPrecio: false` muestra "Precio a consultar".
- Los números en `0` (por ejemplo `terrenoM2` en un apartamento) se ocultan en la ficha.
- `ubicacionMapa`: URL de inserción de Google Maps (`https://www.google.com/maps?q=...&output=embed`). Vacío, el mapa se oculta.
- "Más recientes" ordena por el número del código (el más alto primero).

## Formularios

No hay servidor: al enviar, el formulario se valida, arma un mensaje y abre WhatsApp con el texto listo. En `js/datos.js` hay un comentario `// TODO: conectar al worker` donde después se enviarán los datos a un servidor.

## Probar en tu computadora

Las páginas leen los JSON con `fetch`, así que hay que abrirlas desde un servidor local (no con doble clic):

```
python3 -m http.server 8000
```

y abrir `http://localhost:8000/`.

## Publicar en GitHub Pages

```
git init -b main
git add .
git commit -m "Plantilla inicial Josué Luna"
gh repo create josue-luna --public --source=. --push
gh api -X POST repos/{usuario}/josue-luna/pages -f "source[branch]=main" -f "source[path]=/"
```

Cuando `gh api repos/{usuario}/josue-luna/pages` diga `"status": "built"`, el sitio queda en `https://{usuario}.github.io/josue-luna/`.

Todas las rutas son relativas (`./css/...`), así que funciona dentro de la subcarpeta del repositorio. El archivo `.nojekyll` evita que GitHub procese el sitio con Jekyll.

## Versión final

En la versión final, cada propiedad tendrá su propia página generada (`/propiedades/casa-en-venta-zona-16-jl001/`) para que Google la indexe y WhatsApp muestre su foto. En esta muestra se usa `?id=`.
