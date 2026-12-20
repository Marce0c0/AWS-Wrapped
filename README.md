# AWS Cloud Wrapped 2026

![Tu AWS Cloud Wrapped 2026](docs/img/hero.png)

Escribes tu nombre y la app te dice qué servicio de AWS eres. No hay login, no hay correo, no hay backend y no se guarda nada. Todo se inventa en el navegador con el nombre que pusiste.

Lo hicimos en **AWS User Group Cochabamba** para que cada integrante tenga algo que mandar al grupo de WhatsApp después de un meetup. El objetivo es que dé risa y que lo compartan, no que sea preciso.

## Qué pasa cuando le das al botón

![Los seis slides](docs/img/flow.png)

1. **Factura.** Te dice cuánto pagarías si la comunidad cobrara cada meetup (entre Bs. 180 y Bs. 650 cada uno). El contador sube, sale `ERROR 402 · PAGO REQUERIDO` y el mensaje "No sé, pero creo que fue mucho."
2. **Línea de tiempo.** Tu primer meetup inventado y tu mes más activo.
3. **Arquetipo.** Qué servicio de AWS eres, con rareza, habilidad especial y debilidad.
4. **Meme.** El que mejor te describe.
5. **Ranking.** Tu lugar en la comunidad y un `forecast --year 2027` absurdo.
6. **Recibo.** Para descargar como PNG 9:16 o compartir en Stories.

Los números, los eventos y los textos cambian en cada intento. Con el mismo nombre te puede tocar Root Account un día y Lambda en Cold Start al siguiente.

## Los 9 arquetipos

![Las 9 cartas](docs/img/cards.png)

Cada arquetipo tiene su propio rango de estadísticas (Uptime, Hype, Networking), 2 subtítulos, 3 sellos, 4 textos, 4 habilidades, 4 debilidades y 3 pies de foto. Cada uno tiene una rareza propia, pero el 40% de las veces se sortea otra, así que no todos los "Root Account" son Mythic.

## Los 10 memes

![Los 10 memes](docs/img/memes.png)

Son plantillas clásicas con textos nuestros. Ninguna imagen está generada con IA. Están en `public/assets/memes/` en WebP.

## Correrlo

Necesitas Node 20 o superior y [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm run dev      # http://localhost:5173
pnpm run build    # typecheck + build en dist/
```

`dist/` es estático. Sirve en cualquier hosting de archivos (Amplify, S3 + CloudFront, Netlify, GitHub Pages con SPA fallback a `/index.html`).

## Adaptarlo a tu comunidad

Edita `config/community.config.json`: nombre del grupo, ciudad, moneda, año, URL de Meetup, cuántos eventos hubo y cuántas horas dura cada uno. El logo está en `public/brand/`. Los textos, arquetipos y nombres de eventos inventados están en `src/data/demoWrapped.ts`, y el precio por meetup de la factura en la constante `MEETUP_PRICE_BS` del mismo archivo.

## Qué hay en el repo que no usa la demo

La primera versión usaba correos reales, un código de 6 dígitos y una base de datos Postgres en Amplify Gen 3 con los CSV de Meetup. Esa parte sigue aquí por si algún grupo la quiere, pero la demo no la toca:

- `scripts/` procesa los CSV de Meetup.
- `migrations/` y `amplify.jsonc` definen la base de datos.
- `src/services/wrappedService.ts` conserva el flujo de código por correo, sin usar.
- `docs/01` a `docs/04` explican el diseño y la arquitectura de aquella versión.

Nunca subas CSV reales de tu grupo. `.gitignore` ya excluye `data_private/` y `*.csv`.

## Licencia

MIT.
