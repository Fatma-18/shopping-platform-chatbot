# ÉCRU

**Considered essentials, made to last.** A modern, minimal clothing storefront built with React, Vite and Tailwind CSS.

ÉCRU is a fully client-side e-commerce demo: browse a collection, filter and sort, open a product, build a cart, run through a checkout, and land on an order confirmation — all with a wishlist, search, login/signup, and a responsive mobile layout.

> ⚠️ This is a front-end demo. There is no backend: the cart, wishlist and login state live in memory and reset on refresh, and checkout does **not** process real payments.

## Features

- **Homepage** — editorial hero, category strip and featured products
- **Product listing** — filter by category, max price and rating, plus sorting
- **Product detail** — image gallery, size and quantity selectors, add to cart
- **Cart** — quantity steppers, remove items, live subtotal and shipping
- **Checkout** — validated contact, shipping and payment form
- **Order confirmation** — generated order number and summary
- **Search**, **wishlist**, and a **login / signup** modal
- **Responsive** down to mobile, with a slide-out nav and bottom-sheet filters

## Tech stack

- [React 18](https://react.dev/)
- [Vite 5](https://vitejs.dev/)
- [Tailwind CSS 3](https://tailwindcss.com/)
- [lucide-react](https://lucide.dev/) for icons

## Getting started

Requires [Node.js](https://nodejs.org/) 18 or newer.

```bash
# install dependencies
npm install

# start the dev server (http://localhost:5173)
npm run dev

# build for production into dist/
npm run build

# preview the production build locally
npm run preview
```

## Project structure

```
ecru-store/
├── index.html            # Vite entry HTML
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx          # React root
    ├── index.css         # Tailwind directives
    └── App.jsx           # The entire store (pages, state, components)
```

The whole application lives in `src/App.jsx` as one self-contained component tree with simple state-based routing — easy to read top to bottom, and a natural place to split into separate files later.

## Product data & images

The sample catalogue (8 garments with names, prices and descriptions) is defined in the `PRODUCTS` array near the top of `src/App.jsx`.

Product photography comes from the **Clothing Dataset** by Alexey Grigorev — the same set published on Kaggle as [`clothing-dataset-full`](https://www.kaggle.com/datasets/agrigorev/clothing-dataset-full). The images are released under **CC0 1.0 (public domain)** and are served here from the author's [GitHub mirror](https://github.com/alexeygrigorev/clothing-dataset) via the [jsDelivr](https://www.jsdelivr.com/) CDN. Each product references real dataset image IDs, mapped to its category (e.g. trousers → the dataset's `Pants` class).

To use your own images, replace the IDs in each product's `images` array, or change the `img()` helper to point at your own host.

## Deployment

The production build is a static site (`dist/`), deployable anywhere:

- **Vercel / Netlify** — import the repo; build command `npm run build`, output directory `dist`.
- **GitHub Pages** — if deploying to `https://<user>.github.io/<repo>/`, set `base: '/<repo>/'` in `vite.config.js` before building.

## License

Code is released under the [MIT License](./LICENSE). The clothing images are CC0 (public domain) — see the attribution above.
