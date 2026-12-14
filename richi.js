"use strict";

(() => {
  const body = document.body;
  const themeToggle = document.getElementById("theme-toggle");
  const announcement = document.getElementById("announcement");
  const announcementClose = document.getElementById("announcement-close");
  const mobileMenuButton = document.getElementById("mobile-menu-btn");
  const mobileNav = document.getElementById("mobile-nav");
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-input");
  const sortSelect = document.getElementById("sort-select");
  const filterButtons = Array.from(document.querySelectorAll("[data-category].filter-btn"));
  const productCards = Array.from(document.querySelectorAll(".product-card"));
  const resultsStatus = document.getElementById("results-status");
  const noResults = document.getElementById("no-results");
  const productsGrid = document.getElementById("products-grid");
  const dimensionRealm = document.getElementById("dimension-realm");
  const dimensionBackdropField = document.getElementById("dimension-backdrop-field");
  const dimensionTitle = document.getElementById("dimension-title");
  const dimensionSubtitle = document.getElementById("dimension-subtitle");
  const dimensionGallery = document.getElementById("dimension-gallery");
  const dimensionReplayBtn = document.getElementById("dimension-replay");
  const dimensionExitBtn = document.getElementById("dimension-exit");
  const dimensionPortal = document.getElementById("dimension-portal");
  const portalSuctionStage = document.getElementById("portal-suction-stage");
  const portalStatusText = document.getElementById("portal-status-text");
  const cartButton = document.getElementById("cart-btn");
  const cartPanel = document.getElementById("cart-panel");
  const cartClose = document.getElementById("cart-close");
  const cartBackdrop = document.getElementById("drawer-backdrop");
  const cartItemsList = document.getElementById("cart-items");
  const cartEmpty = document.getElementById("cart-empty");
  const cartCount = document.getElementById("cart-count");
  const cartNote = document.querySelector(".cart-note");
  const cartTotal = document.getElementById("cart-total");
  const cartSubtotal = document.getElementById("cart-subtotal");
  const newsletterForm = document.getElementById("newsletter-form");
  const newsletterEmail = document.getElementById("newsletter-email");
  const newsletterStatus = document.getElementById("newsletter-status");
  const quickViewDialog = document.getElementById("quick-view-dialog");
  const quickViewContent = document.getElementById("quick-view-content");
  const cart = new Map();
  const CART_STORAGE_KEY = "richi-cart";
  let pendingCartQuantities = null;
  let selectedCategory = "all";
  let activeDimension = null;
  let portalTimers = [];
  let svgUidCounter = 0;
  let previousFocus = null;

  const DIMENSION_CONFIG = {
    processors: {
      title: "Processors Dimension",
      subtitle: "A silicon realm filled with AMD and Intel desktop, workstation, and high-core-count processor visuals.",
      portalMessage: "Pulling AMD & Intel processors into dimension...",
      suctionGlows: ["#ff5b37", "#3eb6ff", "#ff8a3d", "#38d9d0"],
      items: [
        { variant: "amd-ryzen", brand: "amd", brandLabel: "AMD", name: "AMD Desktop Processor", meta: "Notched AM5 heatspreader visual with gold contact matrix and crimson accent." },
        { variant: "intel-core", brand: "intel", brandLabel: "Intel", name: "Intel Core Processor", meta: "LGA-style brushed metallic IHS with sapphire PCB and cyan compute glow." },
        { variant: "amd-x3d", brand: "amd", brandLabel: "AMD", name: "AMD 3D-Cache Chiplet", meta: "Exposed multi-chiplet silicon package featuring stacked cache architecture." },
        { variant: "intel-unlocked", brand: "intel", brandLabel: "Intel", name: "Intel Unlocked Silicon", meta: "High-frequency copper-core processor layout with precision trace array." },
        { variant: "amd-epyc", brand: "amd", brandLabel: "AMD", name: "AMD Multi-CCD Workstation", meta: "Wide multi-die processor visual built for heavy parallel workloads." },
        { variant: "intel-mobile", brand: "intel", brandLabel: "Intel", name: "Intel Tile SoC Package", meta: "Compact multi-tile processor substrate with mirror-finish compute dies." }
      ]
    },
    "graphics-cards": {
      title: "Graphics Cards Dimension",
      subtitle: "Step into a cooling-shroud vault packed with tri-fan, vapor-chamber, and liquid-cooled GPU visuals.",
      portalMessage: "Warping graphics cards into dimension...",
      suctionGlows: ["#38d9d0", "#8b6cff", "#ff5b37", "#6a9cff"],
      items: [
        { variant: "gpu-trifan", brand: "rtx", brandLabel: "Flagship", name: "Triple-Fan Axial GPU", meta: "Full-length 3-fan shroud with illuminated edge bar and copper heatpipes." },
        { variant: "gpu-founders", brand: "ref", brandLabel: "Reference", name: "Dual-Axial Vapor GPU", meta: "Precision unibody fin-stack frame with flow-through cooling fan." },
        { variant: "gpu-radeon", brand: "amd", brandLabel: "Radeon-Style", name: "Crimson Tri-Fan GPU", meta: "Matte charcoal & crimson gaming shroud with triple high-airflow blades." },
        { variant: "gpu-compact", brand: "sff", brandLabel: "Compact", name: "Dual-Fan SFF Graphics Card", meta: "Two-slot compact GPU visual engineered for tight airflow builds." },
        { variant: "gpu-hybrid", brand: "aio", brandLabel: "Hybrid", name: "Liquid-Cooled GPU Block", meta: "Full-cover waterblock aesthetic with braided coolant ports." },
        { variant: "gpu-white", brand: "ice", brandLabel: "Frost", name: "Ice-Edition Tri-Fan GPU", meta: "Clean silver-white aluminum shroud with frost-cyan fan rings." }
      ]
    },
    motherboards: {
      title: "Motherboards Dimension",
      subtitle: "Explore full-ATX, Micro-ATX, and Mini-ITX circuit board layouts with armored slots and VRM cooling.",
      portalMessage: "Pulling motherboards into dimension...",
      suctionGlows: ["#45d1b8", "#f5b942", "#38d9d0", "#6a9cff"],
      items: [
        { variant: "mobo-atx", brand: "atx", brandLabel: "ATX", name: "ATX Performance Motherboard", meta: "Full-size board with dual VRM heatsinks, 4 DIMM slots, and armored PCIe." },
        { variant: "mobo-itx", brand: "itx", brandLabel: "Mini-ITX", name: "Mini-ITX Compact Board", meta: "High-density footprint with oversized thermal armor and M.2 stack." },
        { variant: "mobo-creator", brand: "pro", brandLabel: "Creator", name: "Brushed Silver Creator Board", meta: "Clean metallic shields with gold trace accents and multi-M.2 cooling." },
        { variant: "mobo-oc", brand: "oc", brandLabel: "Extreme OC", name: "2-DIMM Overclocking Board", meta: "Stealth matte PCB with dual-slot memory trace optimization." },
        { variant: "mobo-matx", brand: "matx", brandLabel: "Micro-ATX", name: "Micro-ATX Balanced Board", meta: "Versatile mid-size layout with cyan diagnostic accents." }
      ]
    },
    memory: {
      title: "Memory Dimension",
      subtitle: "High-bandwidth DDR5 kits, low-profile matte sticks, and precision aluminum heatspreaders.",
      portalMessage: "Warping memory modules into dimension...",
      suctionGlows: ["#d85cff", "#38d9d0", "#6a9cff", "#ff6ea8"],
      items: [
        { variant: "ram-rgb", brand: "rgb", brandLabel: "RGB DDR5", name: "Prism RGB Dual-Channel Kit", meta: "Sculpted dark heatspreader topped with a glowing cyan-violet light bar." },
        { variant: "ram-lowprofile", brand: "stealth", brandLabel: "Low-Profile", name: "Matte Stealth DIMM", meta: "Compact clearance module designed to fit beneath large air coolers." },
        { variant: "ram-silver", brand: "oc", brandLabel: "Titanium", name: "Brushed Aluminum Fin Kit", meta: "Machined metallic heatspreader with exposed top cooling fins." },
        { variant: "ram-white", brand: "ice", brandLabel: "Frost RGB", name: "White Diffuser Memory Kit", meta: "Minimal white aluminum casing with soft cyan-ice top glow." },
        { variant: "ram-ecc", brand: "work", brandLabel: "Workstation", name: "Registered ECC Module", meta: "Exposed DRAM IC layout with center PMIC and thermal pads." }
      ]
    },
    storage: {
      title: "Storage Dimension",
      subtitle: "Ultra-fast PCIe NVMe M.2 drives, finned thermal shields, and solid-state storage arrays.",
      portalMessage: "Pulling solid-state storage into dimension...",
      suctionGlows: ["#4fa8ff", "#38d9d0", "#f5b942", "#6a9cff"],
      items: [
        { variant: "ssd-heatsink", brand: "gen5", brandLabel: "PCIe Gen5", name: "Finned Heatsink M.2 NVMe", meta: "Layered aluminum thermal fin array cooling a high-speed M.2 module." },
        { variant: "ssd-nvme", brand: "m2", brandLabel: "M.2 2280", name: "Bare NVMe Silicon Stick", meta: "Exposed controller, DRAM cache, and dual NAND flash packages." },
        { variant: "ssd-sata", brand: "sata", brandLabel: "2.5\" SATA", name: "Brushed 2.5-inch SATA SSD", meta: "Anodized dark-metal enclosure with precision chamfered edges." },
        { variant: "ssd-portable", brand: "usb", brandLabel: "Portable", name: "Rugged External USB-C SSD", meta: "Pocket-sized ribbed aluminum shell with status LED indicator." },
        { variant: "ssd-aic", brand: "aic", brandLabel: "Add-In Card", name: "PCIe Add-In Storage Card", meta: "Full-height finned storage card with gold PCIe edge connector." }
      ]
    },
    gear: {
      title: "Gear Dimension",
      subtitle: "Mechanical keyboards, lightweight mice, studio headsets, and high-refresh displays.",
      portalMessage: "Entering the peripherals & gear dimension...",
      suctionGlows: ["#ff7a45", "#6a9cff", "#38d9d0", "#e056fd"],
      items: [
        { variant: "gear-keyboard", brand: "kbd", brandLabel: "75% Mech", name: "Custom Mechanical Keyboard", meta: "Compact aluminum chassis with backlit keycaps and rotary media knob." },
        { variant: "gear-mouse", brand: "mouse", brandLabel: "Wireless", name: "Ultralight Gaming Mouse", meta: "Sculpted low-mass shell with glowing scroll-wheel ring." },
        { variant: "gear-headset", brand: "audio", brandLabel: "Spatial Audio", name: "Studio Gaming Headset", meta: "Plush closed-back earcups with brushed yoke and boom mic." },
        { variant: "gear-monitor", brand: "display", brandLabel: "Curved", name: "High-Refresh Curved Monitor", meta: "Ultra-thin bezel display with cyan horizon glow and sleek stand." },
        { variant: "gear-controller", brand: "pad", brandLabel: "Pro Pad", name: "Wireless Pro Controller", meta: "Ergonomic dual-stick gamepad with precision triggers." }
      ]
    }
  };

  const CATEGORY_DEFAULT_VARIANT = {
    processors: "amd-ryzen",
    "graphics-cards": "gpu-trifan",
    motherboards: "mobo-atx",
    memory: "ram-rgb",
    storage: "ssd-heatsink",
    gear: "gear-keyboard",
    build: "build-tower"
  };

  function svgMarkupForVariant(variant, uid) {
    switch (variant) {
      case "amd-ryzen":
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <defs>
            <linearGradient id="pcb-${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#17382e"/><stop offset="100%" stop-color="#0b1d18"/></linearGradient>
            <linearGradient id="ihs-${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d8e2ec"/><stop offset="50%" stop-color="#9fb0c2"/><stop offset="100%" stop-color="#697a8c"/></linearGradient>
            <linearGradient id="amd-${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff6b3d"/><stop offset="100%" stop-color="#d92b2b"/></linearGradient>
          </defs>
          <rect x="26" y="10" width="128" height="120" rx="10" fill="url(#pcb-${uid})" stroke="#4cd49e" stroke-width="1.5"/>
          <g fill="#e5b84b">
            <rect x="33" y="18" width="6" height="4" rx="1"/><rect x="44" y="18" width="6" height="4" rx="1"/><rect x="130" y="18" width="6" height="4" rx="1"/><rect x="141" y="18" width="6" height="4" rx="1"/>
            <rect x="33" y="118" width="6" height="4" rx="1"/><rect x="44" y="118" width="6" height="4" rx="1"/><rect x="130" y="118" width="6" height="4" rx="1"/><rect x="141" y="118" width="6" height="4" rx="1"/>
            <polygon points="33,110 41,110 33,102"/>
          </g>
          <path d="M56 20 H124 L132 28 V42 L140 50 V90 L132 98 V112 L124 120 H56 L48 112 V98 L40 90 V50 L48 42 V28 Z" fill="url(#ihs-${uid})" stroke="#eef4fa" stroke-width="1.4"/>
          <rect x="64" y="38" width="52" height="64" rx="6" fill="none" stroke="rgba(16,28,42,0.35)" stroke-width="1.4"/>
          <rect x="74" y="47" width="32" height="32" rx="4" fill="url(#amd-${uid})"/>
          <path d="M81 55 H99 V73 L93 67 V61 H87 Z" fill="#ffffff"/>
          <text x="90" y="96" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="900" fill="#182433" letter-spacing="1.5">AMD</text>
        </svg>`;
      case "amd-x3d":
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <defs>
            <linearGradient id="x3d-pcb-${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2a151c"/><stop offset="100%" stop-color="#12090e"/></linearGradient>
            <linearGradient id="x3d-die-${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff5b37"/><stop offset="100%" stop-color="#ffaa2b"/></linearGradient>
          </defs>
          <rect x="26" y="10" width="128" height="120" rx="10" fill="url(#x3d-pcb-${uid})" stroke="#ff6b3d" stroke-width="1.6"/>
          <rect x="44" y="24" width="92" height="92" rx="8" fill="#1b2638" stroke="#f5b942" stroke-width="1.4"/>
          <rect x="54" y="34" width="32" height="30" rx="4" fill="url(#x3d-die-${uid})" stroke="#ffd37a" stroke-width="1.2"/>
          <rect x="94" y="34" width="32" height="30" rx="4" fill="url(#x3d-die-${uid})" stroke="#ffd37a" stroke-width="1.2"/>
          <rect x="54" y="74" width="72" height="30" rx="4" fill="#293a54" stroke="#38d9d0" stroke-width="1.3"/>
          <path d="M62 84 H118 M62 94 H104" stroke="#ff914d" stroke-width="2.4" stroke-linecap="round"/>
          <text x="90" y="124" text-anchor="middle" font-family="system-ui, sans-serif" font-size="8.5" font-weight="800" fill="#ffb37a" letter-spacing="1.4">AMD 3D-CACHE</text>
        </svg>`;
      case "amd-epyc":
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <rect x="16" y="16" width="148" height="108" rx="10" fill="#142923" stroke="#ff6b3d" stroke-width="1.5"/>
          <rect x="26" y="24" width="128" height="92" rx="7" fill="#9fb1c4" stroke="#e8f0f7" stroke-width="1.4"/>
          <g fill="#223244" stroke="#ff7a45" stroke-width="1">
            <rect x="35" y="34" width="22" height="16" rx="2"/><rect x="63" y="34" width="22" height="16" rx="2"/><rect x="95" y="34" width="22" height="16" rx="2"/><rect x="123" y="34" width="22" height="16" rx="2"/>
            <rect x="35" y="90" width="22" height="16" rx="2"/><rect x="63" y="90" width="22" height="16" rx="2"/><rect x="95" y="90" width="22" height="16" rx="2"/><rect x="123" y="90" width="22" height="16" rx="2"/>
          </g>
          <rect x="66" y="57" width="48" height="26" rx="4" fill="#d93b2b"/>
          <text x="90" y="74" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10" font-weight="900" fill="#ffffff" letter-spacing="1.2">AMD</text>
        </svg>`;
      case "intel-core":
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <defs>
            <linearGradient id="int-pcb-${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#103666"/><stop offset="100%" stop-color="#081a36"/></linearGradient>
            <linearGradient id="int-ihs-${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ebf4fc"/><stop offset="52%" stop-color="#a8bfd6"/><stop offset="100%" stop-color="#6b829c"/></linearGradient>
            <linearGradient id="int-glow-${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38d9d0"/><stop offset="100%" stop-color="#2b7bff"/></linearGradient>
          </defs>
          <rect x="28" y="10" width="124" height="120" rx="9" fill="url(#int-pcb-${uid})" stroke="#4da3ff" stroke-width="1.6"/>
          <path d="M40 24 H52 V19 H128 V24 H140 V54 H145 V86 H140 V116 H128 V121 H52 V116 H40 V86 H35 V54 H40 Z" fill="url(#int-ihs-${uid})" stroke="#ffffff" stroke-width="1.2"/>
          <rect x="57" y="34" width="66" height="72" rx="7" fill="none" stroke="rgba(16,42,78,0.35)" stroke-width="1.4"/>
          <rect x="68" y="45" width="44" height="28" rx="5" fill="url(#int-glow-${uid})"/>
          <circle cx="104" cy="54" r="3" fill="#ffffff"/>
          <text x="90" y="92" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="900" fill="#0d284d" letter-spacing="1">intel</text>
          <polygon points="34,122 43,122 34,113" fill="#f5c542"/>
        </svg>`;
      case "intel-unlocked":
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <rect x="28" y="10" width="124" height="120" rx="9" fill="#091a34" stroke="#38d9d0" stroke-width="1.6"/>
          <rect x="42" y="22" width="96" height="96" rx="8" fill="#182b47" stroke="#5fb3ff" stroke-width="1.4"/>
          <rect x="58" y="34" width="64" height="72" rx="6" fill="#0b1728" stroke="#38d9d0" stroke-width="1.4"/>
          <g stroke="#3eb6ff" stroke-width="2" fill="none">
            <path d="M70 46 H110 V64 H70 Z"/><path d="M74 74 H106 M74 84 H106 M74 94 H94"/>
          </g>
          <text x="90" y="59" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9" font-weight="900" fill="#8eeeff" letter-spacing="1">CORE</text>
        </svg>`;
      case "intel-mobile":
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <rect x="20" y="20" width="140" height="100" rx="8" fill="#0d2e5c" stroke="#53b4ff" stroke-width="1.5"/>
          <rect x="34" y="34" width="44" height="72" rx="5" fill="#1b4d8c" stroke="#7dd3fc" stroke-width="1.3"/>
          <rect x="86" y="34" width="28" height="34" rx="4" fill="#38d9d0"/>
          <rect x="120" y="34" width="26" height="34" rx="4" fill="#4da3ff"/>
          <rect x="86" y="74" width="60" height="32" rx="4" fill="#132542" stroke="#38d9d0" stroke-width="1.2"/>
          <circle cx="56" cy="70" r="12" fill="#091b36" stroke="#7dd3fc" stroke-width="1.5"/>
        </svg>`;
      case "gpu-trifan":
      case "gpu-radeon":
      case "gpu-white": {
        const isRadeon = variant === "gpu-radeon";
        const isWhite = variant === "gpu-white";
        const bodyFill = isWhite ? "#dce6f0" : "#152338";
        const rimColor = isRadeon ? "#ff5b37" : (isWhite ? "#38d9d0" : "#38d9d0");
        const bladeColor = isRadeon ? "#ff7b5c" : (isWhite ? "#58b6f7" : "#44d5d2");
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <rect x="12" y="36" width="156" height="64" rx="10" fill="${bodyFill}" stroke="${rimColor}" stroke-width="1.8"/>
          <rect x="20" y="42" width="140" height="5" rx="2.5" fill="${rimColor}"/>
          <rect x="18" y="100" width="68" height="8" rx="2" fill="#e2b444"/>
          <rect x="92" y="100" width="24" height="8" rx="2" fill="#e2b444"/>
          <g fill="#0c1522" stroke="${bladeColor}" stroke-width="1.8">
            <circle cx="44" cy="71" r="20"/><circle cx="90" cy="71" r="20"/><circle cx="136" cy="71" r="20"/>
          </g>
          <g stroke="${bladeColor}" stroke-width="1.5" fill="none">
            <path d="M44 54 V88 M28 71 H60 M33 60 L55 82 M55 60 L33 82"/>
            <path d="M90 54 V88 M74 71 H106 M79 60 L101 82 M101 60 L79 82"/>
            <path d="M136 54 V88 M120 71 H152 M125 60 L147 82 M147 60 L125 82"/>
          </g>
          <circle cx="44" cy="71" r="5" fill="${rimColor}"/><circle cx="90" cy="71" r="5" fill="${rimColor}"/><circle cx="136" cy="71" r="5" fill="${rimColor}"/>
        </svg>`;
      }
      case "gpu-founders":
      case "gpu-compact":
      case "gpu-hybrid": {
        const accent = variant === "gpu-hybrid" ? "#6a9cff" : "#38d9d0";
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <rect x="20" y="34" width="140" height="68" rx="12" fill="#172436" stroke="${accent}" stroke-width="1.8"/>
          <path d="M42 36 L68 68 L42 100 M138 36 L112 68 L138 100" fill="none" stroke="#859bb5" stroke-width="2"/>
          <circle cx="58" cy="68" r="21" fill="#0a1320" stroke="${accent}" stroke-width="1.8"/>
          <circle cx="122" cy="68" r="21" fill="#0a1320" stroke="${accent}" stroke-width="1.8"/>
          <circle cx="58" cy="68" r="7" fill="${accent}"/><circle cx="122" cy="68" r="7" fill="${accent}"/>
          <rect x="82" y="45" width="16" height="46" rx="3" fill="#253952" stroke="#6483a6" stroke-width="1.2"/>
          <rect x="28" y="102" width="56" height="7" rx="2" fill="#e2b444"/>
        </svg>`;
      }
      case "mobo-atx":
      case "mobo-itx":
      case "mobo-creator":
      case "mobo-oc":
      case "mobo-matx": {
        const accent = variant === "mobo-creator" ? "#f5b942" : (variant === "mobo-oc" ? "#ff5b37" : "#38d9d0");
        const w = variant === "mobo-itx" ? 104 : 114;
        const x = (180 - w) / 2;
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <rect x="${x}" y="10" width="${w}" height="120" rx="8" fill="#111d2f" stroke="${accent}" stroke-width="1.7"/>
          <rect x="${x + 8}" y="18" width="16" height="46" rx="3" fill="#273b56" stroke="#7d98b8" stroke-width="1.1"/>
          <rect x="${x + 28}" y="16" width="44" height="13" rx="3" fill="#273b56" stroke="#7d98b8" stroke-width="1.1"/>
          <rect x="${x + 34}" y="35" width="32" height="32" rx="4" fill="#1c2f47" stroke="${accent}" stroke-width="1.5"/>
          <rect x="${x + 41}" y="42" width="18" height="18" rx="2" fill="#0d1828"/>
          <g fill="${accent}">
            <rect x="${x + 76}" y="28" width="5" height="44" rx="1.5"/>
            <rect x="${x + 84}" y="28" width="5" height="44" rx="1.5"/>
            <rect x="${x + 92}" y="28" width="5" height="44" rx="1.5"/>
            <rect x="${x + 100}" y="28" width="5" height="44" rx="1.5"/>
          </g>
          <rect x="${x + 16}" y="82" width="60" height="7" rx="2" fill="#9fb6cf" stroke="${accent}" stroke-width="1"/>
          <rect x="${x + 16}" y="96" width="52" height="10" rx="3" fill="#22354e" stroke="${accent}" stroke-width="1.1"/>
          <rect x="${x + 76}" y="92" width="28" height="28" rx="5" fill="#1e3148" stroke="${accent}" stroke-width="1.3"/>
        </svg>`;
      }
      case "ram-rgb":
      case "ram-lowprofile":
      case "ram-silver":
      case "ram-white":
      case "ram-ecc": {
        const body = variant === "ram-white" ? "#e3edf7" : (variant === "ram-silver" ? "#9cb0c4" : (variant === "ram-ecc" ? "#153d2e" : "#18273c"));
        const glow = variant === "ram-rgb" ? "#d85cff" : (variant === "ram-lowprofile" ? "#5a718c" : "#38d9d0");
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <g transform="translate(22, 18) rotate(-8 68 52)">
            <rect x="8" y="14" width="122" height="32" rx="5" fill="${body}" stroke="${glow}" stroke-width="1.5"/>
            <rect x="8" y="14" width="122" height="7" rx="3" fill="${glow}"/>
            <rect x="16" y="46" width="106" height="6" rx="1" fill="#e5b84b"/>
            <rect x="8" y="62" width="122" height="32" rx="5" fill="${body}" stroke="#38d9d0" stroke-width="1.5"/>
            <rect x="8" y="62" width="122" height="7" rx="3" fill="#38d9d0"/>
            <rect x="16" y="94" width="106" height="6" rx="1" fill="#e5b84b"/>
          </g>
        </svg>`;
      }
      case "ssd-heatsink":
      case "ssd-nvme":
      case "ssd-sata":
      case "ssd-portable":
      case "ssd-aic": {
        if (variant === "ssd-sata" || variant === "ssd-portable") {
          const accent = variant === "ssd-portable" ? "#4fa8ff" : "#38d9d0";
          return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
            <rect x="34" y="22" width="112" height="96" rx="12" fill="#152438" stroke="${accent}" stroke-width="1.8"/>
            <rect x="46" y="34" width="88" height="72" rx="7" fill="#0d1828" stroke="#3d5673" stroke-width="1.2"/>
            <path d="M58 58 H122 M58 72 H108" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
            <circle cx="120" cy="92" r="4" fill="${accent}"/>
          </svg>`;
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <g transform="rotate(-14 90 70)">
            <rect x="20" y="48" width="140" height="44" rx="5" fill="#122235" stroke="#38d9d0" stroke-width="1.7"/>
            <rect x="14" y="55" width="10" height="30" rx="2" fill="#e5b84b"/>
            <rect x="34" y="56" width="24" height="28" rx="3" fill="#23374f" stroke="#4fa8ff" stroke-width="1.2"/>
            <rect x="66" y="56" width="38" height="28" rx="3" fill="#1b2d42" stroke="#38d9d0" stroke-width="1.2"/>
            <rect x="112" y="56" width="38" height="28" rx="3" fill="#1b2d42" stroke="#38d9d0" stroke-width="1.2"/>
          </g>
        </svg>`;
      }
      case "gear-keyboard":
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <rect x="14" y="38" width="152" height="66" rx="10" fill="#142338" stroke="#38d9d0" stroke-width="1.8"/>
          <g fill="#253b57" stroke="#6a9cff" stroke-width="0.9">
            <rect x="24" y="48" width="14" height="10" rx="2"/><rect x="42" y="48" width="14" height="10" rx="2"/><rect x="60" y="48" width="14" height="10" rx="2"/><rect x="78" y="48" width="14" height="10" rx="2"/><rect x="96" y="48" width="14" height="10" rx="2"/><rect x="114" y="48" width="14" height="10" rx="2"/>
            <rect x="24" y="64" width="18" height="10" rx="2"/><rect x="46" y="64" width="14" height="10" rx="2"/><rect x="64" y="64" width="14" height="10" rx="2"/><rect x="82" y="64" width="14" height="10" rx="2"/><rect x="100" y="64" width="14" height="10" rx="2"/><rect x="118" y="64" width="16" height="10" rx="2"/>
            <rect x="24" y="80" width="22" height="10" rx="2"/><rect x="50" y="80" width="56" height="10" rx="2" fill="#38d9d0"/><rect x="110" y="80" width="24" height="10" rx="2"/>
          </g>
          <circle cx="148" cy="54" r="8" fill="#ff7a45" stroke="#ffffff" stroke-width="1.2"/>
        </svg>`;
      case "gear-mouse":
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <rect x="58" y="16" width="64" height="108" rx="32" fill="#152438" stroke="#38d9d0" stroke-width="2"/>
          <path d="M58 56 H122 M90 16 V56" stroke="#4f6c8e" stroke-width="1.6"/>
          <rect x="85" y="29" width="10" height="18" rx="5" fill="#ff7a45"/>
          <path d="M74 88 Q90 98 106 88" fill="none" stroke="#38d9d0" stroke-width="2.5" stroke-linecap="round"/>
        </svg>`;
      case "gear-headset":
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <path d="M40 76 C40 36 140 36 140 76" fill="none" stroke="#6a9cff" stroke-width="7" stroke-linecap="round"/>
          <rect x="28" y="66" width="24" height="44" rx="10" fill="#182a42" stroke="#38d9d0" stroke-width="2"/>
          <rect x="128" y="66" width="24" height="44" rx="10" fill="#182a42" stroke="#38d9d0" stroke-width="2"/>
          <path d="M42 104 Q60 120 82 116" fill="none" stroke="#ff7a45" stroke-width="3" stroke-linecap="round"/>
        </svg>`;
      case "gear-monitor":
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <rect x="20" y="22" width="140" height="78" rx="8" fill="#0d1828" stroke="#38d9d0" stroke-width="2"/>
          <path d="M28 74 Q90 48 152 74" fill="none" stroke="#6a9cff" stroke-width="3"/>
          <rect x="82" y="100" width="16" height="18" fill="#2c4463"/>
          <rect x="58" y="116" width="64" height="7" rx="3.5" fill="#38d9d0"/>
        </svg>`;
      case "gear-controller":
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <path d="M44 46 H136 C152 46 160 88 144 104 C134 114 122 96 112 90 H68 C58 96 46 114 36 104 C20 88 28 46 44 46 Z" fill="#16273d" stroke="#6a9cff" stroke-width="2"/>
          <circle cx="60" cy="68" r="10" fill="#0c1726" stroke="#38d9d0" stroke-width="1.8"/>
          <circle cx="116" cy="78" r="9" fill="#0c1726" stroke="#38d9d0" stroke-width="1.8"/>
          <circle cx="122" cy="58" r="3.5" fill="#ff7a45"/><circle cx="132" cy="66" r="3.5" fill="#38d9d0"/>
        </svg>`;
      default:
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140">
          <rect x="46" y="16" width="88" height="108" rx="12" fill="#15263d" stroke="#38d9d0" stroke-width="2"/>
          <circle cx="90" cy="52" r="19" fill="#0b1524" stroke="#38d9d0" stroke-width="2"/>
          <circle cx="90" cy="94" r="14" fill="#0b1524" stroke="#6a9cff" stroke-width="2"/>
          <rect x="54" y="24" width="8" height="92" rx="4" fill="#38d9d0"/>
        </svg>`;
    }
  }

  function createHardwareSvgNode(variant) {
    svgUidCounter += 1;
    const markup = svgMarkupForVariant(variant, svgUidCounter);
    const parsed = new DOMParser().parseFromString(markup, "image/svg+xml");
    return document.importNode(parsed.documentElement, true);
  }

  document.querySelectorAll(".art-visual-slot[data-visual]").forEach((slot) => {
    const visualKey = slot.dataset.visual;
    const variant = CATEGORY_DEFAULT_VARIANT[visualKey] || "build-tower";
    slot.replaceChildren(createHardwareSvgNode(variant));
  });

  function applyProductData(products) {
    productCards.forEach((card) => {
      const category = card.dataset.category || card.dataset.portalCategory;
      const product = products.find((item) => item.category === category);
      if (!product) {
        console.warn(`Richi could not find catalog data for category "${category || "unknown"}".`);
        return;
      }

      card.dataset.productId = product.productId;
      card.dataset.price = String(product.price);
      card.dataset.currency = product.currency;
      card.dataset.popularity = String(product.popularity);

      const name = card.querySelector("h3");
      const detail = card.querySelector(".product-detail");
      const price = card.querySelector(".price-pending");
      const addButton = card.querySelector(".btn-card");
      if (name) name.textContent = product.name;
      if (detail) detail.textContent = product.description;
      if (price) {
        price.className = "product-price";
        price.textContent = formatCurrency(product.price, product.currency);
      }
      if (addButton) {
        addButton.disabled = false;
        addButton.setAttribute("aria-label", `Add ${product.name} to cart`);
      }
    });
  }

  async function loadProductData() {
    try {
      const response = await fetch("products.json", { cache: "no-cache" });
      if (!response.ok) throw new Error(`Catalog request failed with status ${response.status}.`);
      const products = await response.json();
      if (!Array.isArray(products)) throw new Error("Catalog data must be an array.");
      applyProductData(products);
      revalidateCart(products);
      renderCart();
      updateCatalogControls();
      filterProducts();
    } catch (error) {
      console.error("Richi could not load the product catalog.", error);
      if (resultsStatus) {
        resultsStatus.textContent = "Product data could not be loaded. Please refresh.";
      }
    }
  }

  function hasVerifiedPrice(card) {
    const price = Number(card.dataset.price);
    return card.dataset.price !== undefined && Number.isFinite(price) && price > 0;
  }

  function hasVerifiedPopularity(card) {
    const popularity = Number(card.dataset.popularity);
    return card.dataset.popularity !== undefined && Number.isFinite(popularity);
  }

  function updateCatalogControls() {
    productCards.forEach((card) => {
      const addButton = card.querySelector(".btn-card");
      const hasCartDetails = Boolean(card.dataset.productId && card.dataset.currency && hasVerifiedPrice(card));
      if (addButton) addButton.disabled = !hasCartDetails;
    });

    if (!sortSelect) return;
    const hasPrices = productCards.some(hasVerifiedPrice);
    const hasPopularity = productCards.some(hasVerifiedPopularity);
    const priceLowOption = sortSelect.querySelector('option[value="price-low"]');
    const priceHighOption = sortSelect.querySelector('option[value="price-high"]');
    const popularityOption = sortSelect.querySelector('option[value="popularity"]');
    if (priceLowOption) priceLowOption.disabled = !hasPrices;
    if (priceHighOption) priceHighOption.disabled = !hasPrices;
    if (popularityOption) popularityOption.disabled = !hasPopularity;
  }

  updateCatalogControls();

  function readTheme() {
    try {
      const savedTheme = window.localStorage.getItem("richi-theme");
      if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
      return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    } catch (error) {
      console.warn("Richi could not read the saved theme preference.", error);
      return "dark";
    }
  }

  function applyTheme(theme) {
    const isLight = theme === "light";
    body.classList.toggle("light", isLight);

    if (themeToggle) {
      const nextTheme = isLight ? "dark" : "light";
      themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
      themeToggle.title = `Switch to ${nextTheme} theme`;
    }
  }

  applyTheme(readTheme());

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = body.classList.contains("light") ? "dark" : "light";
      applyTheme(nextTheme);

      try {
        window.localStorage.setItem("richi-theme", nextTheme);
      } catch (error) {
        console.warn("Richi could not save the theme preference.", error);
      }
    });
  }

  if (announcementClose && announcement) {
    announcementClose.addEventListener("click", () => {
      announcement.hidden = true;
    });
  }

  function setMobileMenuOpen(isOpen) {
    if (!mobileMenuButton || !mobileNav) return;

    mobileNav.hidden = !isOpen;
    mobileMenuButton.setAttribute("aria-expanded", String(isOpen));
    mobileMenuButton.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");

    if (isOpen) {
      const firstLink = mobileNav.querySelector("a");
      if (firstLink) firstLink.focus();
    } else {
      mobileMenuButton.focus();
    }
  }

  if (mobileMenuButton && mobileNav) {
    mobileMenuButton.addEventListener("click", () => {
      const isOpen = mobileMenuButton.getAttribute("aria-expanded") !== "true";
      setMobileMenuOpen(isOpen);
    });

    mobileNav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMobileMenuOpen(false);
    });
  }

  function categoryForCard(card) {
    return card.dataset.category || card.dataset.portalCategory || "all";
  }

  function filterProducts() {
    const query = searchInput ? searchInput.value.trim().toLocaleLowerCase() : "";
    let visibleCount = 0;

    if (activeDimension && dimensionRealm && dimensionGallery) {
      const dimCards = Array.from(dimensionGallery.querySelectorAll(".dimension-card"));
      dimCards.forEach((card) => {
        const searchableText = [
          card.querySelector("h4")?.textContent,
          card.querySelector(".dimension-card-meta")?.textContent,
          card.querySelector(".dimension-brand-pill")?.textContent
        ].filter(Boolean).join(" ").toLocaleLowerCase();
        const matchesSearch = !query || searchableText.includes(query);
        card.hidden = !matchesSearch;
        if (matchesSearch) visibleCount += 1;
      });

      if (noResults) noResults.hidden = visibleCount > 0;
      if (resultsStatus) {
        const config = DIMENSION_CONFIG[activeDimension];
        const label = visibleCount === 1 ? "component visual" : "component visuals";
        resultsStatus.textContent = `${config ? config.title : "Component dimension"} — ${visibleCount} ${label} shown`;
      }
      return;
    }

    productCards.forEach((card) => {
      const matchesCategory = selectedCategory === "all" || categoryForCard(card) === selectedCategory;
      const searchableText = [
        card.querySelector("h3")?.textContent,
        card.querySelector(".product-detail")?.textContent,
        card.querySelector(".product-category")?.textContent
      ].filter(Boolean).join(" ").toLocaleLowerCase();
      const matchesSearch = !query || searchableText.includes(query);
      const isVisible = matchesCategory && matchesSearch;

      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (noResults) noResults.hidden = visibleCount > 0;
    if (resultsStatus) {
      const itemLabel = visibleCount === 1 ? "catalog item" : "catalog items";
      resultsStatus.textContent = `${visibleCount} ${itemLabel} shown`;
    }
  }

  function clearPortalTimers() {
    portalTimers.forEach((timerId) => window.clearTimeout(timerId));
    portalTimers = [];
  }

  function closePortalOverlay() {
    if (!dimensionPortal) return;
    clearPortalTimers();
    dimensionPortal.classList.remove("is-active");
    dimensionPortal.hidden = true;
    dimensionPortal.setAttribute("aria-hidden", "true");
    if (portalSuctionStage) portalSuctionStage.replaceChildren();
  }

  function renderDimensionRealm(category) {
    const config = DIMENSION_CONFIG[category];
    if (!config || !dimensionRealm || !dimensionGallery) return;

    activeDimension = category;
    dimensionRealm.dataset.dimension = category;
    if (dimensionTitle) dimensionTitle.textContent = config.title;
    if (dimensionSubtitle) dimensionSubtitle.textContent = config.subtitle;

    if (dimensionBackdropField) {
      dimensionBackdropField.replaceChildren();
      const floatPositions = [
        { x: "8%", y: "18%", size: "96px", rot: "-18deg", alpha: "0.14", dur: "12s", delay: "0s" },
        { x: "22%", y: "74%", size: "112px", rot: "22deg", alpha: "0.12", dur: "15s", delay: "-3s" },
        { x: "38%", y: "14%", size: "78px", rot: "12deg", alpha: "0.11", dur: "11s", delay: "-5s" },
        { x: "55%", y: "82%", size: "124px", rot: "-24deg", alpha: "0.13", dur: "16s", delay: "-2s" },
        { x: "72%", y: "20%", size: "102px", rot: "28deg", alpha: "0.14", dur: "13s", delay: "-6s" },
        { x: "90%", y: "42%", size: "118px", rot: "-14deg", alpha: "0.12", dur: "14s", delay: "-4s" },
        { x: "84%", y: "80%", size: "88px", rot: "16deg", alpha: "0.12", dur: "12s", delay: "-1s" },
        { x: "12%", y: "48%", size: "80px", rot: "30deg", alpha: "0.10", dur: "15s", delay: "-7s" }
      ];

      floatPositions.forEach((pos, idx) => {
        const floater = document.createElement("div");
        floater.className = "realm-float-item";
        floater.style.setProperty("--x", pos.x);
        floater.style.setProperty("--y", pos.y);
        floater.style.setProperty("--size", pos.size);
        floater.style.setProperty("--rot", pos.rot);
        floater.style.setProperty("--alpha", pos.alpha);
        floater.style.setProperty("--dur", pos.dur);
        floater.style.setProperty("--delay", pos.delay);
        const item = config.items[idx % config.items.length];
        floater.appendChild(createHardwareSvgNode(item.variant));
        dimensionBackdropField.appendChild(floater);
      });
    }

    dimensionGallery.replaceChildren();
    config.items.forEach((item, index) => {
      const card = document.createElement("article");
      card.className = "dimension-card";
      card.dataset.brand = item.brand;
      card.style.setProperty("--card-index", String(index));

      const visual = document.createElement("div");
      visual.className = "dimension-card-visual";
      const brandPill = document.createElement("span");
      brandPill.className = "dimension-brand-pill";
      brandPill.textContent = item.brandLabel;
      visual.append(brandPill, createHardwareSvgNode(item.variant));

      const cardBody = document.createElement("div");
      cardBody.className = "dimension-card-body";
      const heading = document.createElement("h4");
      heading.textContent = item.name;
      const meta = document.createElement("p");
      meta.className = "dimension-card-meta";
      meta.textContent = item.meta;

      const inspectBtn = document.createElement("button");
      inspectBtn.type = "button";
      inspectBtn.className = "dimension-inspect-btn";
      inspectBtn.textContent = "Inspect component";
      inspectBtn.addEventListener("click", () => {
        openQuickViewWithVisual(item.name, config.title, item.variant, item.meta);
      });

      cardBody.append(heading, meta, inspectBtn);
      card.append(visual, cardBody);
      dimensionGallery.appendChild(card);
    });

    if (productsGrid) productsGrid.hidden = true;
    dimensionRealm.hidden = false;
    if (sortSelect) sortSelect.disabled = true;
    dimensionRealm.classList.remove("is-arriving");
    void dimensionRealm.offsetWidth;
    dimensionRealm.classList.add("is-arriving");
    filterProducts();
  }

  function exitDimensionRealm() {
    closePortalOverlay();
    activeDimension = null;
    if (dimensionRealm) dimensionRealm.hidden = true;
    if (productsGrid) productsGrid.hidden = false;
    if (sortSelect) sortSelect.disabled = false;
    filterProducts();
  }

  function setActiveFilterButton(category) {
    selectedCategory = category;
    filterButtons.forEach((filterButton) => {
      const isSelected = (filterButton.dataset.category || "all") === category;
      filterButton.classList.toggle("is-active", isSelected);
      filterButton.setAttribute("aria-pressed", String(isSelected));
    });
  }

  function enterDimension(category, options = {}) {
    const config = DIMENSION_CONFIG[category];
    if (!config) {
      // Builds is a catalog category without a component dimension. It still
      // needs to behave like a normal filter instead of cancelling the click.
      setActiveFilterButton(category);
      exitDimensionRealm();
      return;
    }

    setActiveFilterButton(category);

    const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (options.skipWarp || prefersReducedMotion || !dimensionPortal || !portalSuctionStage) {
      renderDimensionRealm(category);
      return;
    }

    closePortalOverlay();
    dimensionPortal.dataset.dimension = category;
    if (portalStatusText) portalStatusText.textContent = config.portalMessage;

    const suctionCoordinates = [
      { x: "-24vw", y: "-12vh", rot: "-22deg", delay: "40ms", dur: "1.18s" },
      { x: "24vw", y: "10vh", rot: "20deg", delay: "120ms", dur: "1.18s" },
      { x: "20vw", y: "-22vh", rot: "28deg", delay: "220ms", dur: "1.12s" },
      { x: "-20vw", y: "22vh", rot: "-26deg", delay: "300ms", dur: "1.12s" }
    ];

    portalSuctionStage.replaceChildren();
    suctionCoordinates.forEach((coord, idx) => {
      const item = config.items[idx % config.items.length];
      const glow = config.suctionGlows[idx % config.suctionGlows.length];
      const wrapper = document.createElement("div");
      wrapper.className = "sucked-component";
      wrapper.style.setProperty("--start-x", coord.x);
      wrapper.style.setProperty("--start-y", coord.y);
      wrapper.style.setProperty("--start-rot", coord.rot);
      wrapper.style.setProperty("--suck-delay", coord.delay);
      wrapper.style.setProperty("--suck-dur", coord.dur);
      wrapper.style.setProperty("--item-glow", glow);

      const label = document.createElement("span");
      label.className = "sucked-label";
      label.textContent = item.name;
      wrapper.append(createHardwareSvgNode(item.variant), label);
      portalSuctionStage.appendChild(wrapper);
    });

    dimensionPortal.hidden = false;
    dimensionPortal.setAttribute("aria-hidden", "false");
    void dimensionPortal.offsetWidth;
    dimensionPortal.classList.add("is-active");

    const swapTimer = window.setTimeout(() => {
      renderDimensionRealm(category);
    }, 1220);

    const endTimer = window.setTimeout(() => {
      closePortalOverlay();
      document.getElementById("components")?.scrollIntoView({ behavior: "smooth" });
    }, 1460);

    portalTimers.push(swapTimer, endTimer);
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.category || "all";
      if (category === "all") {
        setActiveFilterButton("all");
        exitDimensionRealm();
      } else {
        enterDimension(category);
      }
    });
  });

  document.querySelectorAll(".product-card[data-portal-category]").forEach((card) => {
    const category = card.dataset.portalCategory;
    if (!category) return;

    card.addEventListener("click", (event) => {
      if (event.target.closest("button")) return;
      enterDimension(category);
    });

    const artArea = card.querySelector(".product-art");
    if (artArea) {
      artArea.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          enterDimension(category);
        }
      });
    }
  });

  if (dimensionReplayBtn) {
    dimensionReplayBtn.addEventListener("click", () => {
      if (activeDimension) enterDimension(activeDimension);
    });
  }

  if (dimensionExitBtn) {
    dimensionExitBtn.addEventListener("click", () => {
      setActiveFilterButton("all");
      exitDimensionRealm();
    });
  }

  if (searchInput) searchInput.addEventListener("input", filterProducts);
  if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      filterProducts();
      document.getElementById("components")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      const sortValue = sortSelect.value;
      const grid = document.getElementById("products-grid");
      if (!grid) return;

      let sortedCards = productCards.slice();
      if (sortValue === "price-low" || sortValue === "price-high") {
        const direction = sortValue === "price-low" ? 1 : -1;
        sortedCards = sortedCards.filter(hasVerifiedPrice).sort((first, second) => {
          return (Number(first.dataset.price) - Number(second.dataset.price)) * direction;
        });
        sortedCards.push(...productCards.filter((card) => !hasVerifiedPrice(card)));
      } else if (sortValue === "popularity") {
        sortedCards = sortedCards.filter(hasVerifiedPopularity).sort((first, second) => {
          return Number(second.dataset.popularity) - Number(first.dataset.popularity);
        });
        sortedCards.push(...productCards.filter((card) => !hasVerifiedPopularity(card)));
      }

      sortedCards.forEach((card) => grid.appendChild(card));
    });
  }

  document.querySelectorAll("[data-category-link]").forEach((link) => {
    link.addEventListener("click", () => {
      const categoryButton = filterButtons.find((button) => button.dataset.category === link.dataset.categoryLink);
      if (!categoryButton) return;
      categoryButton.click();
    });
  });

  document.querySelectorAll('a[href="#new-arrivals"]').forEach((link) => {
    link.addEventListener("click", () => {
      const allCategoriesButton = filterButtons.find((button) => button.dataset.category === "all");
      if (allCategoriesButton && selectedCategory !== "all") allCategoriesButton.click();
    });
  });

  function getFocusableElements(container) {
    return Array.from(container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter((element) => !element.hidden);
  }

  function openCart() {
    if (!cartPanel || !cartBackdrop) return;
    previousFocus = document.activeElement;
    cartPanel.hidden = false;
    cartPanel.setAttribute("aria-hidden", "false");
    cartBackdrop.hidden = false;
    body.classList.add("drawer-open");
    cartPanel.focus();
  }

  function closeCart() {
    if (!cartPanel || !cartBackdrop || cartPanel.hidden) return;
    cartPanel.hidden = true;
    cartPanel.setAttribute("aria-hidden", "true");
    cartBackdrop.hidden = true;
    body.classList.remove("drawer-open");

    if (previousFocus && typeof previousFocus.focus === "function") {
      previousFocus.focus();
    } else if (cartButton) {
      cartButton.focus();
    }
  }

  if (cartButton) cartButton.addEventListener("click", openCart);
  if (cartClose) cartClose.addEventListener("click", closeCart);
  if (cartBackdrop) cartBackdrop.addEventListener("click", closeCart);

  function formatCurrency(amount, currency) {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
  }

  function persistCart() {
    try {
      const savedItems = Array.from(cart.entries()).map(([id, item]) => ({
        id,
        quantity: item.quantity
      }));
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(savedItems));
    } catch (error) {
      console.warn("Richi could not save the cart.", error);
    }
  }

  function restoreCartQuantities() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || "[]");
      if (!Array.isArray(saved)) return;
      pendingCartQuantities = new Map(saved
        .filter((item) => item && typeof item.id === "string" && Number.isInteger(item.quantity) && item.quantity > 0)
        .map((item) => [item.id, item.quantity]));
    } catch (error) {
      console.warn("Richi could not restore the cart.", error);
    }
  }

  function revalidateCart(products) {
    if (!pendingCartQuantities) pendingCartQuantities = new Map();
    cart.clear();
    pendingCartQuantities.forEach((quantity, id) => {
      const product = products.find((item) => item.productId === id);
      if (!product) return;
      cart.set(id, {
        name: product.name,
        price: product.price,
        currency: product.currency,
        quantity
      });
    });
    pendingCartQuantities = null;
    persistCart();
  }

  function renderCart() {
    if (!cartItemsList || !cartCount || !cartEmpty || !cartTotal || !cartSubtotal) return;

    cartItemsList.replaceChildren();
    let itemCount = 0;
    let subtotal = 0;
    let currency = null;

    cart.forEach((item, id) => {
      itemCount += item.quantity;
      subtotal += item.price * item.quantity;
      currency = item.currency;

      const row = document.createElement("li");
      row.className = "cart-item";
      const info = document.createElement("div");
      const title = document.createElement("h3");
      const details = document.createElement("p");
      title.textContent = item.name;
      details.textContent = formatCurrency(item.price, item.currency);
      info.append(title, details);

      const quantityControls = document.createElement("div");
      quantityControls.className = "quantity-controls";
      quantityControls.setAttribute("aria-label", `Quantity for ${item.name}`);

      const decrease = document.createElement("button");
      decrease.type = "button";
      decrease.dataset.cartAction = "decrease";
      decrease.dataset.productId = id;
      decrease.setAttribute("aria-label", `Decrease quantity of ${item.name}`);
      decrease.textContent = "−";

      const quantity = document.createElement("span");
      quantity.textContent = String(item.quantity);
      quantity.setAttribute("aria-live", "polite");

      const increase = document.createElement("button");
      increase.type = "button";
      increase.dataset.cartAction = "increase";
      increase.dataset.productId = id;
      increase.setAttribute("aria-label", `Increase quantity of ${item.name}`);
      increase.textContent = "+";
      quantityControls.append(decrease, quantity, increase);

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-item";
      remove.dataset.cartAction = "remove";
      remove.dataset.productId = id;
      remove.setAttribute("aria-label", `Remove ${item.name} from cart`);
      remove.textContent = "Remove";
      row.append(info, quantityControls, remove);
      cartItemsList.appendChild(row);
    });

    cartCount.textContent = String(itemCount);
    if (cartButton) {
      const itemLabel = itemCount === 1 ? "item" : "items";
      cartButton.setAttribute("aria-label", `Open shopping cart, ${itemCount} ${itemLabel}`);
    }
    cartEmpty.hidden = itemCount > 0;
    cartTotal.hidden = itemCount === 0;
    if (itemCount > 0 && currency) cartSubtotal.textContent = formatCurrency(subtotal, currency);
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-cart-action]");
    if (!button) return;

    const item = cart.get(button.dataset.productId);
    if (!item) return;

    if (button.dataset.cartAction === "increase") {
      item.quantity += 1;
    } else if (button.dataset.cartAction === "decrease") {
      item.quantity -= 1;
      if (item.quantity <= 0) cart.delete(button.dataset.productId);
    } else if (button.dataset.cartAction === "remove") {
      cart.delete(button.dataset.productId);
    }
    persistCart();
    renderCart();
  });

  document.addEventListener("click", (event) => {
    const button = event.target.closest(".btn-card:not([disabled])");
    if (!button) return;

    const card = button.closest(".product-card");
    if (!card) return;
    const id = card.dataset.productId;
    const price = Number(card.dataset.price);
    const currency = card.dataset.currency;
    const name = card.querySelector("h3")?.textContent.trim();

    if (!id || !name || !Number.isFinite(price) || price <= 0 || !currency) {
      console.error("A catalog item needs a verified product ID, price, and currency before it can be added to the cart.");
      return;
    }

    try {
      formatCurrency(price, currency);
    } catch (error) {
      console.error("A catalog item has an invalid currency code and cannot be added to the cart.", error);
      return;
    }

    const hasDifferentCurrency = Array.from(cart.values()).some((item) => item.currency !== currency);
    if (hasDifferentCurrency) {
      if (cartNote) cartNote.textContent = "Items with different currencies cannot be combined in one cart.";
      return;
    }
    if (cartNote) cartNote.textContent = "Checkout is not available yet.";

    const existing = cart.get(id);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.set(id, { name, price, currency, quantity: 1 });
    }
    persistCart();
    renderCart();
    openCart();
  });

  function handleEscape(event) {
    if (event.key !== "Escape") return;
    if (dimensionPortal && !dimensionPortal.hidden) {
      const targetCategory = dimensionPortal.dataset.dimension;
      closePortalOverlay();
      if (targetCategory && DIMENSION_CONFIG[targetCategory]) {
        renderDimensionRealm(targetCategory);
      }
    } else if (cartPanel && !cartPanel.hidden) {
      closeCart();
    } else if (mobileNav && !mobileNav.hidden) {
      setMobileMenuOpen(false);
    }
  }

  document.addEventListener("keydown", (event) => {
    handleEscape(event);

    if (!cartPanel || cartPanel.hidden || event.key !== "Tab") return;
    const focusable = getFocusableElements(cartPanel);
    if (focusable.length === 0) {
      event.preventDefault();
      cartPanel.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === cartPanel)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  if (newsletterForm && newsletterEmail && newsletterStatus) {
    newsletterForm.addEventListener("submit", (event) => {
      event.preventDefault();
      newsletterStatus.classList.remove("is-error");
      newsletterEmail.removeAttribute("aria-invalid");

      if (!newsletterEmail.value.trim() || !newsletterEmail.validity.valid) {
        newsletterStatus.textContent = "Enter a valid email address.";
        newsletterStatus.classList.add("is-error");
        newsletterEmail.setAttribute("aria-invalid", "true");
        newsletterEmail.focus();
        return;
      }

      newsletterStatus.textContent = "Thanks! Newsletter sign-up is a demo and is not connected yet.";
      newsletterForm.reset();
    });
  }

  function openQuickViewWithVisual(title, category, variant, detailText, priceText) {
    if (!quickViewDialog || !quickViewContent) return;
    quickViewContent.replaceChildren();

    if (variant) {
      const visualBox = document.createElement("div");
      visualBox.className = "quick-view-visual";
      visualBox.appendChild(createHardwareSvgNode(variant));
      quickViewContent.appendChild(visualBox);
    }

    const categoryLabel = document.createElement("p");
    categoryLabel.className = "eyebrow";
    categoryLabel.textContent = category;
    const heading = document.createElement("h2");
    heading.id = "quick-view-heading";
    heading.textContent = title;
    const message = document.createElement("p");
    if (priceText) {
      const price = document.createElement("p");
      price.className = "quick-view-price";
      price.textContent = priceText;
      message.textContent = detailText || "Verified product information is not available yet.";
      quickViewContent.append(categoryLabel, heading, message, price);
    } else {
      message.textContent = detailText
        ? `${detailText} Verified product pricing and availability are coming soon.`
        : "Verified product information is not available yet. Details coming soon.";
      quickViewContent.append(categoryLabel, heading, message);
    }

    if (typeof quickViewDialog.showModal === "function") {
      quickViewDialog.showModal();
    }
  }

  if (quickViewDialog && quickViewContent) {
    document.addEventListener("click", (event) => {
      const button = event.target.closest(".quick-view-btn");
      if (!button) return;

      const card = button.closest(".product-card");
      if (!card) return;
      const title = card.querySelector("h3")?.textContent.trim() || "Product details";
      const category = card.querySelector(".product-category")?.textContent.trim() || "Catalog";
      const detail = card.querySelector(".product-detail")?.textContent.trim();
      const price = card.querySelector(".product-price")?.textContent.trim();
      const visualKey = card.querySelector(".art-visual-slot")?.dataset.visual;
      const variant = visualKey ? CATEGORY_DEFAULT_VARIANT[visualKey] : null;
      openQuickViewWithVisual(title, category, variant, detail, price);
    });
  }

  const quickViewClose = document.getElementById("quick-view-close");
  if (quickViewClose && quickViewDialog) {
    quickViewClose.addEventListener("click", () => quickViewDialog.close());
  }

  const year = document.getElementById("current-year");
  if (year) year.textContent = String(new Date().getFullYear());

  restoreCartQuantities();
  renderCart();
  filterProducts();
  loadProductData();
})();
