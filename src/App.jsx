import React, { useState, useMemo, useEffect } from "react";
import {
  Search, Heart, ShoppingBag, User, X, Plus, Minus, Star,
  ChevronLeft, ChevronRight, Menu, Check, ArrowRight, Trash2,
} from "lucide-react";
import Chatbot from "./Chatbot.jsx";

/* ---------------------------------------------------------------- */
/* Brand tokens                                                     */
/* ---------------------------------------------------------------- */
const C = {
  paper: "#F7F7F4",
  ink: "#171717",
  stone: "#E9E7E1",
  sage: "#5F6F52",
  muted: "#8A8A82",
  line: "#DEDCD5",
  white: "#FFFFFF",
};

// Real photos from Alexey Grigorev's Clothing Dataset (the Kaggle "clothing-dataset-full"),
// served from the author's CC0 GitHub mirror via the jsDelivr CDN.
const img = (id) => `https://cdn.jsdelivr.net/gh/alexeygrigorev/clothing-dataset@master/images/${id}.jpg`;
const money = (n) => `$${n.toFixed(0)}`;

/* ---------------------------------------------------------------- */
/* Sample catalogue                                                 */
/* ---------------------------------------------------------------- */
const PRODUCTS = [
  {
    id: 1, name: "The Wool Overcoat", category: "Outerwear", price: 420, rating: 4.8,
    desc: "A long-line coat cut from a dense Italian wool melton. Unstructured shoulders, a single-button closure and deep welt pockets. Made to be lived in for a decade.",
    images: ["1b2ace0a-382e-4b87-8e9d-35cbcfac636b", "e580170f-d447-4d58-ac33-3d40b3771c8f", "cc1540a6-7e3c-4b12-8e35-0bfb37259daa"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: 2, name: "Merino Crewneck", category: "Knitwear", price: 145, rating: 4.6,
    desc: "Fine-gauge extra-fine merino knitted to a clean crew neck. Light enough to layer, warm enough to stand alone. Naturally temperature-regulating.",
    images: ["5805e9ba-176c-461b-87f7-ff400291d0fc", "8f6822c3-862b-4126-9a35-585569aec240", "e85b5945-e8d0-4049-84b4-22ff5907ec8e"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: 3, name: "Oxford Shirt", category: "Shirts", price: 95, rating: 4.7,
    desc: "The everyday oxford in a washed organic cotton. Soft button-down collar, mother-of-pearl buttons and a relaxed-but-tidy fit that improves with every wash.",
    images: ["b0c03127-9dfb-4573-8934-1958396937bf", "d8445328-a318-434b-9c4e-fa29cf04be41", "09f4ffb6-ed86-42b6-ac23-6f8f2359460f"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: 4, name: "Pleated Trousers", category: "Trousers", price: 165, rating: 4.5,
    desc: "High-rise pleated trousers in a fluid wool blend. A tapered leg and a clean break at the ankle. Tailored ease for the office or beyond.",
    images: ["c995c900-693d-4dd6-8995-43f3051ec488", "97074b7f-706a-4c17-b875-bd9baa5bed0e", "84a4a5a4-fb02-4009-916d-7e82d65c3e12"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: 5, name: "Linen Shirt Dress", category: "Dresses", price: 185, rating: 4.9,
    desc: "A breathable European linen shirt dress with a self-tie waist. Falls below the knee, sleeves roll for warmer days. Effortless from morning to evening.",
    images: ["e3c8e575-c5b8-4c4c-9f49-62b37b611b6b", "e6a8b33f-279c-4072-8dba-229d94205e55", "4b8e5d41-3e12-4d2b-8634-e62e71d613ff"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: 6, name: "Cashmere Scarf", category: "Accessories", price: 120, rating: 4.4,
    desc: "A generously sized scarf woven from pure Mongolian cashmere. Lightweight, warm and impossibly soft. A quiet finish to any coat.",
    images: ["a283e901-d8da-4be1-91ae-2a3c94de48a2", "54e4e91f-b255-4e2d-906f-c482432a7048", "b6899eaa-fe32-4547-9217-05bbcb09c217"],
    sizes: ["One size"],
  },
  {
    id: 7, name: "Relaxed Denim", category: "Trousers", price: 135, rating: 4.3,
    desc: "Rigid Japanese selvedge denim in a relaxed straight leg. Mid-rise, button fly, raw hem. Built to fade beautifully and uniquely to you.",
    images: ["073f2d48-e363-474d-acbe-11103356e7e2", "c4f11a12-2fcd-4268-8045-5a00aec7e656", "9a858530-6e0d-4bf0-8900-42055c64ddaf"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: 8, name: "Silk Slip Dress", category: "Dresses", price: 210, rating: 4.7,
    desc: "A bias-cut slip in heavyweight sandwashed silk. Adjustable straps and a fluid drape that catches the light. Layer it or let it stand on its own.",
    images: ["70045b01-b350-4918-be74-2f627290ad7a", "d44cfac9-3fda-47ba-8eb1-8b130f60b08c", "f8b84112-9110-4628-91e8-9d22a13767f3"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
];

const CATEGORIES = ["Outerwear", "Knitwear", "Shirts", "Trousers", "Dresses", "Accessories"];

/* ---------------------------------------------------------------- */
/* Small shared pieces                                              */
/* ---------------------------------------------------------------- */
function Stars({ value, size = 13 }) {
  return (
    <span className="inline-flex items-center" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          strokeWidth={1.5}
          style={{
            color: i <= Math.round(value) ? C.sage : C.line,
            fill: i <= Math.round(value) ? C.sage : "transparent",
          }}
        />
      ))}
    </span>
  );
}

function Eyebrow({ children }) {
  return (
    <span className="text-xs uppercase tracking-widest" style={{ color: C.muted }}>
      {children}
    </span>
  );
}

function ProductCard({ p, onOpen, wished, onWish }) {
  const [hover, setHover] = useState(false);
  return (
    <div className="group">
      <div
        className="relative overflow-hidden cursor-pointer"
        style={{ backgroundColor: C.stone, aspectRatio: "4 / 5" }}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onClick={() => onOpen(p)}
      >
        <img
          src={img(p.images[0])}
          alt={p.name}
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
          style={{ opacity: hover ? 0 : 1 }}
          loading="lazy"
        />
        <img
          src={img(p.images[1])}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
          style={{ opacity: hover ? 1 : 0 }}
          loading="lazy"
        />
        <button
          onClick={(e) => { e.stopPropagation(); onWish(p.id); }}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition"
          style={{ backgroundColor: "rgba(255,255,255,0.85)" }}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart
            size={17} strokeWidth={1.7}
            style={{ color: wished ? C.sage : C.ink, fill: wished ? C.sage : "transparent" }}
          />
        </button>
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="cursor-pointer" onClick={() => onOpen(p)}>
          <h3 className="text-sm" style={{ color: C.ink }}>{p.name}</h3>
          <p className="mt-0.5 text-xs" style={{ color: C.muted }}>{p.category}</p>
        </div>
        <span className="text-sm" style={{ color: C.ink }}>{money(p.price)}</span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Header                                                           */
/* ---------------------------------------------------------------- */
function Header({ go, cartCount, wishCount, onSearch, search, user, onAccount }) {
  const [open, setOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  return (
    <header className="sticky top-0 z-40" style={{ backgroundColor: C.paper, borderBottom: `1px solid ${C.line}` }}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <button className="md:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu size={20} strokeWidth={1.6} style={{ color: C.ink }} />
        </button>

        <nav className="hidden items-center gap-7 md:flex">
          <button onClick={() => go("listing", { category: null })} className="text-sm" style={{ color: C.ink }}>Shop all</button>
          {CATEGORIES.slice(0, 4).map((c) => (
            <button key={c} onClick={() => go("listing", { category: c })} className="text-sm" style={{ color: C.muted }}>{c}</button>
          ))}
        </nav>

        <button onClick={() => go("home")} className="absolute left-1/2 -translate-x-1/2" aria-label="ÉCRU home">
          <span className="text-2xl tracking-widest" style={{ color: C.ink, fontWeight: 500 }}>ÉCRU</span>
        </button>

        <div className="flex items-center gap-4">
          <button onClick={() => setShowSearch((s) => !s)} aria-label="Search">
            <Search size={19} strokeWidth={1.6} style={{ color: C.ink }} />
          </button>
          <button onClick={onAccount} aria-label="Account" className="relative">
            <User size={19} strokeWidth={1.6} style={{ color: user ? C.sage : C.ink }} />
          </button>
          <button onClick={() => go("wishlist")} aria-label="Wishlist" className="relative">
            <Heart size={19} strokeWidth={1.6} style={{ color: C.ink }} />
            {wishCount > 0 && <Badge n={wishCount} />}
          </button>
          <button onClick={() => go("cart")} aria-label="Cart" className="relative">
            <ShoppingBag size={19} strokeWidth={1.6} style={{ color: C.ink }} />
            {cartCount > 0 && <Badge n={cartCount} />}
          </button>
        </div>
      </div>

      {showSearch && (
        <div className="border-t px-4 py-3 sm:px-6" style={{ borderColor: C.line }}>
          <div className="mx-auto flex max-w-7xl items-center gap-3">
            <Search size={18} strokeWidth={1.6} style={{ color: C.muted }} />
            <input
              autoFocus
              value={search}
              onChange={(e) => { onSearch(e.target.value); }}
              onKeyDown={(e) => { if (e.key === "Enter") { go("listing", {}); setShowSearch(false); } }}
              placeholder="Search for coats, knits, denim…"
              className="w-full bg-transparent text-sm outline-none"
              style={{ color: C.ink }}
            />
            {search && <button onClick={() => onSearch("")}><X size={16} style={{ color: C.muted }} /></button>}
          </div>
        </div>
      )}

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0" style={{ backgroundColor: "rgba(0,0,0,0.3)" }} onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 p-6" style={{ backgroundColor: C.paper }}>
            <div className="mb-8 flex items-center justify-between">
              <span className="text-xl tracking-widest" style={{ color: C.ink }}>ÉCRU</span>
              <button onClick={() => setOpen(false)}><X size={20} style={{ color: C.ink }} /></button>
            </div>
            <div className="flex flex-col gap-5">
              <button onClick={() => { go("listing", { category: null }); setOpen(false); }} className="text-left text-base" style={{ color: C.ink }}>Shop all</button>
              {CATEGORIES.map((c) => (
                <button key={c} onClick={() => { go("listing", { category: c }); setOpen(false); }} className="text-left text-base" style={{ color: C.muted }}>{c}</button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function Badge({ n }) {
  return (
    <span
      className="absolute -right-2 -top-2 flex h-4 items-center justify-center rounded-full px-1 text-xs"
      style={{ backgroundColor: C.sage, color: C.white, fontSize: 10, minWidth: 16 }}
    >
      {n}
    </span>
  );
}

/* ---------------------------------------------------------------- */
/* Home                                                             */
/* ---------------------------------------------------------------- */
function Home({ go, featured, openProduct, wishlist, toggleWish }) {
  return (
    <div>
      {/* Hero */}
      <section className="relative" style={{ backgroundColor: C.stone }}>
        <div className="relative" style={{ height: "78vh", minHeight: 460 }}>
          <img src="https://picsum.photos/seed/ecru-hero/1800/1200" alt="" className="absolute inset-0 h-full w-full object-cover" style={{ opacity: 0.92 }} />
          <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.35), rgba(0,0,0,0.05))" }} />
          <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-4 sm:px-6">
            <span className="text-xs uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.85)" }}>Autumn / Winter</span>
            <h1 className="mt-4 max-w-xl text-4xl leading-tight sm:text-6xl" style={{ color: C.white, fontWeight: 400 }}>
              Considered essentials, made to last.
            </h1>
            <p className="mt-4 max-w-md text-sm sm:text-base" style={{ color: "rgba(255,255,255,0.9)" }}>
              A small, slow wardrobe of pieces you reach for again and again.
            </p>
            <div className="mt-8">
              <button
                onClick={() => go("listing", { category: null })}
                className="inline-flex items-center gap-2 px-7 py-3 text-sm transition"
                style={{ backgroundColor: C.white, color: C.ink }}
              >
                Shop the collection <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Category strip */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => go("listing", { category: c })}
              className="flex items-center justify-center border py-4 text-sm transition hover:opacity-70"
              style={{ borderColor: C.line, color: C.ink }}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <Eyebrow>Selected for you</Eyebrow>
            <h2 className="mt-2 text-2xl" style={{ color: C.ink, fontWeight: 400 }}>Featured pieces</h2>
          </div>
          <button onClick={() => go("listing", { category: null })} className="hidden items-center gap-1 text-sm sm:inline-flex" style={{ color: C.sage }}>
            View all <ChevronRight size={15} />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} p={p} onOpen={openProduct} wished={wishlist.has(p.id)} onWish={toggleWish} />
          ))}
        </div>
      </section>

      {/* Editorial band */}
      <section style={{ backgroundColor: C.ink }}>
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-16 sm:px-6 md:grid-cols-2">
          <div>
            <Eyebrow>Our promise</Eyebrow>
            <h2 className="mt-3 text-3xl leading-snug" style={{ color: C.white, fontWeight: 400 }}>
              Fewer, better things.
            </h2>
            <p className="mt-4 max-w-md text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>
              Every ÉCRU piece is designed to outlast trends — natural fibres, honest construction and a palette that never goes out of season.
            </p>
            <button onClick={() => go("listing", { category: null })} className="mt-7 inline-flex items-center gap-2 border px-6 py-3 text-sm" style={{ borderColor: "rgba(255,255,255,0.4)", color: C.white }}>
              Explore <ArrowRight size={15} />
            </button>
          </div>
          <img src="https://picsum.photos/seed/ecru-editorial/900/700" alt="" className="h-72 w-full object-cover md:h-96" />
        </div>
      </section>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Listing + filters                                                */
/* ---------------------------------------------------------------- */
function Listing({ products, openProduct, wishlist, toggleWish, initialCategory, search }) {
  const [category, setCategory] = useState(initialCategory || null);
  const [maxPrice, setMaxPrice] = useState(450);
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState("featured");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => { setCategory(initialCategory || null); }, [initialCategory]);

  const result = useMemo(() => {
    let list = products.filter((p) => {
      if (category && p.category !== category) return false;
      if (p.price > maxPrice) return false;
      if (p.rating < minRating) return false;
      if (search && !(`${p.name} ${p.category} ${p.desc}`.toLowerCase().includes(search.toLowerCase()))) return false;
      return true;
    });
    if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, category, maxPrice, minRating, sort, search]);

  const reset = () => { setCategory(null); setMaxPrice(450); setMinRating(0); };

  const Filters = (
    <div className="flex flex-col gap-8">
      <div>
        <h4 className="mb-3 text-xs uppercase tracking-widest" style={{ color: C.muted }}>Category</h4>
        <div className="flex flex-col gap-2">
          <FilterRow active={!category} label="All" onClick={() => setCategory(null)} />
          {CATEGORIES.map((c) => (
            <FilterRow key={c} active={category === c} label={c} onClick={() => setCategory(c)} />
          ))}
        </div>
      </div>
      <div>
        <h4 className="mb-3 text-xs uppercase tracking-widest" style={{ color: C.muted }}>Max price</h4>
        <input type="range" min={90} max={450} step={5} value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)} className="w-full" style={{ accentColor: C.sage }} />
        <div className="mt-1 text-sm" style={{ color: C.ink }}>Up to {money(maxPrice)}</div>
      </div>
      <div>
        <h4 className="mb-3 text-xs uppercase tracking-widest" style={{ color: C.muted }}>Minimum rating</h4>
        <div className="flex flex-col gap-2">
          {[0, 4, 4.5].map((r) => (
            <FilterRow key={r} active={minRating === r} label={r === 0 ? "Any rating" : `${r}+ stars`} onClick={() => setMinRating(r)} />
          ))}
        </div>
      </div>
      <button onClick={reset} className="self-start text-sm underline" style={{ color: C.sage }}>Clear filters</button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <Eyebrow>{category || "Shop all"}</Eyebrow>
        <h1 className="mt-2 text-2xl" style={{ color: C.ink, fontWeight: 400 }}>
          {search ? `Results for “${search}”` : category || "The full collection"}
        </h1>
      </div>

      <div className="flex flex-col gap-10 lg:flex-row">
        <aside className="hidden shrink-0 lg:block lg:w-56">{Filters}</aside>

        <div className="min-w-0 flex-1">
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm" style={{ color: C.muted }}>{result.length} item{result.length !== 1 && "s"}</p>
            <div className="flex items-center gap-3">
              <button onClick={() => setShowFilters(true)} className="text-sm lg:hidden" style={{ color: C.ink }}>Filters</button>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="border bg-transparent px-3 py-2 text-sm outline-none" style={{ borderColor: C.line, color: C.ink }}>
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="rating">Top rated</option>
              </select>
            </div>
          </div>

          {result.length === 0 ? (
            <div className="border py-20 text-center" style={{ borderColor: C.line }}>
              <p className="text-sm" style={{ color: C.muted }}>Nothing matches those filters yet.</p>
              <button onClick={reset} className="mt-3 text-sm underline" style={{ color: C.sage }}>Clear filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3">
              {result.map((p) => (
                <ProductCard key={p.id} p={p} onOpen={openProduct} wished={wishlist.has(p.id)} onWish={toggleWish} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter sheet */}
      {showFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0" style={{ backgroundColor: "rgba(0,0,0,0.3)" }} onClick={() => setShowFilters(false)} />
          <div className="absolute bottom-0 left-0 right-0 overflow-y-auto rounded-t-2xl p-6" style={{ backgroundColor: C.paper, maxHeight: "85vh" }}>
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg" style={{ color: C.ink }}>Filters</h3>
              <button onClick={() => setShowFilters(false)}><X size={20} style={{ color: C.ink }} /></button>
            </div>
            {Filters}
            <button onClick={() => setShowFilters(false)} className="mt-8 w-full py-3 text-sm" style={{ backgroundColor: C.ink, color: C.white }}>
              Show {result.length} items
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterRow({ active, label, onClick }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2 text-left text-sm" style={{ color: active ? C.ink : C.muted }}>
      <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border" style={{ borderColor: active ? C.sage : C.line, backgroundColor: active ? C.sage : "transparent" }}>
        {active && <Check size={9} style={{ color: C.white }} />}
      </span>
      {label}
    </button>
  );
}

/* ---------------------------------------------------------------- */
/* Product detail                                                   */
/* ---------------------------------------------------------------- */
function Detail({ p, addToCart, wished, toggleWish, go }) {
  const [active, setActive] = useState(0);
  const [size, setSize] = useState(p.sizes[0]);
  const [qty, setQty] = useState(1);

  useEffect(() => { setActive(0); setSize(p.sizes[0]); setQty(1); }, [p]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <button onClick={() => go("listing", {})} className="mb-6 inline-flex items-center gap-1 text-sm" style={{ color: C.muted }}>
        <ChevronLeft size={15} /> Back to shop
      </button>

      <div className="grid gap-10 md:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="overflow-hidden" style={{ backgroundColor: C.stone, aspectRatio: "4 / 5" }}>
            <img src={img(p.images[active])} alt={p.name} className="h-full w-full object-cover" />
          </div>
          <div className="mt-3 flex gap-3">
            {p.images.map((s, i) => (
              <button key={s} onClick={() => setActive(i)} className="overflow-hidden border" style={{ width: 76, height: 95, borderColor: i === active ? C.ink : C.line }}>
                <img src={img(s)} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div>
          <Eyebrow>{p.category}</Eyebrow>
          <h1 className="mt-2 text-3xl" style={{ color: C.ink, fontWeight: 400 }}>{p.name}</h1>
          <div className="mt-3 flex items-center gap-3">
            <Stars value={p.rating} />
            <span className="text-xs" style={{ color: C.muted }}>{p.rating.toFixed(1)}</span>
          </div>
          <p className="mt-5 text-2xl" style={{ color: C.ink }}>{money(p.price)}</p>
          <p className="mt-6 text-sm leading-relaxed" style={{ color: C.muted }}>{p.desc}</p>

          {/* Size */}
          <div className="mt-8">
            <h4 className="mb-3 text-xs uppercase tracking-widest" style={{ color: C.muted }}>Size</h4>
            <div className="flex flex-wrap gap-2">
              {p.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className="border px-4 py-2 text-sm transition"
                  style={{
                    minWidth: 48,
                    borderColor: size === s ? C.ink : C.line,
                    backgroundColor: size === s ? C.ink : "transparent",
                    color: size === s ? C.white : C.ink,
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Qty */}
          <div className="mt-6">
            <h4 className="mb-3 text-xs uppercase tracking-widest" style={{ color: C.muted }}>Quantity</h4>
            <div className="inline-flex items-center border" style={{ borderColor: C.line }}>
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2" aria-label="Decrease"><Minus size={15} style={{ color: C.ink }} /></button>
              <span className="w-10 text-center text-sm" style={{ color: C.ink }}>{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} className="px-3 py-2" aria-label="Increase"><Plus size={15} style={{ color: C.ink }} /></button>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 flex gap-3">
            <button onClick={() => addToCart(p, qty, size)} className="flex-1 py-4 text-sm transition" style={{ backgroundColor: C.ink, color: C.white }}>
              Add to cart — {money(p.price * qty)}
            </button>
            <button onClick={() => toggleWish(p.id)} className="flex items-center justify-center border px-4" style={{ borderColor: C.line }} aria-label="Wishlist">
              <Heart size={19} strokeWidth={1.7} style={{ color: wished ? C.sage : C.ink, fill: wished ? C.sage : "transparent" }} />
            </button>
          </div>

          <div className="mt-8 border-t pt-6 text-xs leading-relaxed" style={{ borderColor: C.line, color: C.muted }}>
            Free carbon-neutral shipping over $150 · 30-day returns · Ethically made
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Cart                                                             */
/* ---------------------------------------------------------------- */
function Cart({ cart, setQty, remove, go, subtotal }) {
  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <ShoppingBag size={32} strokeWidth={1.3} style={{ color: C.muted }} className="mx-auto" />
        <h1 className="mt-5 text-2xl" style={{ color: C.ink, fontWeight: 400 }}>Your cart is empty</h1>
        <p className="mt-2 text-sm" style={{ color: C.muted }}>Add a few pieces to get started.</p>
        <button onClick={() => go("listing", { category: null })} className="mt-7 px-7 py-3 text-sm" style={{ backgroundColor: C.ink, color: C.white }}>Continue shopping</button>
      </div>
    );
  }
  const shipping = subtotal > 150 ? 0 : 12;
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-2xl" style={{ color: C.ink, fontWeight: 400 }}>Your cart</h1>
      <div className="flex flex-col gap-10 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col">
          {cart.map((it) => (
            <div key={it.key} className="flex gap-4 border-b py-5" style={{ borderColor: C.line }}>
              <img src={img(it.images[0])} alt={it.name} className="object-cover" style={{ width: 84, height: 105, backgroundColor: C.stone }} />
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex justify-between gap-3">
                  <div>
                    <h3 className="text-sm" style={{ color: C.ink }}>{it.name}</h3>
                    <p className="mt-1 text-xs" style={{ color: C.muted }}>{it.category} · Size {it.size}</p>
                  </div>
                  <span className="text-sm" style={{ color: C.ink }}>{money(it.price * it.qty)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center border" style={{ borderColor: C.line }}>
                    <button onClick={() => setQty(it.key, it.qty - 1)} className="px-2.5 py-1.5" aria-label="Decrease"><Minus size={13} style={{ color: C.ink }} /></button>
                    <span className="w-8 text-center text-sm" style={{ color: C.ink }}>{it.qty}</span>
                    <button onClick={() => setQty(it.key, it.qty + 1)} className="px-2.5 py-1.5" aria-label="Increase"><Plus size={13} style={{ color: C.ink }} /></button>
                  </div>
                  <button onClick={() => remove(it.key)} className="inline-flex items-center gap-1 text-xs" style={{ color: C.muted }}>
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="self-start border p-6 lg:w-80 lg:shrink-0" style={{ borderColor: C.line }}>
          <h3 className="text-xs uppercase tracking-widest" style={{ color: C.muted }}>Summary</h3>
          <Row label="Subtotal" value={money(subtotal)} />
          <Row label="Shipping" value={shipping === 0 ? "Free" : money(shipping)} />
          <div className="my-4 border-t" style={{ borderColor: C.line }} />
          <Row label="Total" value={money(subtotal + shipping)} bold />
          <button onClick={() => go("checkout")} className="mt-6 w-full py-4 text-sm" style={{ backgroundColor: C.ink, color: C.white }}>Checkout</button>
          <button onClick={() => go("listing", { category: null })} className="mt-3 w-full text-center text-sm" style={{ color: C.sage }}>Continue shopping</button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, bold }) {
  return (
    <div className="mt-3 flex justify-between text-sm" style={{ color: bold ? C.ink : C.muted }}>
      <span style={bold ? { fontWeight: 500 } : {}}>{label}</span>
      <span style={{ color: C.ink, fontWeight: bold ? 500 : 400 }}>{value}</span>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Checkout                                                         */
/* ---------------------------------------------------------------- */
function Checkout({ cart, subtotal, placeOrder, go }) {
  const [f, setF] = useState({ name: "", email: "", address: "", city: "", zip: "", country: "", card: "", exp: "", cvc: "" });
  const [errs, setErrs] = useState({});
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const shipping = subtotal > 150 ? 0 : 12;

  const submit = () => {
    const e = {};
    ["name", "email", "address", "city", "zip", "country", "card", "exp", "cvc"].forEach((k) => { if (!f[k].trim()) e[k] = true; });
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = true;
    setErrs(e);
    if (Object.keys(e).length === 0) placeOrder(f);
  };

  const field = (k, label, ph, span) => (
    <div className={span ? "sm:col-span-2" : ""}>
      <label className="mb-1.5 block text-xs uppercase tracking-widest" style={{ color: C.muted }}>{label}</label>
      <input
        value={f[k]} onChange={set(k)} placeholder={ph}
        className="w-full border px-3 py-2.5 text-sm outline-none"
        style={{ borderColor: errs[k] ? "#C0573C" : C.line, color: C.ink, backgroundColor: C.white }}
      />
      {errs[k] && <span className="mt-1 block text-xs" style={{ color: "#C0573C" }}>Please complete this field</span>}
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <button onClick={() => go("cart")} className="mb-6 inline-flex items-center gap-1 text-sm" style={{ color: C.muted }}><ChevronLeft size={15} /> Back to cart</button>
      <h1 className="mb-8 text-2xl" style={{ color: C.ink, fontWeight: 400 }}>Checkout</h1>

      <div className="flex flex-col gap-10 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-8">
          <section>
            <h3 className="mb-4 text-sm" style={{ color: C.ink, fontWeight: 500 }}>Contact & shipping</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {field("name", "Full name", "Jordan Avery", true)}
              {field("email", "Email", "you@example.com", true)}
              {field("address", "Address", "123 Linden Street", true)}
              {field("city", "City", "Portland")}
              {field("zip", "Postal code", "97201")}
              {field("country", "Country", "United States", true)}
            </div>
          </section>
          <section>
            <h3 className="mb-4 text-sm" style={{ color: C.ink, fontWeight: 500 }}>Payment</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {field("card", "Card number", "4242 4242 4242 4242", true)}
              {field("exp", "Expiry", "MM / YY")}
              {field("cvc", "CVC", "123")}
            </div>
            <p className="mt-3 text-xs" style={{ color: C.muted }}>Demo only — no real payment is processed.</p>
          </section>
        </div>

        <div className="self-start border p-6 lg:w-80 lg:shrink-0" style={{ borderColor: C.line }}>
          <h3 className="mb-4 text-xs uppercase tracking-widest" style={{ color: C.muted }}>Order</h3>
          {cart.map((it) => (
            <div key={it.key} className="mb-3 flex justify-between text-sm">
              <span style={{ color: C.ink }}>{it.name} <span style={{ color: C.muted }}>×{it.qty}</span></span>
              <span style={{ color: C.ink }}>{money(it.price * it.qty)}</span>
            </div>
          ))}
          <div className="my-4 border-t" style={{ borderColor: C.line }} />
          <Row label="Subtotal" value={money(subtotal)} />
          <Row label="Shipping" value={shipping === 0 ? "Free" : money(shipping)} />
          <Row label="Total" value={money(subtotal + shipping)} bold />
          <button onClick={submit} className="mt-6 w-full py-4 text-sm" style={{ backgroundColor: C.ink, color: C.white }}>Place order</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Confirmation                                                     */
/* ---------------------------------------------------------------- */
function Confirmation({ order, go }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: C.sage }}>
        <Check size={26} style={{ color: C.white }} />
      </div>
      <h1 className="mt-6 text-3xl" style={{ color: C.ink, fontWeight: 400 }}>Thank you, {order.name.split(" ")[0] || "friend"}.</h1>
      <p className="mt-3 text-sm" style={{ color: C.muted }}>Your order is confirmed. A receipt is on its way to {order.email}.</p>
      <div className="mx-auto mt-8 max-w-sm border p-6 text-left" style={{ borderColor: C.line }}>
        <Row label="Order number" value={order.number} />
        <Row label="Items" value={`${order.count} piece${order.count !== 1 ? "s" : ""}`} />
        <Row label="Total paid" value={money(order.total)} bold />
        <div className="mt-4 border-t pt-4 text-xs leading-relaxed" style={{ borderColor: C.line, color: C.muted }}>
          Shipping to {order.address}, {order.city}
        </div>
      </div>
      <button onClick={() => go("home")} className="mt-8 px-7 py-3 text-sm" style={{ backgroundColor: C.ink, color: C.white }}>Back to home</button>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Wishlist page                                                    */
/* ---------------------------------------------------------------- */
function Wishlist({ products, wishlist, toggleWish, openProduct, go }) {
  const items = products.filter((p) => wishlist.has(p.id));
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-2xl" style={{ color: C.ink, fontWeight: 400 }}>Wishlist</h1>
      {items.length === 0 ? (
        <div className="border py-20 text-center" style={{ borderColor: C.line }}>
          <Heart size={28} strokeWidth={1.3} style={{ color: C.muted }} className="mx-auto" />
          <p className="mt-4 text-sm" style={{ color: C.muted }}>Nothing saved yet. Tap the heart on any piece you love.</p>
          <button onClick={() => go("listing", { category: null })} className="mt-5 text-sm underline" style={{ color: C.sage }}>Browse the collection</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {items.map((p) => <ProductCard key={p.id} p={p} onOpen={openProduct} wished onWish={toggleWish} />)}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Auth modal                                                       */
/* ---------------------------------------------------------------- */
function AuthModal({ onClose, onAuth, user, onLogout }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");

  if (user) {
    return (
      <Shell onClose={onClose}>
        <h2 className="text-xl" style={{ color: C.ink, fontWeight: 400 }}>Hello, {user.name}</h2>
        <p className="mt-2 text-sm" style={{ color: C.muted }}>{user.email}</p>
        <button onClick={() => { onLogout(); onClose(); }} className="mt-6 w-full py-3 text-sm" style={{ backgroundColor: C.ink, color: C.white }}>Sign out</button>
      </Shell>
    );
  }

  const submit = () => {
    if (!email || !pw || (mode === "signup" && !name)) return;
    onAuth({ name: mode === "signup" ? name : email.split("@")[0], email });
    onClose();
  };

  return (
    <Shell onClose={onClose}>
      <h2 className="text-xl" style={{ color: C.ink, fontWeight: 400 }}>{mode === "login" ? "Welcome back" : "Create account"}</h2>
      <div className="mt-5 flex flex-col gap-3">
        {mode === "signup" && (
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="border px-3 py-2.5 text-sm outline-none" style={{ borderColor: C.line, color: C.ink }} />
        )}
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="border px-3 py-2.5 text-sm outline-none" style={{ borderColor: C.line, color: C.ink }} />
        <input value={pw} onChange={(e) => setPw(e.target.value)} type="password" placeholder="Password" className="border px-3 py-2.5 text-sm outline-none" style={{ borderColor: C.line, color: C.ink }} />
      </div>
      <button onClick={submit} className="mt-5 w-full py-3 text-sm" style={{ backgroundColor: C.ink, color: C.white }}>
        {mode === "login" ? "Sign in" : "Create account"}
      </button>
      <p className="mt-4 text-center text-sm" style={{ color: C.muted }}>
        {mode === "login" ? "New to ÉCRU? " : "Already have an account? "}
        <button onClick={() => setMode(mode === "login" ? "signup" : "login")} style={{ color: C.sage }}>
          {mode === "login" ? "Create one" : "Sign in"}
        </button>
      </p>
    </Shell>
  );
}

function Shell({ children, onClose }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center p-4" style={{ zIndex: 60 }}>
      <div className="absolute inset-0" style={{ backgroundColor: "rgba(0,0,0,0.4)" }} onClick={onClose} />
      <div className="relative w-full max-w-sm p-7" style={{ backgroundColor: C.paper }}>
        <button onClick={onClose} className="absolute right-4 top-4" aria-label="Close"><X size={18} style={{ color: C.muted }} /></button>
        {children}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Toast                                                            */
/* ---------------------------------------------------------------- */
function Toast({ msg, onView }) {
  return (
    <div className="fixed bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-4 px-5 py-3 shadow-lg" style={{ backgroundColor: C.ink, zIndex: 70 }}>
      <span className="text-sm" style={{ color: C.white }}>{msg}</span>
      <button onClick={onView} className="text-sm underline" style={{ color: "rgba(255,255,255,0.85)" }}>View cart</button>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* App                                                              */
/* ---------------------------------------------------------------- */
export default function App() {
  const [page, setPage] = useState("home");
  const [selected, setSelected] = useState(null);
  const [listingCategory, setListingCategory] = useState(null);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState(new Set());
  const [search, setSearch] = useState("");
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [order, setOrder] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => { window.scrollTo(0, 0); }, [page, selected]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const go = (p, opts = {}) => {
    if (opts.category !== undefined) setListingCategory(opts.category);
    setPage(p);
  };
  const openProduct = (p) => { setSelected(p); setPage("detail"); };

  const toggleWish = (id) =>
    setWishlist((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const addToCart = (p, qty, size) => {
    const key = `${p.id}-${size}`;
    setCart((prev) => {
      const found = prev.find((x) => x.key === key);
      if (found) return prev.map((x) => (x.key === key ? { ...x, qty: x.qty + qty } : x));
      return [...prev, { ...p, key, size, qty }];
    });
    setToast(`Added ${p.name} to cart`);
  };
  const setQty = (key, q) => {
    if (q < 1) return setCart((prev) => prev.filter((x) => x.key !== key));
    setCart((prev) => prev.map((x) => (x.key === key ? { ...x, qty: q } : x)));
  };
  const remove = (key) => setCart((prev) => prev.filter((x) => x.key !== key));

  const subtotal = useMemo(() => cart.reduce((s, x) => s + x.price * x.qty, 0), [cart]);
  const cartCount = useMemo(() => cart.reduce((s, x) => s + x.qty, 0), [cart]);

  const placeOrder = (f) => {
    const shipping = subtotal > 150 ? 0 : 12;
    setOrder({
      ...f,
      number: "ECR-" + Math.floor(100000 + Math.random() * 900000),
      count: cartCount,
      total: subtotal + shipping,
    });
    setCart([]);
    setPage("confirmation");
  };

  return (
    <div style={{ backgroundColor: C.paper, minHeight: "100vh", fontFamily: "ui-sans-serif, system-ui, -apple-system, Helvetica, Arial, sans-serif" }}>
      <Header
        go={go} cartCount={cartCount} wishCount={wishlist.size}
        onSearch={setSearch} search={search} user={user}
        onAccount={() => setShowAuth(true)}
      />

      {page === "home" && (
        <Home go={go} featured={PRODUCTS.slice(0, 4)} openProduct={openProduct} wishlist={wishlist} toggleWish={toggleWish} />
      )}
      {page === "listing" && (
        <Listing products={PRODUCTS} openProduct={openProduct} wishlist={wishlist} toggleWish={toggleWish} initialCategory={listingCategory} search={search} />
      )}
      {page === "detail" && selected && (
        <Detail p={selected} addToCart={addToCart} wished={wishlist.has(selected.id)} toggleWish={toggleWish} go={go} />
      )}
      {page === "cart" && (
        <Cart cart={cart} setQty={setQty} remove={remove} go={go} subtotal={subtotal} />
      )}
      {page === "checkout" && (
        cart.length ? <Checkout cart={cart} subtotal={subtotal} placeOrder={placeOrder} go={go} />
          : <Cart cart={cart} setQty={setQty} remove={remove} go={go} subtotal={subtotal} />
      )}
      {page === "confirmation" && order && <Confirmation order={order} go={go} />}
      {page === "wishlist" && (
        <Wishlist products={PRODUCTS} wishlist={wishlist} toggleWish={toggleWish} openProduct={openProduct} go={go} />
      )}

      {/* Footer */}
      <footer className="mt-10 border-t" style={{ borderColor: C.line, backgroundColor: C.paper }}>
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-4 sm:px-6">
          <div>
            <span className="text-xl tracking-widest" style={{ color: C.ink }}>ÉCRU</span>
            <p className="mt-3 max-w-xs text-xs leading-relaxed" style={{ color: C.muted }}>Considered essentials, made to last. Designed in Portland, made responsibly.</p>
          </div>
          <FooterCol title="Shop" links={["Outerwear", "Knitwear", "Shirts", "Dresses"]} go={go} />
          <FooterCol title="Help" links={["Shipping", "Returns", "Size guide", "Contact"]} />
          <FooterCol title="About" links={["Our materials", "Sustainability", "Journal", "Stockists"]} />
        </div>
        <div className="border-t px-4 py-5 text-center text-xs sm:px-6" style={{ borderColor: C.line, color: C.muted }}>
          © {new Date().getFullYear()} ÉCRU — Above the rest in restraint. Demo store.
        </div>
      </footer>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onAuth={setUser} user={user} onLogout={() => setUser(null)} />}
      {toast && <Toast msg={toast} onView={() => { setToast(null); go("cart"); }} />}

      {/* Floating chat assistant — knows about our catalogue */}
      <Chatbot products={PRODUCTS} />
    </div>
  );
}

function FooterCol({ title, links, go }) {
  return (
    <div>
      <h4 className="mb-3 text-xs uppercase tracking-widest" style={{ color: C.ink }}>{title}</h4>
      <ul className="flex flex-col gap-2">
        {links.map((l) => (
          <li key={l}>
            <button
              onClick={() => go && CATEGORIES.includes(l) && go("listing", { category: l })}
              className="text-xs"
              style={{ color: C.muted }}
            >
              {l}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
