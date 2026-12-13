### Yona-Zakkart
# Yonathan Sánchez — Portfolio

- Software Development Engineering Student — UNIVO

## Stack del sitio

- HTML5 + CSS3 (mobile-first)
- JavaScript vanilla
- i18n (EN / ES)
- Formspree (contacto)
- Desplegado en Vercel

## Estructura

```
Yona-Zakkart/
├── index.html            # Home: hero, stack, focus, formación, trabajo, contacto
├── work.html             # Todos los proyectos + filtros por categoría (?c=personal)
├── certifications.html   # Certificaciones por academia + eventos
├── css/styles.css        # Design tokens + estilos (mobile-first)
├── js/
│   ├── icons.js          # Iconos del stack (extraídos de assets/screenshots/tech-stack.svg)
│   ├── data.js           # Contenido: proyectos, categorías, servicios, formación, eventos
│   ├── i18n.js           # Traducciones y toggle EN/ES
│   └── main.js           # Render, tabs del stack, carrusel y header
├── assets/
│   ├── covers/           # Portadas 1280×640 (2:1)
│   ├── logos/            # Logos de UNIVO y Kodigo (placeholder)
│   ├── events/           # Imagen de eventos (placeholder)
│   ├── profile/
│   ├── screenshots/
│   └── icons/
└── README.md
```

## Editar contenido

Todo el contenido vive en `js/data.js`:

- `PROJECTS`: portada (`cover`), categorías, orden por categoría (`rank`), descripción EN/ES, stack y enlaces.
- `CATEGORIES`: nombre, descripción y color de acento de cada categoría.
- `STACK_GROUPS`: grupos del stack y sus iconos.
- `CERTIFICATIONS`: nombre, academia, fecha y URL de la credencial.
- `EVENTS`: eventos y participación.

Las portadas van en `assets/covers/<slug>-cover.svg` a 1280×640. Para reemplazar una
placeholder basta con sobrescribir el archivo o cambiar la ruta en `PROJECTS`.

## Local Development

Open `index.html` directly or use a static server:

```bash
npx serve .
```

## Deploy

Connected to Vercel. Every push to `main` automatically redeploys
