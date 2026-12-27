"use client";

import {
  ArrowDown,
  ArrowUpRight,
  Check,
  ChevronDown,
  Heart,
  Instagram,
  LoaderCircle,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
  ZoomIn,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { BlurFade } from "@/components/magicui/blur-fade";
import { BorderBeam } from "@/components/magicui/border-beam";
import { MagicCard } from "@/components/magicui/magic-card";
import { ShimmerButton } from "@/components/magicui/shimmer-button";
import { categoryLabel, translate, type CopyKey } from "@/lib/i18n";
import type {
  CartItem,
  CouponResult,
  Language,
  OrderResult,
  Product,
  StoreSettings,
} from "@/lib/types";

const ASSET_MAP: Record<string, string> = {
  "/assets/beige-blazer.webp": "/assets/beige-blazer-edition.webp",
  "/assets/beige-long-coat.webp": "/assets/beige-long-coat-edition.webp",
  "/assets/burgundy-scarf-set.webp": "/assets/burgundy-scarf-set-edition.webp",
  "/assets/patterned-hijab.webp": "/assets/patterned-hijab-edition.webp",
  "/assets/plum-cardigan-set.webp": "/assets/plum-cardigan-set-edition.webp",
};

const FALLBACK_IMAGE = "/assets/patterned-hijab-edition.webp";
const PAGE_SIZE = 12;

function imageSource(source?: string | null) {
  if (!source) return FALLBACK_IMAGE;
  if (ASSET_MAP[source]) return ASSET_MAP[source];
  if (source.startsWith("assets/")) return `/${source}`;
  return source;
}

function productTitle(product: Product, language: Language) {
  if (language === "ar") return product.name;
  if (language === "fr") return product.nameFr || product.name;
  return product.nameEn || product.nameFr || product.name;
}

function productDescription(product: Product, language: Language) {
  if (language === "ar") return product.description || "";
  if (language === "fr") return product.descriptionFr || product.description || "";
  return product.descriptionEn || product.descriptionFr || product.description || "";
}

function numeric(value: number | string | null | undefined) {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function productSizes(product: Product) {
  return product.sizes?.length
    ? product.sizes
    : [...new Set((product.variants || []).map((variant) => variant.size).filter(Boolean) as string[])];
}

function productColors(product: Product) {
  return product.colors?.length
    ? product.colors
    : [...new Set((product.variants || []).map((variant) => variant.color).filter(Boolean) as string[])];
}

function stockFor(product: Product, size = "", color = "") {
  if (product.variants?.length) {
    const variant = product.variants.find(
      (item) => String(item.size || "") === size && String(item.color || "") === color,
    );
    return Math.max(0, numeric(variant?.stock) || 0);
  }
  return Math.max(0, numeric(product.stock) || 0);
}

function isAvailable(product: Product) {
  if (numeric(product.price) === null || numeric(product.price) === 0) return false;
  if (product.variants?.length) {
    return product.variants.some((variant) => (numeric(variant.stock) || 0) > 0);
  }
  return (numeric(product.stock) || 0) > 0;
}

function cartKey(productId: string, size = "", color = "") {
  return [productId, size, color].join("|");
}

function money(value: number, language: Language) {
  const locale = language === "ar" ? "ar-DZ" : language === "fr" ? "fr-DZ" : "en-DZ";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "DZD",
    maximumFractionDigits: 0,
  }).format(value);
}

function priceText(product: Product, language: Language) {
  const price = numeric(product.price);
  return price === null
    ? translate(language, "pricePending")
    : money(price, language);
}

function announcement(settings: StoreSettings, language: Language) {
  if (language === "ar") return settings.announcementAr || translate(language, "announcement");
  if (language === "fr") return settings.announcementFr || translate(language, "announcement");
  return settings.announcementEn || translate(language, "announcement");
}

function feeFor(settings: StoreSettings, wilaya: string) {
  const rates = settings.deliveryRates || {};
  const normalized = wilaya.trim().toLocaleLowerCase();
  const match = Object.entries(rates).find(([key]) => key.trim().toLocaleLowerCase() === normalized);
  if (match && match[1] !== null && match[1] !== "" && Number.isFinite(Number(match[1]))) return Number(match[1]);
  if (settings.defaultDeliveryFee !== null && settings.defaultDeliveryFee !== undefined && settings.defaultDeliveryFee !== "" && Number.isFinite(Number(settings.defaultDeliveryFee))) {
    return Number(settings.defaultDeliveryFee);
  }
  return null;
}

function policyText(
  settings: StoreSettings,
  language: Language,
  kind: "delivery" | "returns" | "payment",
) {
  const suffix = language === "ar" ? "Ar" : language === "fr" ? "Fr" : "En";
  const key = `${kind === "delivery" ? "deliveryText" : kind === "returns" ? "returnsText" : "paymentText"}${suffix}` as keyof StoreSettings;
  return (settings[key] as string | undefined) || translate(language, "policyPending");
}

function IconButton({
  label,
  onClick,
  children,
  className = "",
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button className={`icon-button ${className}`} type="button" aria-label={label} onClick={onClick}>
      {children}
    </button>
  );
}

function ProductPhoto({
  src,
  alt,
  priority = false,
  className = "",
}: {
  src?: string | null;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const resolved = failed ? FALLBACK_IMAGE : imageSource(src);
  return (
    <Image
      src={resolved}
      alt={alt}
      fill
      unoptimized={resolved.startsWith("http") || resolved.startsWith("/uploads/")}
      priority={priority}
      sizes="(max-width: 560px) 48vw, (max-width: 900px) 32vw, 25vw"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

export function Storefront({
  initialProducts,
  settings,
}: {
  initialProducts: Product[];
  settings: StoreSettings;
}) {
  const reduceMotion = useReducedMotion();
  const initialLanguage: Language =
    settings.languageDefault === "ar" || settings.languageDefault === "fr" || settings.languageDefault === "en"
      ? settings.languageDefault
      : "ar";
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [products, setProducts] = useState(initialProducts);
  const [storeSettings, setStoreSettings] = useState(settings);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("newest");
  const [sizeFilter, setSizeFilter] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [detailQuantity, setDetailQuantity] = useState(1);
  const [detailImage, setDetailImage] = useState("");
  const [zoomed, setZoomed] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<CouponResult | null>(null);
  const [couponMessage, setCouponMessage] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [wilayaValue, setWilayaValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<OrderResult["order"] | null>(null);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idempotency = useRef<{ payload: string; key: string } | null>(null);
  const couponRevision = useRef(0);
  const t = (key: CopyKey) => translate(language, key);
  const isRtl = language === "ar";

  useEffect(() => {
    try {
      const savedLanguage = localStorage.getItem("nd_lang");
      if (savedLanguage === "ar" || savedLanguage === "fr" || savedLanguage === "en") {
        setLanguage(savedLanguage);
      }
      const storedCart = JSON.parse(localStorage.getItem("nd_cart") || "[]") as Partial<CartItem>[];
      if (Array.isArray(storedCart)) {
        setCart(
          storedCart
            .filter((item) => item && typeof item.productId === "string")
            .map((item) => {
              const sizeValue = String(item.size || "");
              const colorValue = String(item.color || "");
              return {
                key: item.key || cartKey(item.productId as string, sizeValue, colorValue),
                productId: item.productId as string,
                qty: Math.min(20, Math.max(1, Math.floor(Number(item.qty) || 1))),
                size: sizeValue,
                color: colorValue,
              };
            }),
        );
      }
      const storedFavorites = JSON.parse(localStorage.getItem("nd_wishlist") || "[]") as unknown;
      if (Array.isArray(storedFavorites)) {
        setFavorites(storedFavorites.filter((id): id is string => typeof id === "string"));
      }
    } catch {
      // Corrupt local preferences are ignored; the store remains usable.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("nd_lang", language);
    localStorage.setItem("nd_cart", JSON.stringify(cart));
    localStorage.setItem("nd_wishlist", JSON.stringify(favorites));
    document.documentElement.lang = language;
    document.documentElement.dir = isRtl ? "rtl" : "ltr";
  }, [cart, favorites, hydrated, isRtl, language]);

  useEffect(() => {
    if (!toast) return;
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2800);
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [toast]);

  useEffect(() => {
    if (!hydrated || products.length === 0) return;
    const activeIds = new Set(products.filter((product) => product.status === "active").map((product) => product.id));
    setCart((current) => current.filter((item) => activeIds.has(item.productId)));
  }, [hydrated, products]);

  useEffect(() => {
    if (!selectedProduct && !cartOpen && !checkoutOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeProduct();
        setCartOpen(false);
        setCheckoutOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selectedProduct, cartOpen, checkoutOpen]);

  useEffect(() => {
    const syncProductFromUrl = () => {
      const productId = new URLSearchParams(window.location.search).get("product");
      if (!productId) {
        setSelectedProduct(null);
        return;
      }
      const product = products.find((item) => item.id === productId);
      if (!product) return;
      setSelectedProduct(product);
      const sizes = productSizes(product);
      const colors = productColors(product);
      setSelectedSize(sizes.length === 1 ? sizes[0] : "");
      setSelectedColor(colors.length === 1 ? colors[0] : "");
      setDetailQuantity(1);
      setDetailImage(product.image || FALLBACK_IMAGE);
      setZoomed(false);
    };
    syncProductFromUrl();
    window.addEventListener("popstate", syncProductFromUrl);
    return () => window.removeEventListener("popstate", syncProductFromUrl);
  }, [products]);

  const productById = useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);
  const activeProducts = useMemo(
    () => products.filter((product) => product.status === "active"),
    [products],
  );
  const sizeOptions = useMemo(
    () => [...new Set(activeProducts.flatMap((product) => productSizes(product)))].sort(),
    [activeProducts],
  );

  const filteredProducts = useMemo(() => {
    const query = deferredSearch.trim().toLocaleLowerCase();
    const result = activeProducts.filter((product) => {
      if (category !== "all" && product.category !== category) return false;
      if (favoritesOnly && !favorites.includes(product.id)) return false;
      if (availableOnly && !isAvailable(product)) return false;
      if (sizeFilter && !productSizes(product).includes(sizeFilter)) return false;
      if (query) {
        const haystack = [
          product.name,
          product.nameFr,
          product.nameEn,
          product.description,
          product.descriptionFr,
          product.id,
          ...(product.colors || []),
          ...(product.sizes || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    if (sort === "priceAsc") {
      result.sort((a, b) => (numeric(a.price) ?? Number.POSITIVE_INFINITY) - (numeric(b.price) ?? Number.POSITIVE_INFINITY));
    } else if (sort === "priceDesc") {
      result.sort((a, b) => (numeric(b.price) ?? -1) - (numeric(a.price) ?? -1));
    } else {
      result.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
    }
    return result;
  }, [activeProducts, availableOnly, category, deferredSearch, favorites, favoritesOnly, sizeFilter, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleProducts = filteredProducts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const cartLines = cart
    .map((item) => ({ item, product: productById.get(item.productId) }))
    .filter((line): line is { item: CartItem; product: Product } => Boolean(line.product));
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cartLines.reduce((sum, line) => sum + (numeric(line.product.price) || 0) * line.item.qty, 0);
  const cartHasUnavailableItems = cartLines.some(
    ({ item, product }) => numeric(product.price) === null || stockFor(product, item.size, item.color) < item.qty,
  );
  const selectedStock = selectedProduct
    ? stockFor(selectedProduct, selectedSize, selectedColor)
    : 0;
  const selectedAvailable = selectedProduct ? isAvailable(selectedProduct) : false;
  const detailImages = selectedProduct
    ? [...new Set([selectedProduct.image, ...(selectedProduct.images || [])].filter(Boolean))]
    : [];
  const deliveryFee = checkoutOpen ? feeFor(storeSettings, wilayaValue) : null;

  function showToast(message: string) {
    setToast(message);
  }

  function changeLanguage() {
    setLanguage((current) => (current === "en" ? "ar" : current === "ar" ? "fr" : "en"));
  }

  function refreshStore() {
    setLoading(true);
    setLoadError(false);
    fetch("/api/store", { headers: { Accept: "application/json" }, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("STORE_LOAD_FAILED");
        const data = (await response.json()) as { products?: Product[]; settings?: StoreSettings };
        setProducts(Array.isArray(data.products) ? data.products : []);
        setStoreSettings(data.settings || {});
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }

  function resetFilters() {
    setSearch("");
    setCategory("all");
    setSort("newest");
    setSizeFilter("");
    setAvailableOnly(false);
    setFavoritesOnly(false);
    setPage(1);
  }

  function chooseCategory(value: string) {
    setCategory(value);
    setPage(1);
    setMobileMenuOpen(false);
    document.getElementById("collection")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }

  function openProduct(product: Product) {
    const url = new URL(window.location.href);
    url.searchParams.set("product", product.id);
    window.history.pushState({ product: product.id }, "", `${url.pathname}${url.search}${url.hash}`);
    const sizes = productSizes(product);
    const colors = productColors(product);
    setSelectedProduct(product);
    setSelectedSize(sizes.length === 1 ? sizes[0] : "");
    setSelectedColor(colors.length === 1 ? colors[0] : "");
    setDetailQuantity(1);
    setDetailImage(product.image || FALLBACK_IMAGE);
    setZoomed(false);
    setCartOpen(false);
  }

  function closeProduct() {
    setSelectedProduct(null);
    setZoomed(false);
    const url = new URL(window.location.href);
    if (url.searchParams.has("product")) {
      url.searchParams.delete("product");
      window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    }
  }

  function addProductToCart(product: Product, quantity: number, size: string, color: string) {
    const price = numeric(product.price);
    if (price === null || price <= 0) {
      showToast(t("pricePending"));
      return false;
    }
    const available = Math.min(20, stockFor(product, size, color));
    if (available < quantity) {
      showToast(t("outOfStock"));
      return false;
    }
    const key = cartKey(product.id, size, color);
    const existing = cart.find((item) => item.key === key);
    if (existing && existing.qty + quantity > available) {
      showToast(t("outOfStock"));
      return false;
    }
    setCart((current) => {
      const found = current.find((item) => item.key === key);
      if (found) {
        return current.map((item) => item.key === key ? { ...item, qty: item.qty + quantity } : item);
      }
      return [...current, { key, productId: product.id, qty: quantity, size, color }];
    });
    showToast(language === "ar" ? "أضيفت القطعة إلى السلة" : language === "fr" ? "Pièce ajoutée au panier" : "Added to your bag");
    return true;
  }

  function updateCartQuantity(item: CartItem, delta: number) {
    const product = productById.get(item.productId);
    if (!product) return;
    const nextQuantity = item.qty + delta;
    if (nextQuantity <= 0) {
      setCart((current) => current.filter((line) => line.key !== item.key));
      return;
    }
    if (nextQuantity > Math.min(20, stockFor(product, item.size, item.color))) {
      showToast(t("outOfStock"));
      return;
    }
    setCart((current) => current.map((line) => line.key === item.key ? { ...line, qty: nextQuantity } : line));
  }

  function removeCartItem(key: string) {
    setCart((current) => current.filter((item) => item.key !== key));
  }

  function toggleFavorite(productId: string) {
    setFavorites((current) => current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId]);
  }

  function openCheckout() {
    if (!cart.length || cartHasUnavailableItems) {
      showToast(t("outOfStock"));
      return;
    }
    setCartOpen(false);
    setCheckoutOpen(true);
    setOrder(null);
    setCoupon(null);
    setCouponCode("");
    setCouponMessage("");
    setWilayaValue("");
  }

  async function applyCoupon() {
    const request = ++couponRevision.current;
    const code = couponCode.trim().toUpperCase();
    if (!code) {
      setCoupon(null);
      setCouponMessage("");
      return;
    }
    setCouponLoading(true);
    try {
      const response = await fetch(
        `/api/coupons/validate?code=${encodeURIComponent(code)}&subtotal=${encodeURIComponent(subtotal)}`,
        { headers: { Accept: "application/json" }, cache: "no-store" },
      );
      const result = (await response.json()) as CouponResult;
      if (request !== couponRevision.current) return;
      if (!response.ok || !result.valid) throw new Error("INVALID_COUPON");
      setCoupon(result);
      setCouponMessage(t("couponApplied"));
    } catch {
      if (request !== couponRevision.current) return;
      setCoupon(null);
      setCouponMessage(t("couponInvalid"));
    } finally {
      if (request === couponRevision.current) setCouponLoading(false);
    }
  }

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const form = new FormData(event.currentTarget);
    const body = {
      name: String(form.get("name") || "").trim(),
      phone: String(form.get("phone") || "").trim(),
      wilaya: String(form.get("wilaya") || "").trim(),
      commune: String(form.get("commune") || "").trim(),
      address: String(form.get("address") || "").trim(),
      note: String(form.get("note") || "").trim(),
      paymentMethod: String(form.get("paymentMethod") || "manual"),
      couponCode: coupon?.code || "",
      items: cart,
    };
    const payload = JSON.stringify(body);
    const requestKey = idempotency.current?.payload === payload
      ? idempotency.current.key
      : crypto.randomUUID();
    idempotency.current = { payload, key: requestKey };

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": requestKey,
        },
        body: payload,
      });
      const result = (await response.json()) as OrderResult & { error?: string };
      if (!response.ok || !result.order) {
        if (result.error === "OUT_OF_STOCK") throw new Error("OUT_OF_STOCK");
        throw new Error("ORDER_FAILED");
      }
      setOrder(result.order);
      setCart([]);
      setCoupon(null);
      idempotency.current = null;
      refreshStore();
    } catch (error) {
      showToast(error instanceof Error && error.message === "OUT_OF_STOCK" ? t("outOfStock") : t("genericError"));
    } finally {
      setSubmitting(false);
    }
  }

  function closeAllOverlays() {
    closeProduct();
    setCartOpen(false);
    setCheckoutOpen(false);
  }

  const selectedPrice = selectedProduct ? numeric(selectedProduct.price) : null;
  const discountAmount = Number(coupon?.discountAmount || 0);

  return (
    <div className={`store-shell ${isRtl ? "is-rtl" : ""}`}>
      <div className="announcement-bar" role="status">
        <span className="announcement-dot" />
        <span>{announcement(storeSettings, language)}</span>
        <span className="announcement-meta">ND / 22</span>
      </div>

      <header className="site-header">
        <div className="header-inner page-container">
          <button
            className="mobile-menu-trigger"
            type="button"
            aria-label={mobileMenuOpen ? t("close") : "Menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <Link href="#top" className="brand-lockup" aria-label="ND SHOP 22 home">
            <span className="brand-seal">ND</span>
            <span className="brand-name">SHOP <b>22</b></span>
          </Link>
          <nav className="desktop-navigation" aria-label="Main navigation">
            <button type="button" onClick={() => chooseCategory("all")}>{t("navNew")}</button>
            <button type="button" onClick={() => chooseCategory("scarves")}>{t("navScarves")}</button>
            <button type="button" onClick={() => chooseCategory("coats")}>{t("navCoats")}</button>
            <button type="button" onClick={() => chooseCategory("women")}>{t("navWomen")}</button>
            <a href="#story">{t("navStory")}</a>
          </nav>
          <div className="header-tools">
            <label className="header-search">
              <Search size={17} strokeWidth={1.7} />
              <input
                type="search"
                value={search}
                onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                placeholder={t("search")}
                aria-label={t("search")}
              />
            </label>
            <button className="language-button" type="button" onClick={changeLanguage} aria-label="Change language">
              {language === "en" ? "AR" : language === "ar" ? "FR" : "EN"}
            </button>
            <IconButton label={`${t("bag")} (${cartCount})`} onClick={() => setCartOpen(true)} className="bag-trigger">
              <ShoppingBag size={19} strokeWidth={1.65} />
              {cartCount > 0 && <span className="bag-count">{cartCount}</span>}
            </IconButton>
          </div>
        </div>
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              className="mobile-navigation"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.22 }}
              aria-label="Mobile navigation"
            >
              <button onClick={() => chooseCategory("all")}>{t("navNew")}</button>
              <button onClick={() => chooseCategory("scarves")}>{t("navScarves")}</button>
              <button onClick={() => chooseCategory("coats")}>{t("navCoats")}</button>
              <button onClick={() => chooseCategory("women")}>{t("navWomen")}</button>
              <a href="#story" onClick={() => setMobileMenuOpen(false)}>{t("navStory")}</a>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main id="top">
        <div className="editorial-marquee" aria-hidden="true">
          <div className="marquee-track">
            {Array.from({ length: 4 }).map((_, index) => (
              <span key={index}>ND SHOP 22 <i>✳</i> THE EVERYDAY EDIT <i>✳</i> SIDI BEL ABBÈS <i>✳</i></span>
            ))}
          </div>
        </div>

        <section className="hero-section">
          <div className="hero-copy-wrap">
            <BlurFade className="hero-copy" delay={0.05}>
              <div className="hero-overline"><span>{t("heroKicker")}</span><span className="hero-edition">01 — 25</span></div>
              <p className="hero-eyebrow"><Sparkles size={13} /> {t("featured")}</p>
              <h1>{t("heroTitle")}</h1>
              <p className="hero-description">{t("heroText")}</p>
              <div className="hero-actions">
                <ShimmerButton type="button" onClick={() => chooseCategory("all")}>
                  {t("shopNow")} <ArrowUpRight size={17} />
                </ShimmerButton>
                <a className="hero-secondary-link" href="#story">{t("discoverStory")} <ArrowDown size={14} /></a>
              </div>
              <div className="hero-footnote"><span>ND / 22</span><span>{t("heroNote")}</span></div>
            </BlurFade>
          </div>
          <div className="hero-visual">
            <Image
              src="/assets/patterned-hijab-edition.webp"
              alt="Patterned hijab from the ND SHOP 22 collection"
              fill
              priority
              sizes="(max-width: 760px) 100vw, 52vw"
              className="hero-image"
            />
            <div className="hero-image-shade" />
            <div className="hero-image-caption"><span>THE BOUTIQUE EDIT</span><span>ND — 22</span></div>
            <BorderBeam size={220} duration={15} />
          </div>
        </section>

        <section className="category-section page-container section-block" aria-labelledby="category-title">
          <div className="section-heading">
            <div><p className="eyebrow">{t("categoriesKicker")}</p><h2 id="category-title">{t("categoriesTitle")}</h2></div>
            <button className="underlined-link" type="button" onClick={() => chooseCategory("all")}>{t("viewAll")} <ArrowUpRight size={15} /></button>
          </div>
          <div className="category-grid">
            <BlurFade delay={0.04}>
              <button className="category-tile category-tile-scarves" onClick={() => chooseCategory("scarves")}>
                <Image src="/assets/patterned-hijab-edition.webp" alt="Scarves and hijabs" fill sizes="(max-width: 700px) 90vw, 31vw" />
                <span className="category-tile-index">01 / CATEGORY</span>
                <span className="category-tile-label">{t("navScarves")} <ArrowUpRight size={18} /></span>
              </button>
            </BlurFade>
            <BlurFade delay={0.12}>
              <button className="category-tile category-tile-coats" onClick={() => chooseCategory("coats")}>
                <Image src="/assets/beige-long-coat-edition.webp" alt="Women's coats" fill sizes="(max-width: 700px) 90vw, 31vw" />
                <span className="category-tile-index">02 / CATEGORY</span>
                <span className="category-tile-label">{t("navCoats")} <ArrowUpRight size={18} /></span>
              </button>
            </BlurFade>
            <BlurFade delay={0.2}>
              <button className="category-tile category-tile-women" onClick={() => chooseCategory("women")}>
                <Image src="/assets/plum-cardigan-set-edition.webp" alt="Women's clothing" fill sizes="(max-width: 700px) 90vw, 31vw" />
                <span className="category-tile-index">03 / CATEGORY</span>
                <span className="category-tile-label">{t("navWomen")} <ArrowUpRight size={18} /></span>
              </button>
            </BlurFade>
          </div>
        </section>

        <section className="collection-section section-block" id="collection" aria-labelledby="collection-title">
          <div className="page-container">
            <div className="section-heading collection-heading">
              <div><p className="eyebrow">{t("collectionKicker")}</p><h2 id="collection-title">{t("collectionTitle")}</h2><p className="section-description">{t("collectionText")}</p></div>
              <div className="collection-mark"><span>ND / 22</span><span>{String(activeProducts.length).padStart(2, "0")} — {t("productCount")}</span></div>
            </div>

            <div className="catalog-toolbar">
              <div className="category-pills" role="group" aria-label="Filter by category">
                {[
                  ["all", t("all")],
                  ["scarves", t("navScarves")],
                  ["coats", t("navCoats")],
                  ["women", t("navWomen")],
                ].map(([value, label]) => (
                  <button key={value} type="button" className={category === value ? "active" : ""} onClick={() => { setCategory(value); setPage(1); }}>{label}</button>
                ))}
              </div>
              <div className="catalog-selects">
                <label className="select-wrap"><SlidersHorizontal size={14} /><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products"><option value="newest">{t("sortNewest")}</option><option value="priceAsc">{t("sortLow")}</option><option value="priceDesc">{t("sortHigh")}</option></select><ChevronDown size={14} /></label>
                <label className="select-wrap"><select value={sizeFilter} onChange={(event) => { setSizeFilter(event.target.value); setPage(1); }} aria-label={t("size")}><option value="">{t("allSizes")}</option>{sizeOptions.map((value) => <option key={value} value={value}>{value}</option>)}</select><ChevronDown size={14} /></label>
              </div>
            </div>
            <div className="catalog-subtoolbar">
              <div className="catalog-toggles">
                <button className={availableOnly ? "toggle-chip selected" : "toggle-chip"} type="button" aria-pressed={availableOnly} onClick={() => { setAvailableOnly((value) => !value); setPage(1); }}><Check size={13} /> {t("inStockOnly")}</button>
                <button className={favoritesOnly ? "toggle-chip selected" : "toggle-chip"} type="button" aria-pressed={favoritesOnly} onClick={() => { setFavoritesOnly((value) => !value); setPage(1); }}><Heart size={13} /> {t("favoritesOnly")} ({favorites.length})</button>
              </div>
              <div className="catalog-result-tools">
                <span>{filteredProducts.length} {t("results")}</span>
                {(category !== "all" || search || sizeFilter || availableOnly || favoritesOnly || sort !== "newest") && <button type="button" onClick={resetFilters}>{t("clearFilters")}</button>}
              </div>
            </div>

            {loading ? (
              <div className="catalog-state"><LoaderCircle className="spin" size={24} /> {t("loading")}</div>
            ) : loadError ? (
              <div className="catalog-state error-state">{t("loadError")} <button onClick={refreshStore}>{t("retry")}</button></div>
            ) : visibleProducts.length ? (
              <div className="product-grid">
                {visibleProducts.map((product, index) => {
                  const title = productTitle(product, language);
                  const available = isAvailable(product);
                  return (
                    <BlurFade key={product.id} delay={Math.min(index * 0.035, 0.24)} y={14}>
                      <MagicCard className="product-card">
                        <div className="product-photo-wrap">
                          <button className="product-photo-button" type="button" onClick={() => openProduct(product)} aria-label={`${t("details")}: ${title}`}>
                            <ProductPhoto src={product.image} alt={title} />
                          </button>
                          <button className={`favorite-button ${favorites.includes(product.id) ? "is-favorite" : ""}`} type="button" onClick={() => toggleFavorite(product.id)} aria-label={favorites.includes(product.id) ? t("removeSaved") : t("save")} aria-pressed={favorites.includes(product.id)}>
                            <Heart size={17} fill={favorites.includes(product.id) ? "currentColor" : "none"} />
                          </button>
                          <span className="product-index">{String((currentPage - 1) * PAGE_SIZE + index + 1).padStart(2, "0")}</span>
                        </div>
                        <div className="product-card-info">
                          <div className="product-card-topline"><span>{categoryLabel(language, product.category)}</span><span className={available ? "stock-dot in" : "stock-dot"}>{available ? t("inStock") : t("unavailable")}</span></div>
                          <button className="product-card-title" type="button" onClick={() => openProduct(product)}>{title}</button>
                          <div className="product-card-bottom"><strong>{priceText(product, language)}</strong><button type="button" onClick={() => openProduct(product)} aria-label={`${t("details")}: ${title}`}><ArrowUpRight size={17} /></button></div>
                        </div>
                      </MagicCard>
                    </BlurFade>
                  );
                })}
              </div>
            ) : (
              <div className="catalog-state empty-state"><span>✳</span><h3>{search || favoritesOnly ? t("searchEmpty") : t("noProducts")}</h3><button onClick={resetFilters}>{t("clearFilters")}</button></div>
            )}

            {pageCount > 1 && (
              <div className="pagination" aria-label="Product pages">
                <button type="button" disabled={currentPage === 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>{language === "ar" ? "السابق" : language === "fr" ? "Précédent" : "Previous"}</button>
                <span>{currentPage} / {pageCount}</span>
                <button type="button" disabled={currentPage === pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))}>{language === "ar" ? "التالي" : language === "fr" ? "Suivant" : "Next"}</button>
              </div>
            )}
          </div>
        </section>

        <section className="story-section section-block page-container" id="story">
          <div className="story-visual">
            <Image src="/assets/burgundy-scarf-set-edition.webp" alt="Burgundy outfit from ND SHOP 22" fill sizes="(max-width: 760px) 100vw, 48vw" />
            <span className="story-stamp">ND<br />22</span>
            <span className="story-image-label">ISSUE 001 / THE LABEL</span>
          </div>
          <BlurFade className="story-copy" delay={0.08}>
            <p className="eyebrow">{t("storyKicker")}</p>
            <h2>{t("storyTitle")}</h2>
            <p>{t("storyText")}</p>
            <a href="#contact" className="underlined-link">{t("contactUs")} <ArrowUpRight size={16} /></a>
            <div className="story-signature"><span>ND SHOP 22</span><i>—</i><span>Sidi Bel Abbès</span></div>
          </BlurFade>
        </section>

        <section className="steps-section section-block page-container">
          <div className="section-heading"><div><p className="eyebrow">{t("howKicker")}</p><h2>{t("howTitle")}</h2></div></div>
          <div className="steps-grid">
            {[
              ["01", t("step1Title"), t("step1Text"), "⌕"],
              ["02", t("step2Title"), t("step2Text"), "◇"],
              ["03", t("step3Title"), t("step3Text"), "↗"],
            ].map(([number, title, text, icon], index) => (
              <BlurFade key={number} delay={index * 0.08}>
                <article className="step-card"><span className="step-number">{number}</span><span className="step-icon">{icon}</span><h3>{title}</h3><p>{text}</p></article>
              </BlurFade>
            ))}
          </div>
        </section>

        <section className="service-strip">
          <div className="page-container service-grid">
            <div><span className="service-symbol">✳</span><div><b>{t("service1")}</b><small>{t("service1Text")}</small></div></div>
            <div><span className="service-symbol">⌂</span><div><b>{t("service2")}</b><small>{t("service2Text")}</small></div></div>
            <div><span className="service-symbol">♡</span><div><b>{t("service3")}</b><small>{t("service3Text")}</small></div></div>
          </div>
        </section>

        <section className="policies-section page-container section-block" id="policies">
          <div className="section-heading"><div><p className="eyebrow">{t("policiesKicker")}</p><h2>{t("policiesTitle")}</h2></div></div>
          <div className="policy-grid">
            <article><span>01</span><h3>{t("shipping")}</h3><p>{policyText(storeSettings, language, "delivery")}</p></article>
            <article><span>02</span><h3>{t("returns")}</h3><p>{policyText(storeSettings, language, "returns")}</p></article>
            <article><span>03</span><h3>{t("payment")}</h3><p>{policyText(storeSettings, language, "payment")}</p></article>
          </div>
        </section>
      </main>

      <footer className="site-footer" id="contact">
        <div className="page-container footer-main">
          <div className="footer-brand-block"><Link href="#top" className="brand-lockup brand-light"><span className="brand-seal">ND</span><span className="brand-name">SHOP <b>22</b></span></Link><p>{t("footerLine")}</p><span className="footer-location">{t("location")}</span></div>
          <div className="footer-column"><h3>{t("explore")}</h3><button onClick={() => chooseCategory("all")}>{t("navNew")}</button><button onClick={() => chooseCategory("scarves")}>{t("navScarves")}</button><button onClick={() => chooseCategory("coats")}>{t("navCoats")}</button><button onClick={() => chooseCategory("women")}>{t("navWomen")}</button></div>
          <div className="footer-column"><h3>{t("help")}</h3><a href="#policies">{t("shipping")}</a><a href="#policies">{t("returns")}</a><a href="#policies">{t("payment")}</a></div>
          <div className="footer-column footer-contact"><h3>{t("contact")}</h3><a href={`https://www.instagram.com/${encodeURIComponent((storeSettings.instagram || "nd.shop_22").replace(/^@/, ""))}/`} target="_blank" rel="noreferrer"><Instagram size={15} /> Instagram · @{(storeSettings.instagram || "nd.shop_22").replace(/^@/, "")}</a>{storeSettings.whatsapp ? <span>WhatsApp · {storeSettings.whatsapp}</span> : <span>{t("whatsappPending")}</span>}{(storeSettings.legalName || storeSettings.commercialRegister || storeSettings.legalAddress) && <small>{[storeSettings.legalName, storeSettings.commercialRegister, storeSettings.legalAddress].filter(Boolean).join(" · ")}</small>}</div>
        </div>
        <div className="page-container footer-bottom"><span>© {new Date().getFullYear()} ND SHOP 22</span><span>{t("rights")}</span><span>ALGERIA</span></div>
      </footer>

      <AnimatePresence>
        {(selectedProduct || cartOpen || checkoutOpen) && (
          <motion.button className="modal-backdrop" type="button" aria-label={t("close")} onClick={closeAllOverlays} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedProduct && (
          <motion.div className="product-dialog modal-panel" role="dialog" aria-modal="true" aria-labelledby="product-dialog-title" initial={{ opacity: 0, y: 20, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.99 }} transition={{ duration: reduceMotion ? 0 : 0.24 }}>
            <button className="modal-close" type="button" onClick={closeProduct} aria-label={t("close")}><X size={20} /></button>
            <div className="detail-layout">
              <div className="detail-gallery">
                <div className={`detail-main-image ${zoomed ? "zoomed" : ""}`} onClick={() => setZoomed((value) => !value)}><ProductPhoto src={detailImage || selectedProduct.image} alt={productTitle(selectedProduct, language)} /><button className="detail-zoom-button" type="button" aria-label="Toggle image zoom" onClick={(event) => { event.stopPropagation(); setZoomed((value) => !value); }}><ZoomIn size={17} /></button></div>
                {detailImages.length > 1 && <div className="detail-thumbnails">{detailImages.map((src) => <button type="button" key={src} className={detailImage === src ? "active" : ""} onClick={() => { setDetailImage(src); setZoomed(false); }}><ProductPhoto src={src} alt={productTitle(selectedProduct, language)} /></button>)}</div>}
              </div>
              <div className="detail-copy">
                <p className="eyebrow">{categoryLabel(language, selectedProduct.category)}</p>
                <h2 id="product-dialog-title">{productTitle(selectedProduct, language)}</h2>
                <div className="detail-price">{priceText(selectedProduct, language)}</div>
                {productDescription(selectedProduct, language) && <p className="detail-description">{productDescription(selectedProduct, language)}</p>}
                <p className="detail-option-heading">{t("selectOptions")}</p>
                {productSizes(selectedProduct).length > 0 && <div className="detail-option-group"><span>{t("size")}</span><div className="option-buttons">{productSizes(selectedProduct).map((value) => <button type="button" key={value} className={selectedSize === value ? "selected" : ""} onClick={() => { setSelectedSize(value); setDetailQuantity((quantity) => Math.min(quantity, Math.max(1, stockFor(selectedProduct, value, selectedColor)))); }}>{value}</button>)}</div></div>}
                {productColors(selectedProduct).length > 0 && <div className="detail-option-group"><span>{t("color")}</span><div className="option-buttons">{productColors(selectedProduct).map((value) => <button type="button" key={value} className={selectedColor === value ? "selected" : ""} onClick={() => { setSelectedColor(value); setDetailQuantity((quantity) => Math.min(quantity, Math.max(1, stockFor(selectedProduct, selectedSize, value)))); }}>{value}</button>)}</div></div>}
                <div className="detail-availability"><span className={selectedAvailable ? "availability-dot available" : "availability-dot"} />{selectedAvailable ? t("inStock") : t("unavailable")}</div>
                <div className="detail-buy-row">
                  <div className="quantity-control" aria-label={t("quantity")}>
                    <button type="button" aria-label="Decrease quantity" onClick={() => setDetailQuantity((value) => Math.max(1, value - 1))}><Minus size={14} /></button>
                    <span>{detailQuantity}</span>
                    <button type="button" aria-label="Increase quantity" onClick={() => setDetailQuantity((value) => Math.min(20, selectedStock || 1, value + 1))}><Plus size={14} /></button>
                  </div>
                  <ShimmerButton type="button" disabled={!selectedAvailable || selectedStock < 1 || selectedPrice === null} onClick={() => {
                    if (productSizes(selectedProduct).length && !selectedSize) return showToast(t("chooseSize"));
                    if (productColors(selectedProduct).length && !selectedColor) return showToast(t("chooseColor"));
                    if (addProductToCart(selectedProduct, detailQuantity, selectedSize, selectedColor)) {
                      closeProduct();
                      setCartOpen(true);
                    }
                  }}>{t("addToBag")} <ShoppingBag size={16} /></ShimmerButton>
                </div>
                <p className="detail-delivery-note">{t("deliveryUnknown")}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cartOpen && (
          <motion.aside className="cart-drawer modal-panel" role="dialog" aria-modal="true" aria-labelledby="cart-title" initial={{ x: isRtl ? "-100%" : "100%" }} animate={{ x: 0 }} exit={{ x: isRtl ? "-100%" : "100%" }} transition={{ duration: reduceMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}>
            <div className="drawer-heading"><div><p className="eyebrow">{t("selection")}</p><h2 id="cart-title">{t("bag")} <span>({cartCount})</span></h2></div><button className="modal-close inline-close" type="button" onClick={() => setCartOpen(false)} aria-label={t("close")}><X size={20} /></button></div>
            {cartLines.length === 0 ? (
              <div className="empty-bag"><span><ShoppingBag size={25} /></span><h3>{t("emptyBag")}</h3><p>{t("emptyBagText")}</p><button className="underlined-link" type="button" onClick={() => setCartOpen(false)}>{t("continue")}</button></div>
            ) : (
              <>
                <div className="cart-items-list">
                  {cartLines.map(({ item, product }) => (
                    <article className="cart-line" key={item.key}>
                      <div className="cart-line-photo"><ProductPhoto src={product.image} alt={productTitle(product, language)} /></div>
                      <div className="cart-line-content"><div className="cart-line-top"><h3>{productTitle(product, language)}</h3><button type="button" aria-label={t("close")} onClick={() => removeCartItem(item.key)}><Trash2 size={15} /></button></div><p>{[item.color, item.size].filter(Boolean).join(" · ")}</p><strong>{priceText(product, language)}</strong><div className="cart-line-bottom"><div className="quantity-control compact"><button type="button" aria-label="Decrease quantity" onClick={() => updateCartQuantity(item, -1)}><Minus size={12} /></button><span>{item.qty}</span><button type="button" aria-label="Increase quantity" onClick={() => updateCartQuantity(item, 1)}><Plus size={12} /></button></div><button className="remove-link" type="button" onClick={() => removeCartItem(item.key)}>{t("remove")}</button></div></div>
                    </article>
                  ))}
                </div>
                <div className="cart-summary"><div><span>{t("subtotal")}</span><strong>{money(subtotal, language)}</strong></div><p>{t("deliveryUnknown")}</p><button className="checkout-button" type="button" disabled={cartHasUnavailableItems} onClick={openCheckout}>{t("checkout")} <ArrowUpRight size={16} /></button><small>{t("checkoutNote")}</small></div>
              </>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {checkoutOpen && (
          <motion.div className="checkout-dialog modal-panel" role="dialog" aria-modal="true" aria-labelledby="checkout-title" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: reduceMotion ? 0 : 0.22 }}>
            <button className="modal-close" type="button" onClick={() => { setCheckoutOpen(false); if (!order) setCartOpen(true); }} aria-label={t("close")}><X size={20} /></button>
            {order ? (
              <div className="order-success"><span className="success-icon"><Check size={28} /></span><p className="eyebrow">{t("orderSuccess")}</p><h2>{order.id}</h2><p>{order.status === "awaiting_shipping_quote" ? t("orderPending") : t("orderReceived")}</p><div className="order-totals"><div><span>{t("subtotal")}</span><b>{money(Number(order.subtotal || 0), language)}</b></div>{Number(order.discountAmount || 0) > 0 && <div><span>{t("discount")}</span><b>-{money(Number(order.discountAmount), language)}</b></div>}{order.total !== null && <div><span>{t("total")}</span><b>{money(Number(order.total), language)}</b></div>}</div><ShimmerButton type="button" onClick={() => { setCheckoutOpen(false); setOrder(null); }}>{t("continue")}</ShimmerButton></div>
            ) : (
              <div className="checkout-layout">
                <div className="checkout-form-wrap">
                  <p className="eyebrow">{t("guest")}</p>
                  <h2 id="checkout-title">{t("checkoutTitle")}</h2>
                  <form className="checkout-form" onSubmit={submitOrder}>
                    <label>{t("fullName")}<input name="name" autoComplete="name" required maxLength={100} /></label>
                    <label>{t("phone")}<input name="phone" type="tel" inputMode="tel" autoComplete="tel" required minLength={8} maxLength={30} pattern="[+0-9() .-]{8,30}" /></label>
                    <div className="form-two"><label>{t("wilaya")}<input name="wilaya" autoComplete="address-level1" required maxLength={80} value={wilayaValue} onChange={(event) => setWilayaValue(event.target.value)} /></label><label>{t("commune")}<input name="commune" autoComplete="address-level2" required maxLength={100} /></label></div>
                    <label>{t("address")}<textarea name="address" autoComplete="street-address" required rows={2} maxLength={300} /></label>
                    <label>{t("note")}<textarea name="note" rows={2} maxLength={500} /></label>
                    {storeSettings.cashOnDeliveryEnabled && <label>{t("paymentMethod")}<select name="paymentMethod"><option value="cod">{t("cod")}</option></select></label>}
                    <div className="coupon-field"><label>{t("coupon")}<input value={couponCode} onChange={(event) => { couponRevision.current += 1; setCouponLoading(false); setCouponCode(event.target.value); setCoupon(null); setCouponMessage(""); }} maxLength={40} autoComplete="off" /></label><button type="button" onClick={applyCoupon} disabled={couponLoading}>{couponLoading ? <LoaderCircle size={15} className="spin" /> : t("apply")}</button><span className={coupon ? "coupon-message success" : "coupon-message"} aria-live="polite">{couponMessage}</span></div>
                    <button className="checkout-submit" type="submit" disabled={submitting || cartHasUnavailableItems}>{submitting ? <><LoaderCircle className="spin" size={16} /> {t("sending")}</> : <>{t("sendOrder")} <ArrowUpRight size={16} /></>}</button>
                  </form>
                </div>
                <aside className="checkout-summary">
                  <h3>{t("bag")}</h3>
                  {cartLines.map(({ item, product }) => <div className="checkout-summary-line" key={item.key}><span>{productTitle(product, language)} × {item.qty}</span><b>{money((numeric(product.price) || 0) * item.qty, language)}</b></div>)}
                  <div className="checkout-summary-line"><span>{t("subtotal")}</span><b>{money(subtotal, language)}</b></div>
                  {discountAmount > 0 && <div className="checkout-summary-line"><span>{t("discount")}</span><b>-{money(discountAmount, language)}</b></div>}
                  <div className="checkout-summary-line"><span>{t("delivery")}</span><b>{deliveryFee === null ? "—" : money(deliveryFee, language)}</b></div>
                  <div className="checkout-grand-total"><span>{t("total")}</span><b>{deliveryFee === null ? `${money(Math.max(0, subtotal - discountAmount), language)} + ${t("delivery")}` : money(Math.max(0, subtotal - discountAmount) + deliveryFee, language)}</b></div>
                  <p>{t("deliveryUnknown")}</p>
                </aside>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && <motion.div className="toast-message" role="status" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>{toast}</motion.div>}
      </AnimatePresence>
    </div>
  );
}
