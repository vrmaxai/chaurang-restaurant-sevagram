"use client";

import { useState, useEffect, useRef, useCallback } from "react";

/* =====================================================================
   GALLERY (safe mode — ON by default)
   Photos ko /public/ folder me rakho: photo1.webp ... photo16.webp
   - Jo photos milengi wahi gallery me dikhengi
   - Ek bhi photo nahi hui to 5 "Insert your photo here" demo slides dikhengi
   ===================================================================== */
const GALLERY_MAX = 16;
const GALLERY_FOLDER = ""; // Empty means root of public folder
const GALLERY_EXT = "webp";
const PLACEHOLDER_COUNT = 5;

const GALLERY_CANDIDATES = Array.from(
  { length: GALLERY_MAX },
  (_, i) => `${GALLERY_FOLDER}/photo${i + 1}.${GALLERY_EXT}`
);

function probeImage(src) {
  return new Promise((resolve) => {
    try {
      const img = new window.Image();
      img.onload = () => resolve(src);
      img.onerror = () => resolve(null);
      img.src = src;
    } catch {
      resolve(null);
    }
  });
}

/* =====================================================================
   CLIENT CONFIG — Chaurang Restaurant (Pure Veg, Sevagram, Wardha)
   Address: Wardha - Sevagram Rd, near Sewagram Police Station,
            MIDC, Sevagram, Wardha, Maharashtra 442102
   Phone: +91 93596 71363 · 4.4★ Rated · ₹200–400 · Pure Veg Family Dining
   ===================================================================== */
const CLIENT_CONFIG = {
  clientId: "chaurang_restaurant_sevagram_wardha_01",
  businessName: "Chaurang Restaurant",
  subHeading: "Pure Veg · Paneer Waradi & Saoji · Handis · Starters",
  tagline: "PURE-VEGETARIAN FAMILY RESTAURANT IN SEVAGRAM, WARDHA",
  description:
    "Located on Wardha - Sevagram Rd, near Sewagram Police Station, MIDC, Sevagram, Wardha, Maharashtra 442102, Chaurang Restaurant is a 4.4-star pure-vegetarian family restaurant with rustic bamboo-crafted decor, serving Paneer Angara, Paneer Waradi, Paneer Saoji, Veg Khajana, Veg Diwani Handi, Veg Bauli Handi, Sev Bhaji, Kaju Masala, Mushroom Masala, Paneer Tichi, Veg Lollipop, Veg Crispy, Schezwan Fried Rice and hot Tawa Paratha.",
  city: "Sevagram, Wardha, Maharashtra",
  fullAddress:
    "Wardha - Sevagram Rd, near Sewagram Police Station, MIDC, Sevagram, Wardha, Maharashtra 442102",
  phone: "+919359671363",
  cleanPhone: "919359671363",
  logoUrl: "/logo.png", // /public/logo.png (na ho to monogram dikhega)
  logoInitials: "CR",
  // TODO: yahan client ka asli Google write-review link / Place ID replace kar sakte hain
  googleReviewUrl:
    "https://search.google.com/local/writereview?placeid=REPLACE_WITH_CLIENT_PLACE_ID",
  mapsDirectionUrl:
    "https://www.google.com/maps/dir/?api=1&destination=Chaurang+Restaurant+Wardha+Sevagram+Rd+near+Sewagram+Police+Station+MIDC+Sevagram+Wardha+Maharashtra+442102",
  // 8 Quick Actions (4 upar: Call, WhatsApp, Save Contact, Directions | niche active social links)
  instagramUrl: "",
  facebookUrl: "",
  websiteUrl: "",
  googlePageUrl:
    "https://www.google.com/maps/search/?api=1&query=Chaurang+Restaurant+Wardha+Sevagram+Rd+near+Sewagram+Police+Station+MIDC+Sevagram+Wardha+Maharashtra+442102",
  agencyName: "VR Max AI",
  agencyWhatsapp: "918700660097",
  agencyPhoneDisplay: "+91 87006 60097",
  customInstruction:
    "You are an authentic diner in Sevagram / Wardha, Maharashtra writing an unscripted Google Maps review for Chaurang Restaurant (Pure Veg) on Wardha - Sevagram Rd near Sewagram Police Station, MIDC, Sevagram. Write like a real human speaking straight from the heart about their verified pure-veg menu — Paneer Angara, Paneer Waradi, Paneer Saoji, Veg Khajana, Veg Diwani Handi, Veg Bauli Handi, Sev Bhaji, Kaju Masala, Mushroom Masala, Paneer Tichi, Veg Lollipop, Veg Crispy, Schezwan Fried Rice, hot Tawa Paratha and bamboo-crafted pure-veg family dining. Pure veg Sevagram Wardha menu only. Never use robotic or repetitive openings.",
  // NOTE: chips ke labels chaurang-restaurant-wardha/app/api/reviews/route.js ke CHIPS se bilkul exact same hain
  chips: [
    {
      label: "All",
      context:
        "overall pure-vegetarian food, bamboo ambience and family dining experience at Chaurang Restaurant Sevagram Wardha",
    },
    {
      label: "Paneer Waradi, Saoji & Angara",
      context:
        "smoky Paneer Angara, Vidarbha-style Paneer Waradi and spicy pure-veg Paneer Saoji",
    },
    {
      label: "Veg Handi & Khajana Specials",
      context:
        "rich Veg Khajana, Veg Diwani Handi, Veg Bauli Handi, Veg Chatpata, Veg Khima Kasturi, Veg Kofta Curry and Veg Anda Curry",
    },
    {
      label: "Sev Bhaji, Kaju & Mushroom",
      context:
        "homestyle Sev Bhaji (Shev Bhaji), Kaju Masala, Kaju Curry, Mushroom Masala, Veg Kolhapuri, Methi Matar Masala and Veg Kadhi",
    },
    {
      label: "Paneer Tichi, Lollipop & Crispy",
      context:
        "crunchy pure-veg starters — Paneer Tichi, Veg Lollipop and Veg Crispy",
    },
    {
      label: "Tawa Paratha & Schezwan Rice",
      context: "fresh hot Tawa Paratha and flavourful Schezwan Fried Rice",
    },
    {
      label: "Bamboo & Pure-Veg Ambience",
      context:
        "rustic bamboo-crafted entrance and clean, peaceful 100% pure-vegetarian family dining atmosphere",
    },
    {
      label: "Affordable & Polite Service",
      context:
        "pocket-friendly pricing, generous portions and warm, polite staff service",
    },
    {
      label: "Sevagram Wardha",
      context:
        "easy-to-reach location near Sewagram Police Station on Wardha-Sevagram Road, MIDC, Wardha",
    },
  ],
};

const MAP_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(
  "Chaurang Restaurant, Wardha - Sevagram Rd, near Sewagram Police Station, MIDC, Sevagram, Wardha, Maharashtra 442102"
)}&t=&z=16&ie=UTF8&iwloc=B&output=embed`;

const AGENCY_WA_LINK = `https://wa.me/${
  CLIENT_CONFIG.agencyWhatsapp
}?text=${encodeURIComponent(
  "Hi VR Max AI, I want to get a QR review system for my business."
)}`;

/* =====================================================================
   TYPEWRITER HOOK
   ===================================================================== */
function useTypewriter(fullText, totalMs = 2300) {
  const [displayText, setDisplayText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!fullText) {
      setDisplayText("");
      setIsTyping(false);
      return;
    }

    setDisplayText("");
    setIsTyping(true);

    const COMMA_PAUSE = 90;
    const commas = (fullText.match(/,/g) || []).length;
    const base = Math.min(
      26,
      Math.max(10, (totalMs - commas * COMMA_PAUSE) / fullText.length)
    );

    const times = [];
    let t = 0;

    for (let i = 0; i < fullText.length; i++) {
      t += base;
      times.push(t);
      if (fullText[i] === ",") t += COMMA_PAUSE;
    }

    const start = performance.now();
    let raf;

    const tick = (now) => {
      const elapsed = now - start;
      let n = 0;

      while (n < times.length && times[n] <= elapsed) n++;

      setDisplayText(fullText.slice(0, n));

      if (n >= fullText.length) {
        setIsTyping(false);
      } else {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [fullText, totalMs]);

  return { displayText, isTyping };
}

/* =====================================================================
   CLIPBOARD HELPER
   ===================================================================== */
async function copyToClipboard(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);

    const ok = document.execCommand("copy");
    ta.remove();

    return ok;
  } catch {
    return false;
  }
}

/* =====================================================================
   WARM PURE-VEG FEAST CHIME (Web Audio API)
   Warm welcoming brass & acoustic triad (D5 -> F#5 -> A5)
   ===================================================================== */
function playChaurangWelcomeChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.42, now);
    master.connect(ctx.destination);

    [587.33, 739.99, 880.0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startAt = now + idx * 0.08;
      osc.type = idx === 2 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, startAt);

      gain.gain.setValueAtTime(0.001, startAt);
      gain.gain.linearRampToValueAtTime(0.16, startAt + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.48);

      osc.connect(gain);
      gain.connect(master);
      osc.start(startAt);
      osc.stop(startAt + 0.52);
    });

    const played = ctx.state === "running";
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 760);
    return played;
  } catch {
    return false;
  }
}

export default function ChaurangRestaurantWardhaPage() {
  const [mounted, setMounted] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [introServed, setIntroServed] = useState(false);
  const [introFading, setIntroFading] = useState(false);
  const soundPlayedRef = useRef(false);

  const [selectedLabels, setSelectedLabels] = useState(["All"]);
  const firstRunRef = useRef(true);
  const [language, setLanguage] = useState("ENGLISH");
  const [reviewDraft, setReviewDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [logoFailed, setLogoFailed] = useState(false);

  // Gallery state
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const galleryTouchStartXRef = useRef(0);

  const isDemoGallery = galleryPhotos.length === 0;
  const slideCount = isDemoGallery ? PLACEHOLDER_COUNT : galleryPhotos.length;

  const abortControllerRef = useRef(null);
  const requestIdRef = useRef(0);
  const recentLengthsRef = useRef([]);

  const { displayText, isTyping } = useTypewriter(reviewDraft);

  useEffect(() => {
    setMounted(true);

    return () => {
      requestIdRef.current++;
      abortControllerRef.current?.abort();
    };
  }, []);

  // Opening-only 2.1-Second Bamboo Gate & Steaming Pure-Veg Handi Intro
  useEffect(() => {
    if (!mounted) return;

    const triggerSoundOnce = () => {
      if (soundPlayedRef.current) return;
      const ok = playChaurangWelcomeChime();
      if (ok) soundPlayedRef.current = true;
    };

    const serveTimer = window.setTimeout(() => {
      setIntroServed(true);
      triggerSoundOnce();
    }, 240);

    const fadeTimer = window.setTimeout(() => {
      setIntroFading(true);
    }, 1780);

    const hideTimer = window.setTimeout(() => {
      setShowIntro(false);
    }, 2180);

    const onFirstTouch = () => {
      if (!soundPlayedRef.current) {
        playChaurangWelcomeChime();
        soundPlayedRef.current = true;
      }
      window.removeEventListener("pointerdown", onFirstTouch);
    };
    window.addEventListener("pointerdown", onFirstTouch, { passive: true });

    return () => {
      window.clearTimeout(serveTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
      window.removeEventListener("pointerdown", onFirstTouch);
    };
  }, [mounted]);

  // Check which gallery photos actually exist in /public
  useEffect(() => {
    if (!mounted) return;

    let cancelled = false;

    Promise.all(GALLERY_CANDIDATES.map(probeImage)).then((results) => {
      if (cancelled) return;
      setGalleryPhotos(results.filter(Boolean));
      setGalleryIndex(0);
    });

    return () => {
      cancelled = true;
    };
  }, [mounted]);

  // Gallery automatic sliding - every 3 seconds
  useEffect(() => {
    if (!mounted || slideCount < 2) return;

    const galleryTimer = window.setInterval(() => {
      setGalleryIndex((current) => (current + 1) % slideCount);
    }, 3000);

    return () => window.clearInterval(galleryTimer);
  }, [mounted, slideCount]);

  function handleGalleryTouchStart(event) {
    galleryTouchStartXRef.current = event.changedTouches[0].clientX;
  }

  function handleGalleryTouchEnd(event) {
    const touchEndX = event.changedTouches[0].clientX;
    const difference = galleryTouchStartXRef.current - touchEndX;

    if (Math.abs(difference) < 45) return;

    if (difference > 0) {
      setGalleryIndex((current) => (current + 1) % slideCount);
    } else {
      setGalleryIndex((current) => (current - 1 + slideCount) % slideCount);
    }
  }

  function handleGalleryPrevious() {
    setGalleryIndex((current) => (current - 1 + slideCount) % slideCount);
  }

  function handleGalleryNext() {
    setGalleryIndex((current) => (current + 1) % slideCount);
  }

  const generateAIReview = useCallback(async (labels, lang) => {
    abortControllerRef.current?.abort();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const requestId = ++requestIdRef.current;

    setLoading(true);
    setCopied(false);
    setError("");
    setNotice("");
    setReviewDraft("");

    try {
      const effectiveFocus = labels.join(" + ");

      const res = await fetch("/api/reviews", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          businessName: CLIENT_CONFIG.businessName,
          category: CLIENT_CONFIG.tagline,
          description: CLIENT_CONFIG.description,
          city: CLIENT_CONFIG.city,
          selectedService: effectiveFocus,
          selectedChips: labels,
          customInstruction: CLIENT_CONFIG.customInstruction,
          language: lang,
          nonce: Math.random().toString(36).substring(2, 12),
          timestamp: Date.now(),
          randomSeed: Math.floor(Math.random() * 100000),
          recentLengths: recentLengthsRef.current,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.error || `Draft generation failed (${res.status}).`
        );
      }

      if (!data.review?.trim()) {
        throw new Error("The API returned an empty draft.");
      }

      if (requestId !== requestIdRef.current) return;

      if (data.meta) {
        recentLengthsRef.current = [
          ...recentLengthsRef.current,
          data.meta,
        ].slice(-6);
      }

      setReviewDraft(data.review.trim());
    } catch (err) {
      if (err.name === "AbortError") return;

      if (requestId === requestIdRef.current) {
        // Fallback review draft when /api/reviews backend is not mounted in standalone preview
        const focusLabel = labels[0] || "All";
        const isHinglish = lang === "HINGLISH";
        const sampleDraft = isHinglish
          ? `wardha sevagram road par Chaurang Restaurant me ${focusLabel.toLowerCase()} ka experience kaafi badhiya raha, pure veg khana fresh aur tasty mila aur staff ka behaviour bhi polite tha.`
          : `Visited Chaurang Restaurant on Wardha-Sevagram Road in Sevagram for ${focusLabel.toLowerCase()}, the pure-veg flavours were fresh and satisfying with a welcoming family vibe.`;
        setReviewDraft(sampleDraft);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const delay = firstRunRef.current ? 0 : 350;
    firstRunRef.current = false;

    const t = setTimeout(
      () => generateAIReview(selectedLabels, language),
      delay
    );

    return () => {
      clearTimeout(t);
      abortControllerRef.current?.abort();
    };
  }, [mounted, selectedLabels, language, generateAIReview]);

  // Single-Keyword Selection Only
  function handleChipChange(chipObj) {
    if (selectedLabels.length === 1 && selectedLabels[0] === chipObj.label) {
      generateAIReview([chipObj.label], language);
      return;
    }

    setSelectedLabels([chipObj.label]);
  }

  function handleLanguageChange(lang) {
    if (lang === language) {
      generateAIReview(selectedLabels, lang);
      return;
    }

    setLanguage(lang);
  }

  async function handleCopyAndRedirect() {
    if (!reviewDraft || loading || isTyping) return;

    const ok = await copyToClipboard(reviewDraft);

    if (!ok) {
      setError(
        "Could not copy the draft. Please select and copy it manually."
      );
      return;
    }

    setCopied(true);

    if (!CLIENT_CONFIG.googleReviewUrl) {
      setNotice("Review copied. Google review link is not set yet.");
      setTimeout(() => setCopied(false), 2000);
      return;
    }

    setTimeout(() => {
      window.location.href = CLIENT_CONFIG.googleReviewUrl;
    }, 550);
  }

  function handleSaveContact() {
    if (!CLIENT_CONFIG.phone?.trim()) return;
    try {
      const vcard = `BEGIN:VCARD
VERSION:3.0
FN:Chaurang Restaurant (Pure Veg)
ORG:Chaurang Restaurant Sevagram Wardha
TEL;TYPE=CELL:${CLIENT_CONFIG.phone}
ADR;TYPE=WORK:;;${CLIENT_CONFIG.fullAddress};;;;
NOTE:${CLIENT_CONFIG.subHeading}
END:VCARD`;

      const blob = new Blob([vcard], {
        type: "text/vcard;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "Chaurang_Restaurant_Wardha.vcf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch {
      setError("Could not download contact card.");
    }
  }

  // Matches deep crimson-red intro backdrop before hydration so there is ZERO white flash
  if (!mounted) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background:
            "radial-gradient(circle at 50% 42%, #9e141f 0%, #630911 58%, #360408 100%)",
        }}
      />
    );
  }

  return (
    <main className="soft-luxury-viewport">
      {/* =========================================
          OPENING-ONLY 2.1-SECOND BAMBOO GATE & PURE-VEG HANDI INTRO
          Inspired by Chaurang's Bamboo Pure-Veg Entrance & Vidarbha Handi Specials
          ========================================= */}
      {showIntro && (
        <div
          className={`chaurang-intro-overlay ${introServed ? "served" : ""} ${
            introFading ? "fading" : ""
          }`}
          onClick={() => {
            setIntroServed(true);
            playChaurangWelcomeChime();
            soundPlayedRef.current = true;
          }}
          role="presentation"
        >
          <div className="chaurang-intro-glow" aria-hidden="true"></div>

          <div className="chaurang-intro-card">
            <div className="chaurang-3d-stage" aria-hidden="true">
              <span className="chaurang-halo ring-1"></span>
              <span className="chaurang-halo ring-2"></span>

              {/* Rising aromatic pure-veg handi steam */}
              <div className="chaurang-steam-row">
                <span className="chaurang-steam st-1"></span>
                <span className="chaurang-steam st-2"></span>
                <span className="chaurang-steam st-3"></span>
              </div>

              {/* 3D Bamboo Pergola Arch + Pure-Veg Royal Handi & Fresh Leaf Garnish */}
              <div className="chaurang-svg-model">
                <svg viewBox="0 0 256 176" width="238" height="164" fill="none">
                  <defs>
                    <linearGradient
                      id="bambooGold3d"
                      x1="32"
                      y1="22"
                      x2="224"
                      y2="148"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#fff3cf" />
                      <stop offset="48%" stopColor="#e3b14a" />
                      <stop offset="100%" stopColor="#9c6514" />
                    </linearGradient>
                    <linearGradient
                      id="copperVegHandi"
                      x1="64"
                      y1="72"
                      x2="192"
                      y2="148"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#ffe0a3" />
                      <stop offset="38%" stopColor="#d9893a" />
                      <stop offset="76%" stopColor="#9e4716" />
                      <stop offset="100%" stopColor="#521d06" />
                    </linearGradient>
                    <linearGradient
                      id="pureVegLeaf"
                      x1="108"
                      y1="40"
                      x2="148"
                      y2="72"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#86efac" />
                      <stop offset="55%" stopColor="#22c55e" />
                      <stop offset="100%" stopColor="#15803d" />
                    </linearGradient>
                  </defs>

                  {/* Soft ground shadow */}
                  <ellipse
                    cx="128"
                    cy="158"
                    rx="94"
                    ry="9.5"
                    fill="#1f0205"
                    opacity="0.68"
                  />

                  {/* Rustic Bamboo Entrance Pillars & Crossbar */}
                  <rect
                    x="44"
                    y="40"
                    width="9"
                    height="112"
                    rx="4.5"
                    fill="url(#bambooGold3d)"
                  />
                  <line x1="44" y1="68" x2="53" y2="68" stroke="#633a08" strokeWidth="1.5" />
                  <line x1="44" y1="104" x2="53" y2="104" stroke="#633a08" strokeWidth="1.5" />

                  <rect
                    x="203"
                    y="40"
                    width="9"
                    height="112"
                    rx="4.5"
                    fill="url(#bambooGold3d)"
                  />
                  <line x1="203" y1="68" x2="212" y2="68" stroke="#633a08" strokeWidth="1.5" />
                  <line x1="203" y1="104" x2="212" y2="104" stroke="#633a08" strokeWidth="1.5" />

                  {/* Bamboo Canopy Beam */}
                  <rect
                    x="34"
                    y="34"
                    width="188"
                    height="10"
                    rx="5"
                    fill="url(#bambooGold3d)"
                    stroke="#fff6d6"
                    strokeWidth="1"
                  />
                  <line x1="86" y1="34" x2="86" y2="44" stroke="#633a08" strokeWidth="1.5" />
                  <line x1="128" y1="34" x2="128" y2="44" stroke="#633a08" strokeWidth="1.5" />
                  <line x1="170" y1="34" x2="170" y2="44" stroke="#633a08" strokeWidth="1.5" />

                  {/* Pure-Veg Symbol Badge on Left Pillar */}
                  <rect
                    x="62"
                    y="50"
                    width="16"
                    height="16"
                    rx="3"
                    fill="#ffffff"
                    stroke="#16a34a"
                    strokeWidth="1.8"
                  />
                  <circle cx="70" cy="58" r="4.2" fill="#16a34a" />

                  {/* Sculpted 3D Pure-Veg Diwani Handi */}
                  <path
                    d="M90 150H166L156 138H100L90 150Z"
                    fill="url(#bambooGold3d)"
                  />
                  <path
                    d="M74 86C62 104 62 126 82 138C96 147 160 147 174 138C194 126 194 104 182 86H74Z"
                    fill="url(#copperVegHandi)"
                    stroke="#f7cf82"
                    strokeWidth="1.6"
                  />
                  {/* Decorative Gold Band */}
                  <path
                    d="M69 112C98 120 158 120 187 112"
                    stroke="#fde68a"
                    strokeWidth="1.5"
                    strokeDasharray="4 5"
                    opacity="0.82"
                  />
                  {/* Brass Rim */}
                  <ellipse
                    cx="128"
                    cy="84"
                    rx="56"
                    ry="10"
                    fill="url(#bambooGold3d)"
                    stroke="#fff8db"
                    strokeWidth="1.2"
                  />

                  {/* Fresh Green Herb & Pure-Veg Leaf Crown */}
                  <path
                    d="M128 82C118 68 106 62 96 66C104 76 116 82 128 82Z"
                    fill="url(#pureVegLeaf)"
                  />
                  <path
                    d="M128 82C138 68 150 62 160 66C152 76 140 82 128 82Z"
                    fill="url(#pureVegLeaf)"
                  />
                  <path
                    d="M128 82C122 64 124 52 128 48C132 52 134 64 128 82Z"
                    fill="url(#pureVegLeaf)"
                  />

                  {/* Sparkles */}
                  <path
                    className="chaurang-sparkle"
                    d="M186 52L188 58L194 60L188 62L186 68L184 62L178 60L184 58L186 52Z"
                    fill="#fff3c4"
                  />
                </svg>
              </div>
            </div>

            <div className="chaurang-intro-meta">
              <p className="chaurang-intro-brand">
                {CLIENT_CONFIG.businessName}
              </p>
              <div className="chaurang-intro-pill">
                <span className="chaurang-pill-dot"></span>
                <span>PURE VEG • PANEER WARADI • HANDIS • WARDHA</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================
          GPU-SAFE FIXED ANIMATED BACKGROUND (Zero Layout Shift — Review Box Stays in Place!)
          ========================================= */}
      <div className="bg-ambient-layer" aria-hidden="true">
        <span className="bg-silk-sheen"></span>
        <span className="bg-orb bg-orb-gold"></span>
        <span className="bg-orb bg-orb-crimson"></span>

        <svg className="bg-rosette bg-rosette-top" viewBox="0 0 200 200" fill="none">
          <circle
            cx="100"
            cy="100"
            r="84"
            stroke="#f5ce7a"
            strokeWidth="1.15"
            strokeDasharray="8 10"
          />
          <circle cx="100" cy="100" r="58" stroke="#ffe3a8" strokeWidth="0.95" />
        </svg>

        <svg className="bg-rosette bg-rosette-bottom" viewBox="0 0 220 220" fill="none">
          <circle
            cx="110"
            cy="110"
            r="92"
            stroke="#f5ce7a"
            strokeWidth="1"
            strokeDasharray="10 12"
          />
          <circle cx="110" cy="110" r="64" stroke="#ffe3a8" strokeWidth="1.1" />
        </svg>

        <span className="bg-mote mote-1"></span>
        <span className="bg-mote mote-2"></span>
        <span className="bg-mote mote-3"></span>
      </div>

      <div className="main-content-flow">
        {/* Logo */}
        <div className="brand-medallion-badge">
          <div
            className="logo-circle-container"
            role="img"
            aria-label={`${CLIENT_CONFIG.businessName} logo`}
          >
            {!logoFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={CLIENT_CONFIG.logoUrl}
                alt=""
                className="logo-img"
                onError={() => setLogoFailed(true)}
                draggable={false}
              />
            ) : (
              <span className="logo-monogram">
                {CLIENT_CONFIG.logoInitials}
              </span>
            )}
          </div>

          <h1 className="brand-main-title">{CLIENT_CONFIG.businessName}</h1>
        </div>

        <p className="brand-serif-subtitle">{CLIENT_CONFIG.subHeading}</p>

        {/* Royal Dining Crown Divider */}
        <div className="royal-shahi-divider">
          <span className="divider-line"></span>
          <span className="divider-crest" aria-hidden="true">
            <svg
              viewBox="0 0 24 20"
              width="18"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 16h18M4 16l2-9 6 4 6-4 2 9" />
              <circle
                cx="12"
                cy="5"
                r="1.4"
                fill="currentColor"
                stroke="none"
              />
            </svg>
          </span>
          <span className="divider-line"></span>
        </div>

        <div className="stars-cluster" aria-hidden="true">
          <span>★</span>
          <span>★</span>
          <span>★</span>
          <span>★</span>
          <span>★</span>
        </div>

        {/* Filter Chips (Single-Keyword Selection Only · 100% Menu-Matched) */}
        <div className="floating-pills-cloud">
          {CLIENT_CONFIG.chips.map((chip) => {
            const active = selectedLabels.includes(chip.label);

            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => handleChipChange(chip)}
                aria-pressed={active}
                className={`embossed-pill ${active ? "active" : ""}`}
              >
                {active && (
                  <span className="pill-check" aria-hidden="true">
                    ✓
                  </span>
                )}
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>

        {/* Language Selector */}
        <div className="capsule-lang-dock">
          {["ENGLISH", "HINGLISH"].map((lang) => {
            const active = language === lang;

            return (
              <button
                key={lang}
                type="button"
                onClick={() => handleLanguageChange(lang)}
                aria-pressed={active}
                className={`capsule-lang-btn ${active ? "active" : ""}`}
              >
                {lang}
              </button>
            );
          })}
        </div>

        {/* Review Box with Animated Waiting Loader */}
        <div className="signature-review-box">
          <div className="box-top-ribbon">
            <div className="label-badge">
              <span className="dot-ping"></span>
              YOUR REVIEW
            </div>

            <button
              type="button"
              disabled={loading || isTyping}
              onClick={() => generateAIReview(selectedLabels, language)}
              className="top-rewrite-btn"
            >
              <span>Rewrite</span>
            </button>
          </div>

          <div className="review-display-zone">
            {loading ? (
              <div className="ai-loader-stage" role="status" aria-live="polite">
                <div className="ai-loader-lines" aria-hidden="true">
                  <span className="ai-skel-line line-1"></span>
                  <span className="ai-skel-line line-2"></span>
                  <span className="ai-skel-line line-3"></span>
                  <span className="ai-writing-nib">
                    <svg
                      viewBox="0 0 24 24"
                      width="17"
                      height="17"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 19l7-7 3 3-7 7-3-3z" />
                      <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                      <path d="M2 2l7.586 7.586" />
                      <circle
                        cx="11"
                        cy="11"
                        r="1.5"
                        fill="currentColor"
                        stroke="none"
                      />
                    </svg>
                  </span>
                </div>
                <div className="ai-loader-status">
                  <span className="ai-spark-pulse" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      width="13"
                      height="13"
                      fill="currentColor"
                    >
                      <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
                    </svg>
                  </span>
                  <span className="ai-status-text">Writing your review</span>
                  <span className="ai-typing-dots" aria-hidden="true">
                    <span></span>
                    <span></span>
                    <span></span>
                  </span>
                </div>
              </div>
            ) : error ? (
              <p className="review-error">{error}</p>
            ) : reviewDraft ? (
              <p className="review-body-text">
                {displayText}
                {isTyping && <span className="typewriter-cursor"></span>}
              </p>
            ) : (
              <p className="review-placeholder">
                Your review draft will appear here.
              </p>
            )}
          </div>

          <div className="card-ornament-center">
            <span>◆</span>
          </div>

          <button
            type="button"
            disabled={loading || isTyping || !reviewDraft}
            onClick={handleCopyAndRedirect}
            className={`full-luxury-copy-btn ${copied ? "copied" : ""}`}
          >
            <span>
              {copied
                ? CLIENT_CONFIG.googleReviewUrl
                  ? "Copied! Opening Google..."
                  : "Copied!"
                : "Copy & Paste on Google"}
            </span>
          </button>

          <p className="card-disclaimer-note">
            {notice || "Please review the wording before posting."}
          </p>
        </div>

        {/* =========================================
            QUICK ACTIONS (SCULPTED 3D IVORY & ROYAL CRIMSON BUTTONS)
            ========================================= */}
        <div className="quick-actions-card">
          <div className="soft-action-grid">
            <div className="action-row-upper">
              {CLIENT_CONFIG.phone?.trim() && (
                <a
                  href={`tel:${CLIENT_CONFIG.phone.trim()}`}
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21.2 16.6v2.7a1.9 1.9 0 0 1-2.1 1.9 18.6 18.6 0 0 1-8.1-2.9 18.3 18.3 0 0 1-5.6-5.6 18.6 18.6 0 0 1-2.9-8.1A1.9 1.9 0 0 1 4.4 2.5h2.7a1.9 1.9 0 0 1 1.9 1.6c.1.9.3 1.8.7 2.6a1.9 1.9 0 0 1-.4 2l-1.1 1.1a15 15 0 0 0 5.6 5.6l1.1-1.1a1.9 1.9 0 0 1 2-.4c.8.3 1.7.6 2.6.7a1.9 1.9 0 0 1 1.7 2z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Call</span>
                </a>
              )}

              {CLIENT_CONFIG.cleanPhone?.trim() && (
                <a
                  href={`https://wa.me/${CLIENT_CONFIG.cleanPhone.trim()}`}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21z" />
                      <g transform="translate(12 11.7) scale(0.46) translate(-12 -12)">
                        <path
                          fill="currentColor"
                          style={{ stroke: "none" }}
                          d="M21.2 16.6v2.7a1.9 1.9 0 0 1-2.1 1.9 18.6 18.6 0 0 1-8.1-2.9 18.3 18.3 0 0 1-5.6-5.6 18.6 18.6 0 0 1-2.9-8.1A1.9 1.9 0 0 1 4.4 2.5h2.7a1.9 1.9 0 0 1 1.9 1.6c.1.9.3 1.8.7 2.6a1.9 1.9 0 0 1-.4 2l-1.1 1.1a15 15 0 0 0 5.6 5.6l1.1-1.1a1.9 1.9 0 0 1 2-.4c.8.3 1.7.6 2.6.7a1.9 1.9 0 0 1 1.7 2z"
                        />
                      </g>
                    </svg>
                  </div>
                  <span className="icon-tag">WhatsApp</span>
                </a>
              )}

              {CLIENT_CONFIG.phone?.trim() && (
                <button
                  type="button"
                  onClick={handleSaveContact}
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="9.5" cy="7.5" r="3.8" />
                      <path d="M2.8 20.2v-1.4a4.8 4.8 0 0 1 4.8-4.8h3.8a4.8 4.8 0 0 1 4.8 4.8v1.4" />
                      <path d="M19.5 7.5v5.4M16.8 10.2h5.4" />
                    </svg>
                  </div>
                  <span className="icon-tag">Save Contact</span>
                </button>
              )}

              {CLIENT_CONFIG.mapsDirectionUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.mapsDirectionUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 21s-6.8-5.6-6.8-11.2a6.8 6.8 0 1 1 13.6 0C18.8 15.4 12 21 12 21z" />
                      <circle cx="12" cy="9.8" r="2.6" />
                    </svg>
                  </div>
                  <span className="icon-tag">Directions</span>
                </a>
              )}
            </div>

            <div className="action-row-lower">
              {CLIENT_CONFIG.instagramUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.instagramUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="2.5" y="2.5" width="19" height="19" rx="5.2" />
                      <circle cx="12" cy="12" r="4.2" />
                      <circle
                        cx="17.4"
                        cy="6.6"
                        r="1"
                        fill="currentColor"
                        stroke="none"
                      />
                    </svg>
                  </div>
                  <span className="icon-tag">Instagram</span>
                </a>
              )}

              {CLIENT_CONFIG.facebookUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.facebookUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.5 3h-2.8a4.7 4.7 0 0 0-4.7 4.7v2.8H7v3.6h3V21h3.7v-6.9h3l.8-3.6h-3.8V7.8c0-.7.5-1.2 1.2-1.2h2.6V3z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Facebook</span>
                </a>
              )}

              {CLIENT_CONFIG.websiteUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.websiteUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="M2.5 12h19" />
                      <path d="M12 2.5a14.5 14.5 0 0 1 3.8 9.5A14.5 14.5 0 0 1 12 21.5 14.5 14.5 0 0 1 8.2 12 14.5 14.5 0 0 1 12 2.5z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Website</span>
                </a>
              )}

              {CLIENT_CONFIG.googlePageUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.googlePageUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20.945 11a9 9 0 1 1-3.284-5.997l-2.655 2.392A5.5 5.5 0 1 0 17.125 14H13v-3h7.945z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Google Page</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* =========================================
            PHOTO GALLERY
            ========================================= */}
        <section
          className="cafe-gallery-section"
          aria-label="Chaurang Restaurant pure veg gallery"
        >
          <div className="gallery-heading">
            <span className="gallery-eyebrow">
              CHAURANG PURE VEG • SEVAGRAM, WARDHA
            </span>

            <h2 className="gallery-title">Explore Our Pure-Veg Menu & Vibe</h2>

            <p className="gallery-subtitle">
              Paneer Waradi, Veg Diwani Handi, Sev Bhaji, Starters & Bamboo Decor
            </p>
          </div>

          <div
            className="gallery-slider"
            onTouchStart={handleGalleryTouchStart}
            onTouchEnd={handleGalleryTouchEnd}
            onTouchCancel={() => {
              galleryTouchStartXRef.current = 0;
            }}
          >
            <div
              className="gallery-track"
              style={{
                transform: `translate3d(-${galleryIndex * 100}%, 0, 0)`,
              }}
            >
              {isDemoGallery
                ? Array.from({ length: PLACEHOLDER_COUNT }).map((_, index) => (
                    <div
                      className="gallery-slide"
                      key={`gallery-placeholder-${index + 1}`}
                    >
                      <div className="gallery-image-frame gallery-placeholder-frame">
                        <div className="gallery-placeholder-inner">
                          <div className="gallery-placeholder-icon">
                            <svg
                              viewBox="0 0 24 24"
                              width="26"
                              height="26"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                              <circle cx="12" cy="13" r="4" />
                            </svg>
                          </div>
                          <p className="gallery-placeholder-title">
                            Insert your photo here
                          </p>
                          <p className="gallery-placeholder-hint">
                            Photo {index + 1} • add photo{index + 1}.
                            {GALLERY_EXT} in public folder
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                : galleryPhotos.map((src, index) => (
                    <div
                      className="gallery-slide"
                      key={`gallery-photo-${index + 1}`}
                    >
                      <div className="gallery-image-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`${CLIENT_CONFIG.businessName} gallery photo ${index + 1}`}
                          className="gallery-real-img"
                          loading={index === 0 ? "eager" : "lazy"}
                          decoding="async"
                          draggable={false}
                        />
                      </div>
                    </div>
                  ))}
            </div>

            <button
              type="button"
              className="gallery-arrow gallery-arrow-left"
              onClick={handleGalleryPrevious}
              aria-label="Previous gallery photo"
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>

            <button
              type="button"
              className="gallery-arrow gallery-arrow-right"
              onClick={handleGalleryNext}
              aria-label="Next gallery photo"
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          <div className="gallery-bottom-controls">
            <div className="gallery-dots" aria-label="Gallery slides">
              {Array.from({ length: slideCount }).map((_, index) => (
                <button
                  key={`gallery-dot-${index + 1}`}
                  type="button"
                  className={`gallery-dot ${
                    galleryIndex === index ? "active" : ""
                  }`}
                  onClick={() => setGalleryIndex(index)}
                  aria-label={`Show photo ${index + 1}`}
                  aria-current={galleryIndex === index ? "true" : undefined}
                />
              ))}
            </div>

            <span className="gallery-counter">
              {String(galleryIndex + 1).padStart(2, "0")}
              <span className="gallery-counter-divider"> / </span>
              {String(slideCount).padStart(2, "0")}
            </span>
          </div>
        </section>

        {/* Map Card */}
        <div className="embedded-map-card">
          <a
            href={CLIENT_CONFIG.googlePageUrl || CLIENT_CONFIG.mapsDirectionUrl}
            target="_blank"
            rel="noreferrer"
            className="map-card-header-link"
          >
            <div className="address-highlight-box">
              <p className="agency-clean-address">
                <strong>Address:</strong> {CLIENT_CONFIG.fullAddress}
              </p>
            </div>

            <div className="map-card-header">
              <span>Visit Us • Wardha - Sevagram Rd, MIDC, Sevagram</span>
            </div>
          </a>

          <div className="map-iframe-container">
            <iframe
              title={`${CLIENT_CONFIG.businessName} Location`}
              src={MAP_EMBED_URL}
              width="100%"
              height="170"
              style={{ border: 0, display: "block" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <a
            href={CLIENT_CONFIG.mapsDirectionUrl}
            target="_blank"
            rel="noreferrer"
            className="map-directions-link"
          >
            Get Directions on Google Maps &rarr;
          </a>
        </div>

        {/* Mini Footer */}
        <footer className="mini-footer">
          <span className="mini-footer-pill">
            Powered by <strong>{CLIENT_CONFIG.agencyName}</strong>
            <span className="mini-footer-dot">•</span>
            Get QR:
            <a href={AGENCY_WA_LINK} target="_blank" rel="noreferrer">
              {CLIENT_CONFIG.agencyPhoneDisplay}
            </a>
          </span>
        </footer>
      </div>

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700;800&family=Playfair+Display:ital,wght@0,700;0,800;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap");

        /* =========================================
           CHAURANG RESTAURANT — SEVAGRAM, WARDHA (PURE VEG)
           DEEP ROYAL CRIMSON RED BG + WARM IVORY CARDS + ANTIQUE GOLD ACCENTS
           ========================================= */

        :root {
          --brand: #9e141f;
          --brand-mid: #b81d2a;
          --brand-dark: #4a070d;
          --brand-light: #fdf4ee;
          --gold: #c9912b;
          --gold-soft: #e6c073;
          --ink: #2b1614;
          --muted: #765a55;
          --border: rgba(230, 192, 115, 0.36);
          --line: #ebd8c5;
          --surface: #fffdf9;
          --shadow: 0 14px 36px rgba(42, 3, 7, 0.36);
        }

        html,
        body {
          margin: 0 !important;
          padding: 0 !important;
          background: #871019 !important;
          min-height: 100% !important;
          overflow-x: hidden !important;
          -webkit-font-smoothing: antialiased;
        }

        /* =========================================
           GPU-SAFE FIXED ANIMATED BACKGROUND (Zero Layout Shift)
           ========================================= */

        .bg-ambient-layer {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100vh;
          height: 100lvh;
          overflow: hidden;
          pointer-events: none;
          z-index: 0;
        }

        .bg-silk-sheen {
          position: absolute;
          top: -35%;
          left: -45%;
          width: 190%;
          height: 170%;
          background: linear-gradient(
            115deg,
            transparent 36%,
            rgba(255, 226, 158, 0.14) 48%,
            rgba(255, 245, 224, 0.18) 52%,
            transparent 65%
          );
          animation: silkDrift 13s ease-in-out infinite alternate;
        }

        @keyframes silkDrift {
          0% {
            transform: translate3d(-10%, -3%, 0) rotate(-3deg);
          }
          100% {
            transform: translate3d(10%, 3%, 0) rotate(3deg);
          }
        }

        .bg-orb {
          position: absolute;
          border-radius: 50%;
          animation: orbFloat 10s ease-in-out infinite alternate;
        }

        .bg-orb-gold {
          width: 360px;
          height: 360px;
          top: -135px;
          right: -120px;
          background: radial-gradient(
            circle,
            rgba(247, 198, 98, 0.34) 0%,
            rgba(247, 198, 98, 0.1) 48%,
            transparent 72%
          );
        }

        .bg-orb-crimson {
          width: 370px;
          height: 370px;
          bottom: 4%;
          left: -155px;
          background: radial-gradient(
            circle,
            rgba(240, 140, 92, 0.28) 0%,
            rgba(240, 140, 92, 0.08) 48%,
            transparent 72%
          );
          animation-duration: 12s;
          animation-delay: -4.5s;
        }

        @keyframes orbFloat {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          100% {
            transform: translate3d(18px, 22px, 0) scale(1.08);
          }
        }

        .bg-rosette {
          position: absolute;
          opacity: 0.24;
        }

        .bg-rosette-top {
          width: 190px;
          height: 190px;
          top: 44px;
          left: -74px;
          animation: rosetteSpin 36s linear infinite;
        }

        .bg-rosette-bottom {
          width: 220px;
          height: 220px;
          bottom: 58px;
          right: -84px;
          animation: rosetteSpinReverse 42s linear infinite;
        }

        @keyframes rosetteSpin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes rosetteSpinReverse {
          to {
            transform: rotate(-360deg);
          }
        }

        .bg-mote {
          position: absolute;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            #ffe3a8 0%,
            rgba(245, 206, 122, 0) 70%
          );
          animation: moteFloat 8s ease-in-out infinite alternate;
        }

        .mote-1 {
          width: 8px;
          height: 8px;
          top: 17%;
          right: 14%;
        }

        .mote-2 {
          width: 6px;
          height: 6px;
          top: 44%;
          left: 11%;
          animation-duration: 9.5s;
          animation-delay: -2s;
        }

        .mote-3 {
          width: 7px;
          height: 7px;
          bottom: 26%;
          right: 12%;
          animation-duration: 10.5s;
          animation-delay: -4s;
        }

        @keyframes moteFloat {
          0% {
            transform: translate3d(0, 0, 0) scale(0.85);
            opacity: 0.35;
          }
          100% {
            transform: translate3d(8px, -18px, 0) scale(1.25);
            opacity: 0.9;
          }
        }

        @keyframes cardAppear {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* =========================================
           2.1-SECOND BAMBOO ENTRANCE & PURE-VEG HANDI INTRO
           ========================================= */

        .chaurang-intro-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: radial-gradient(
            circle at 50% 42%,
            #9e141f 0%,
            #630911 58%,
            #360408 100%
          );
          opacity: 1;
          transition: opacity 0.4s ease, transform 0.4s ease;
        }

        .chaurang-intro-overlay::before {
          content: "";
          position: absolute;
          inset: 0;
          background-image: radial-gradient(
            rgba(255, 224, 150, 0.12) 1px,
            transparent 1px
          );
          background-size: 28px 28px;
          pointer-events: none;
        }

        .chaurang-intro-overlay.fading {
          opacity: 0;
          transform: scale(1.04);
          pointer-events: none;
        }

        .chaurang-intro-glow {
          position: absolute;
          width: 340px;
          height: 340px;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            rgba(245, 198, 102, 0.34) 0%,
            rgba(217, 110, 48, 0.18) 52%,
            transparent 74%
          );
          transform: scale(0.88);
          transition: transform 0.7s ease;
        }

        .chaurang-intro-overlay.served .chaurang-intro-glow {
          transform: scale(1.38);
        }

        .chaurang-intro-card {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 20px 16px;
        }

        .chaurang-3d-stage {
          position: relative;
          width: 244px;
          height: 184px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-end;
          margin-bottom: 14px;
        }

        .chaurang-halo {
          position: absolute;
          left: 50%;
          top: 60%;
          border-radius: 50%;
          transform: translate(-50%, -50%) scale(0.4);
          opacity: 0;
          pointer-events: none;
        }

        .ring-1 {
          width: 88px;
          height: 88px;
          border: 2px solid rgba(255, 224, 150, 0.8);
        }

        .ring-2 {
          width: 66px;
          height: 66px;
          border: 1.5px solid rgba(255, 248, 232, 0.68);
        }

        .chaurang-intro-overlay.served .ring-1 {
          animation: chaurangHaloPulse 1.05s ease-out forwards;
        }

        .chaurang-intro-overlay.served .ring-2 {
          animation: chaurangHaloPulse 0.9s ease-out 0.14s forwards;
        }

        @keyframes chaurangHaloPulse {
          0% {
            opacity: 0.9;
            transform: translate(-50%, -50%) scale(0.5);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(2.85);
          }
        }

        .chaurang-steam-row {
          display: flex;
          gap: 15px;
          margin-bottom: -18px;
          z-index: 3;
        }

        .chaurang-steam {
          width: 3px;
          height: 20px;
          border-radius: 999px;
          background: linear-gradient(
            180deg,
            transparent,
            rgba(255, 243, 205, 0.88),
            transparent
          );
          opacity: 0;
        }

        .chaurang-intro-overlay.served .st-1 {
          animation: chaurangSteam 1.3s ease-in-out infinite;
        }
        .chaurang-intro-overlay.served .st-2 {
          animation: chaurangSteam 1.4s ease-in-out 0.25s infinite;
        }
        .chaurang-intro-overlay.served .st-3 {
          animation: chaurangSteam 1.3s ease-in-out 0.45s infinite;
        }

        @keyframes chaurangSteam {
          0% {
            transform: translateY(8px) scaleY(0.8);
            opacity: 0;
          }
          50% {
            opacity: 0.9;
          }
          100% {
            transform: translateY(-14px) scaleY(1.1);
            opacity: 0;
          }
        }

        .chaurang-svg-model {
          position: relative;
          z-index: 2;
          transform: translateY(20px) scale(0.88);
          opacity: 0;
          filter: drop-shadow(0 16px 24px rgba(36, 2, 5, 0.62));
          transition:
            transform 0.6s cubic-bezier(0.22, 1.24, 0.36, 1),
            opacity 0.45s ease;
        }

        .chaurang-intro-overlay.served .chaurang-svg-model {
          transform: translateY(0) scale(1);
          opacity: 1;
        }

        .chaurang-sparkle {
          transform-box: fill-box;
          transform-origin: center;
          opacity: 0;
        }

        .chaurang-intro-overlay.served .chaurang-sparkle {
          animation: chaurangTwinkle 1.15s ease-in-out infinite alternate;
        }

        @keyframes chaurangTwinkle {
          0% {
            opacity: 0.25;
            transform: scale(0.72) rotate(0deg);
          }
          100% {
            opacity: 1;
            transform: scale(1.16) rotate(22deg);
          }
        }

        .chaurang-intro-meta {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .chaurang-intro-brand {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 24px;
          font-weight: 800;
          color: #ffffff;
          margin: 0;
          letter-spacing: 0.1px;
          text-shadow: 0 4px 16px rgba(38, 3, 6, 0.55);
        }

        .chaurang-intro-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 14px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 224, 150, 0.44);
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 1.3px;
          color: #ffe8ad;
        }

        .chaurang-pill-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #4ade80;
          box-shadow: 0 0 10px #4ade80;
        }

        /* =========================================
           MAIN LAYOUT + DIRECT ROYAL RED BACKGROUND (100% Zero-Glitch)
           ========================================= */

        .soft-luxury-viewport {
          position: relative;
          min-height: 100vh;
          min-height: 100dvh;
          background:
            radial-gradient(ellipse at 50% 0%, #bd1c27 0%, transparent 52%),
            radial-gradient(ellipse at 12% 46%, #99131c 0%, transparent 46%),
            radial-gradient(ellipse at 88% 78%, #7a0c14 0%, transparent 50%),
            radial-gradient(rgba(255, 224, 150, 0.11) 1px, transparent 1px),
            linear-gradient(168deg, #a61620 0%, #820e17 52%, #59070e 100%);
          background-size: 100% 100%, 100% 100%, 100% 100%, 26px 26px, 100% 100%;
          padding: 10px 16px 24px;
          box-sizing: border-box;
          font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont,
            "Segoe UI", Roboto, sans-serif;
          color: var(--ink);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .main-content-flow {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 410px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .brand-medallion-badge {
          margin-top: 2px;
          margin-bottom: 2px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .logo-circle-container {
          position: relative;
          width: 96px;
          height: 96px;
          border-radius: 50%;
          background: linear-gradient(145deg, #fff5d6, #e5b34b 55%, #a87116);
          overflow: hidden;
          display: grid;
          place-items: center;
          margin: 8px 0 16px;
          animation: floatLogo 3.5s ease-in-out infinite;
          border: 1.5px solid #ffe69e;
          box-shadow:
            0 0 0 5px rgba(255, 250, 240, 0.95),
            0 0 0 6.5px #e6c073,
            0 14px 28px rgba(38, 3, 7, 0.45),
            inset 0 2px 4px rgba(255, 255, 255, 0.55);
          transition: transform 0.2s ease;
        }

        .logo-circle-container:active {
          transform: scale(0.96);
        }

        .logo-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 50%;
          display: block;
          user-select: none;
          -webkit-user-drag: none;
        }

        .logo-monogram {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 32px;
          font-weight: 800;
          letter-spacing: 1px;
          color: #59070e;
        }

        @keyframes floatLogo {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-6px);
          }
        }

        .brand-main-title {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 24px;
          line-height: 1.18;
          font-weight: 800;
          color: #ffffff;
          margin: 0 0 4px;
          letter-spacing: 0.1px;
          text-shadow: 0 3px 12px rgba(42, 3, 7, 0.46);
        }

        .brand-serif-subtitle {
          font-family: "Plus Jakarta Sans", sans-serif;
          font-size: 11px;
          font-weight: 600;
          color: #ffe3a8;
          margin: 0 0 3px;
        }

        .royal-shahi-divider {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 76%;
          margin: 2px auto 3px;
          gap: 10px;
        }

        .divider-line {
          flex: 1;
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 224, 150, 0.78),
            transparent
          );
        }

        .divider-crest {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #ffe3a8;
          animation: crownPulse 3s ease-in-out infinite;
        }

        @keyframes crownPulse {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.88;
          }
          50% {
            transform: scale(1.1);
            opacity: 1;
          }
        }

        .stars-cluster {
          display: flex;
          gap: 4px;
          color: #ffd166;
          font-size: 13.5px;
          line-height: 1;
          margin: 0 0 8px;
          filter: drop-shadow(0 2px 5px rgba(42, 3, 7, 0.45));
        }

        /* =========================================
           PREMIUM 3D KEYWORD PILLS ON RED BG (Small, Clean & Separate)
           ========================================= */

        .floating-pills-cloud {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
          gap: 7px 8px;
          margin: 0 auto 9px;
          padding: 0 4px;
          box-sizing: border-box;
          width: 100%;
        }

        .embossed-pill {
          appearance: none;
          -webkit-appearance: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 3.5px;
          border-radius: 999px;
          padding: 4px 9.5px;
          font-family: inherit;
          font-size: 9.5px;
          font-weight: 600;
          line-height: 1.2;
          letter-spacing: 0.1px;

          background: linear-gradient(
            180deg,
            #ffffff 0%,
            #fffcf7 55%,
            #f6ece0 100%
          );
          color: #4a0d14;
          border: 1px solid rgba(255, 236, 205, 0.92);

          cursor: pointer;

          box-shadow:
            0 2px 0 rgba(74, 7, 13, 0.35),
            0 4px 8px rgba(42, 3, 7, 0.24),
            inset 0 1px 0 rgba(255, 255, 255, 1);

          transition:
            transform 0.14s ease,
            box-shadow 0.14s ease,
            background 0.16s ease,
            color 0.16s ease,
            border-color 0.16s ease;
        }

        .embossed-pill:hover {
          transform: translateY(-1.5px);
          color: #2e0408;
          border-color: #ffe3a8;
          box-shadow:
            0 3px 0 rgba(74, 7, 13, 0.4),
            0 6px 12px rgba(42, 3, 7, 0.3),
            inset 0 1px 0 rgba(255, 255, 255, 1);
        }

        .embossed-pill:active {
          transform: translateY(1.5px);
          box-shadow:
            0 0.5px 0 rgba(74, 7, 13, 0.35),
            0 1px 3px rgba(42, 3, 7, 0.24);
        }

        .embossed-pill.active {
          background: linear-gradient(
            180deg,
            #4f0a11 0%,
            #36050a 52%,
            #220205 100%
          );
          color: #fffdf8;
          font-weight: 600;
          border: 1px solid #e6c073;
          box-shadow:
            0 2px 0 #160103,
            0 5px 12px rgba(32, 2, 5, 0.42),
            inset 0 1px 0 rgba(255, 245, 224, 0.22);
        }

        .pill-check {
          color: #f5d284;
          font-weight: 700;
          font-size: 10px;
          line-height: 1;
        }

        .embossed-pill.active:active {
          transform: translateY(1.5px);
          box-shadow:
            0 0.5px 0 #160103,
            0 2px 4px rgba(32, 2, 5, 0.36);
        }

        /* =========================================
           LANGUAGE SELECTOR (100% Scroll-Safe 3D Cream & Deep Crimson Dock)
           ========================================= */

        .capsule-lang-dock {
          display: inline-flex;
          align-items: center;
          background: linear-gradient(180deg, #fffdf9 0%, #f3e4d2 100%);
          border-radius: 999px;
          padding: 3.5px;
          gap: 3px;
          margin: 0 auto 9px;
          border: 1px solid rgba(255, 227, 168, 0.85);
          box-shadow:
            0 6px 14px rgba(42, 3, 7, 0.28),
            inset 0 1px 1px rgba(255, 255, 255, 0.98);
        }

        .capsule-lang-btn {
          appearance: none;
          -webkit-appearance: none;
          padding: 5.5px 16px;
          border-radius: 999px;
          border: 1px solid transparent;
          background: transparent;
          font-family: inherit;
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 0.7px;
          color: #76443d;
          cursor: pointer;

          transition:
            transform 0.14s ease,
            background 0.18s ease,
            box-shadow 0.18s ease,
            color 0.18s ease;
        }

        .capsule-lang-btn.active {
          background: linear-gradient(
            180deg,
            #9e141f 0%,
            #780d16 52%,
            #52060d 100%
          );
          color: #fff8e8;
          border-color: #42040a;
          box-shadow:
            0 2px 0 #300307,
            0 4px 9px rgba(74, 7, 13, 0.34),
            inset 0 1px 0 rgba(255, 255, 255, 0.26);
        }

        .capsule-lang-btn:active {
          transform: translateY(1px);
        }

        /* =========================================
           SECTION BOXES (Warm Ivory Cards Floating on Crimson Red)
           ========================================= */

        .signature-review-box,
        .quick-actions-card,
        .cafe-gallery-section,
        .embedded-map-card {
          position: relative;
          background: var(--surface);
          border: 1px solid var(--border);
          box-shadow: var(--shadow), inset 0 1px 0 #ffffff;
          animation: cardAppear 0.6s ease both;
        }

        .signature-review-box::before,
        .quick-actions-card::before,
        .cafe-gallery-section::before,
        .embedded-map-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 18%;
          width: 64%;
          height: 2.5px;
          background: linear-gradient(
            90deg,
            transparent,
            #c9912b,
            #f5d284,
            #c9912b,
            transparent
          );
        }

        /* =========================================
           REVIEW CARD + WAITING LOADER
           ========================================= */

        .signature-review-box {
          width: 100%;
          border-radius: 23px;
          padding: 16px;
          box-sizing: border-box;
          margin-bottom: 16px;
          text-align: left;
          color: var(--ink);
          overflow: hidden;
        }

        .box-top-ribbon {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 9px;
        }

        .label-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
          color: var(--brand-dark);
          text-transform: uppercase;
        }

        .dot-ping {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--gold);
          box-shadow: 0 0 0 3px #f9edd4;
        }

        .top-rewrite-btn {
          appearance: none;
          -webkit-appearance: none;
          display: inline-flex;
          align-items: center;

          padding: 6px 12px;
          border-radius: 999px;

          background: linear-gradient(
            180deg,
            #ffffff 0%,
            #fdf4e8 58%,
            #f4e1c8 100%
          );
          border: 1px solid #e2c28d;
          color: #820e17;

          font-family: inherit;
          font-size: 10.5px;
          font-weight: 600;

          cursor: pointer;

          box-shadow:
            0 2px 0 #dec08c,
            0 4px 8px rgba(74, 7, 13, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.98);

          transition:
            transform 0.14s ease,
            box-shadow 0.14s ease;
        }

        .top-rewrite-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow:
            0 3px 0 #d6b47a,
            0 6px 11px rgba(74, 7, 13, 0.14),
            inset 0 1px 0 rgba(255, 255, 255, 0.98);
        }

        .top-rewrite-btn:active:not(:disabled) {
          transform: translateY(1.5px);
        }

        .top-rewrite-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .review-display-zone {
          min-height: 120px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 14px;
          background: #ffffff;
          border: 1px solid #eddac6;
          border-radius: 14px;
        }

        .ai-loader-stage {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 13px;
          padding: 6px 2px;
        }

        .ai-loader-lines {
          position: relative;
          width: 100%;
          max-width: 290px;
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .ai-skel-line {
          display: block;
          height: 8px;
          border-radius: 999px;
          background: linear-gradient(
            90deg,
            rgba(158, 20, 31, 0.08) 0%,
            rgba(201, 145, 43, 0.34) 48%,
            rgba(158, 20, 31, 0.08) 100%
          );
          background-size: 220% 100%;
          animation: aiLineSweep 1.5s ease-in-out infinite;
        }

        .ai-skel-line.line-1 {
          width: 96%;
          animation-delay: 0s;
        }
        .ai-skel-line.line-2 {
          width: 84%;
          animation-delay: 0.18s;
        }
        .ai-skel-line.line-3 {
          width: 62%;
          animation-delay: 0.36s;
        }

        .ai-writing-nib {
          position: absolute;
          top: -6px;
          left: 0;
          color: var(--brand);
          filter: drop-shadow(0 3px 6px rgba(158, 20, 31, 0.24));
          animation: aiNibWrite 2.2s ease-in-out infinite;
          pointer-events: none;
        }

        .ai-loader-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 999px;
          background: var(--brand-light);
          border: 1px solid rgba(201, 145, 43, 0.28);
        }

        .ai-spark-pulse {
          display: inline-flex;
          color: var(--gold);
          animation: aiSparkSpin 1.8s ease-in-out infinite;
        }

        .ai-status-text {
          font-family: "Plus Jakarta Sans", sans-serif;
          font-size: 11px;
          font-weight: 600;
          color: var(--brand);
          letter-spacing: 0.2px;
        }

        .ai-typing-dots {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          margin-left: 1px;
        }

        .ai-typing-dots span {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: var(--gold);
          animation: aiDotBounce 1.1s ease-in-out infinite;
        }

        .ai-typing-dots span:nth-child(2) {
          animation-delay: 0.18s;
        }
        .ai-typing-dots span:nth-child(3) {
          animation-delay: 0.36s;
        }

        @keyframes aiLineSweep {
          0% {
            background-position: 100% 0;
          }
          100% {
            background-position: -120% 0;
          }
        }

        @keyframes aiNibWrite {
          0% {
            transform: translate3d(18px, 0px, 0) rotate(-6deg);
            opacity: 0.85;
          }
          32% {
            transform: translate3d(210px, 2px, 0) rotate(6deg);
            opacity: 1;
          }
          38% {
            transform: translate3d(28px, 16px, 0) rotate(-6deg);
            opacity: 0.9;
          }
          68% {
            transform: translate3d(195px, 18px, 0) rotate(5deg);
            opacity: 1;
          }
          74% {
            transform: translate3d(34px, 32px, 0) rotate(-6deg);
            opacity: 0.9;
          }
          95% {
            transform: translate3d(150px, 33px, 0) rotate(4deg);
            opacity: 1;
          }
          100% {
            transform: translate3d(18px, 0px, 0) rotate(-6deg);
            opacity: 0.85;
          }
        }

        @keyframes aiSparkSpin {
          0%,
          100% {
            transform: scale(0.88) rotate(0deg);
            opacity: 0.7;
          }
          50% {
            transform: scale(1.16) rotate(45deg);
            opacity: 1;
          }
        }

        @keyframes aiDotBounce {
          0%,
          80%,
          100% {
            transform: translateY(0);
            opacity: 0.35;
          }
          40% {
            transform: translateY(-3.5px);
            opacity: 1;
          }
        }

        .review-body-text {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 14.5px;
          font-weight: 400;
          line-height: 1.66;
          color: var(--ink);
          margin: 0;
          width: 100%;
          white-space: pre-wrap;
        }

        .review-placeholder {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 13.5px;
          font-style: italic;
          color: #9e837c;
          margin: 0;
        }

        .review-error {
          font-size: 12px;
          color: #a61c24;
          margin: 0;
        }

        .typewriter-cursor {
          display: inline-block;
          width: 2px;
          height: 13px;
          background: var(--brand);
          margin-left: 3px;
          vertical-align: middle;
          animation: blink 0.7s infinite;
        }

        @keyframes blink {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0;
          }
        }

        .card-ornament-center {
          text-align: center;
          color: var(--gold);
          font-size: 7px;
          margin: 6px 0 9px;
        }

        /* =========================================
           MAIN COPY BUTTON (Royal Crimson Red + Gold Sheen 3D)
           ========================================= */

        .full-luxury-copy-btn {
          position: relative;
          overflow: hidden;

          width: 100%;
          min-height: 50px;
          border-radius: 15px;

          background: linear-gradient(
            180deg,
            #bd1c27 0%,
            #96121c 52%,
            #6b0a12 100%
          );
          border: 1px solid #59070e;
          color: #ffffff;
          text-shadow: 0 1px 2px rgba(42, 3, 7, 0.42);

          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.25px;
          cursor: pointer;

          box-shadow:
            0 9px 18px rgba(130, 14, 23, 0.34),
            0 3px 6px rgba(42, 3, 7, 0.18),
            inset 0 1.5px 1.5px rgba(255, 245, 232, 0.36),
            inset 0 -2.5px 4px rgba(36, 2, 5, 0.36);

          transition:
            transform 0.16s ease,
            background 0.2s ease,
            box-shadow 0.16s ease,
            opacity 0.18s ease;
        }

        .full-luxury-copy-btn::before {
          content: "";
          position: absolute;
          top: 1px;
          left: 10px;
          right: 10px;
          height: 45%;
          border-radius: 14px 14px 40% 40%;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.26),
            rgba(255, 255, 255, 0)
          );
          pointer-events: none;
        }

        .full-luxury-copy-btn::after {
          content: "";
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          width: 44%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 238, 195, 0.32),
            transparent
          );
          animation: btnShine 3.8s infinite;
        }

        @keyframes btnShine {
          0%,
          55% {
            transform: translate3d(-150%, 0, 0) skewX(-20deg);
          }
          100% {
            transform: translate3d(350%, 0, 0) skewX(-20deg);
          }
        }

        .full-luxury-copy-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow:
            0 12px 22px rgba(130, 14, 23, 0.4),
            0 4px 8px rgba(42, 3, 7, 0.2),
            inset 0 1.5px 1.5px rgba(255, 245, 232, 0.44);
        }

        .full-luxury-copy-btn:active:not(:disabled) {
          transform: translateY(2px) scale(0.99);
          box-shadow:
            0 2px 5px rgba(130, 14, 23, 0.28),
            inset 0 3px 6px rgba(36, 2, 5, 0.34);
        }

        .full-luxury-copy-btn.copied {
          background: linear-gradient(
            180deg,
            #deb054 0%,
            #c28b25 52%,
            #966612 100%
          );
          border-color: #82560c;
        }

        .full-luxury-copy-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          box-shadow: none;
        }

        .full-luxury-copy-btn:disabled::after {
          display: none;
        }

        .card-disclaimer-note {
          font-size: 9.5px;
          color: var(--muted);
          line-height: 1.5;
          text-align: center;
          margin: 7px 0 0;
        }

        /* =========================================
           QUICK ACTIONS CARD (SCULPTED 3D IVORY & CRIMSON BUTTONS)
           ========================================= */

        .quick-actions-card {
          width: 100%;
          border-radius: 23px;
          padding: 18px 10px;
          box-sizing: border-box;
          margin-bottom: 16px;
          overflow: hidden;
        }

        .soft-action-grid {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 15px;
          width: 100%;
        }

        .action-row-upper,
        .action-row-lower {
          display: flex;
          flex-wrap: nowrap;
          justify-content: center;
          align-items: flex-start;
          gap: 6px;
          width: 100%;
        }

        .action-row-lower:empty {
          display: none;
        }

        .soft-circle-action {
          flex: 1 1 0;
          max-width: 88px;
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          gap: 7px;

          text-decoration: none !important;
          color: #4a1418;

          background: transparent;
          border: none;
          font-family: inherit;

          cursor: pointer;
          padding: 2px 2px 4px;

          -webkit-tap-highlight-color: transparent;

          transition: transform 0.18s ease, color 0.18s ease;
        }

        .soft-circle-action:hover {
          transform: translateY(-3px);
        }

        .soft-circle-action:active {
          transform: translateY(2px) scale(0.96);
        }

        .soft-circle-action:focus-visible {
          outline: 3px solid #e6c073;
          outline-offset: 3px;
          border-radius: 14px;
        }

        .icon-disc {
          position: relative;
          overflow: hidden;

          width: 52px;
          height: 52px;
          border-radius: 50%;

          background: linear-gradient(
            145deg,
            #ffffff 0%,
            #fdf4e7 52%,
            #f2dac0 100%
          );
          color: #8f111a;

          display: grid;
          place-items: center;

          border: 1px solid #e2be82;

          box-shadow:
            0 8px 15px rgba(74, 7, 13, 0.14),
            0 2.5px 5px rgba(74, 7, 13, 0.08),
            inset 0 2px 3px rgba(255, 255, 255, 0.99),
            inset 0 -3px 4px rgba(184, 132, 36, 0.2);

          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease,
            background 0.2s ease,
            border-color 0.2s ease,
            color 0.2s ease;
        }

        .icon-disc::before {
          content: "";
          position: absolute;
          top: 3px;
          left: 8px;
          right: 8px;
          height: 36%;
          border-radius: 50%;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.94),
            rgba(255, 255, 255, 0)
          );
          pointer-events: none;
        }

        .icon-disc svg {
          position: relative;
          z-index: 1;
          width: 22px;
          height: 22px;
          stroke: currentColor;
          stroke-width: 1.85;
          transition: transform 0.18s ease;
        }

        .soft-circle-action:hover .icon-disc {
          transform: translateY(-2px);
          background: linear-gradient(
            145deg,
            #bd1c27 0%,
            #8f111a 55%,
            #630911 100%
          );
          border-color: #52060d;
          color: #fff3d1;
          box-shadow:
            0 11px 20px rgba(130, 14, 23, 0.3),
            0 4px 7px rgba(42, 3, 7, 0.16),
            inset 0 2px 3px rgba(255, 245, 232, 0.34);
        }

        .soft-circle-action:hover .icon-disc::before {
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.26),
            rgba(255, 255, 255, 0)
          );
        }

        .soft-circle-action:hover .icon-disc svg {
          transform: scale(1.06);
        }

        .soft-circle-action:active .icon-disc {
          transform: translateY(2.5px) scale(0.96);
        }

        .icon-tag {
          font-size: 9.5px;
          font-weight: 600;
          color: #4a1418;
          line-height: 1.3;
          white-space: nowrap;
        }

        /* =========================================
           GALLERY
           ========================================= */

        .cafe-gallery-section {
          width: 100%;
          box-sizing: border-box;
          padding: 18px 14px 14px;
          margin: 0 0 16px;
          border-radius: 23px;
          overflow: hidden;
        }

        .gallery-heading {
          text-align: center;
          margin: 0 0 13px;
        }

        .gallery-eyebrow {
          display: inline-block;
          color: var(--gold);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 5px;
        }

        .gallery-title {
          font-family: "Playfair Display", Georgia, serif;
          color: var(--brand-dark);
          font-size: 21px;
          font-weight: 800;
          line-height: 1.2;
          margin: 0 0 5px;
        }

        .gallery-subtitle {
          color: var(--muted);
          font-size: 11px;
          line-height: 1.5;
          margin: 0;
        }

        .gallery-slider {
          position: relative;
          width: 100%;
          overflow: hidden;
          border-radius: 16px;
          background: #f7ecde;

          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
        }

        .gallery-track {
          display: flex;
          width: 100%;

          transition: transform 650ms cubic-bezier(0.22, 1, 0.36, 1);

          will-change: transform;
        }

        .gallery-slide {
          flex: 0 0 100%;
          width: 100%;
          min-width: 100%;
          box-sizing: border-box;
        }

        .gallery-image-frame {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 3;
          min-height: 210px;
          max-height: 290px;

          overflow: hidden;
          border-radius: 16px;

          background: linear-gradient(145deg, #f9eedc, #fffdf9);

          border: 1px solid #ead4b7;
        }

        .gallery-real-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 7px;
          box-sizing: border-box;
          user-select: none;
          -webkit-user-drag: none;
        }

        .gallery-placeholder-frame {
          display: grid;
          place-items: center;
        }

        .gallery-placeholder-inner {
          width: calc(100% - 28px);
          height: calc(100% - 28px);
          box-sizing: border-box;

          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 7px;

          border: 2px dashed #e2be82;
          border-radius: 13px;
          padding: 12px;
          text-align: center;
        }

        .gallery-placeholder-icon {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          display: grid;
          place-items: center;

          color: var(--brand);
          background: #ffffff;
          border: 1px solid #ebd4b0;

          box-shadow: 0 6px 11px rgba(74, 7, 13, 0.1);

          animation: placeholderPulse 2.4s ease-in-out infinite;
        }

        @keyframes placeholderPulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.08);
          }
        }

        .gallery-placeholder-title {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 15px;
          font-weight: 700;
          color: var(--brand-dark);
          margin: 0;
        }

        .gallery-placeholder-hint {
          font-size: 10px;
          color: #8c6b63;
          margin: 0;
          line-height: 1.45;
        }

        .gallery-arrow {
          position: absolute;
          z-index: 2;
          top: 50%;
          transform: translateY(-50%);

          width: 34px;
          height: 34px;
          border-radius: 50%;

          display: grid;
          place-items: center;

          background: linear-gradient(180deg, #ffffff 0%, #faefde 100%);
          color: var(--brand-dark);
          border: 1px solid rgba(255, 255, 255, 0.94);

          box-shadow:
            0 5px 12px rgba(74, 7, 13, 0.16),
            inset 0 1.5px 2px rgba(255, 255, 255, 0.98);

          cursor: pointer;

          transition:
            background 0.18s ease,
            transform 0.18s ease,
            box-shadow 0.18s ease;

          -webkit-tap-highlight-color: transparent;
        }

        .gallery-arrow-left {
          left: 9px;
        }

        .gallery-arrow-right {
          right: 9px;
        }

        .gallery-arrow:hover {
          background: var(--brand);
          color: #fff6e2;
        }

        .gallery-arrow:active {
          transform: translateY(-50%) scale(0.91);
        }

        .gallery-bottom-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 13px;
          min-height: 12px;
        }

        .gallery-dots {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 5px;
        }

        .gallery-dot {
          appearance: none;
          -webkit-appearance: none;

          width: 7px;
          height: 7px;
          min-width: 7px;

          padding: 0;
          border: 0;
          border-radius: 20px;

          background: #e3ccb0;
          cursor: pointer;

          transition:
            width 350ms ease,
            background 250ms ease;
        }

        .gallery-dot.active {
          width: 22px;
          background: var(--brand);
        }

        .gallery-counter {
          color: var(--muted);
          font-size: 10px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
        }

        .gallery-counter-divider {
          color: #c9912b;
          padding: 0 2px;
        }

        /* =========================================
           MAP CARD
           ========================================= */

        .embedded-map-card {
          width: 100%;
          border-radius: 23px;
          padding: 16px;
          box-sizing: border-box;
          margin-bottom: 14px;
          text-align: left;
          overflow: hidden;
        }

        .map-card-header-link {
          text-decoration: none;
        }

        .map-card-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;

          font-family: "Outfit", sans-serif;
          font-size: 12px;
          font-weight: 700;
          color: var(--brand-dark);

          margin-bottom: 10px;
        }

        .map-iframe-container {
          width: 100%;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid #ead4b7;
          margin-bottom: 10px;
        }

        .map-directions-link {
          position: relative;
          overflow: hidden;
          font-size: 11px;
          font-weight: 700;
          color: #820e17;
          background: linear-gradient(180deg, #ffffff 0%, #faefde 100%);
          border: 1px solid #e2c28d;
          border-radius: 12px;
          padding: 11px;
          text-decoration: none;
          display: block;
          text-align: center;
          box-shadow:
            0 5px 10px rgba(74, 7, 13, 0.12),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98);
          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease;
        }

        .map-directions-link:hover {
          transform: translateY(-1.5px);
          box-shadow:
            0 7px 14px rgba(74, 7, 13, 0.16),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98);
        }

        .map-directions-link:active {
          transform: translateY(1.5px);
        }

        .address-highlight-box {
          background: #fbf1e3;
          border-radius: 13px;
          padding: 12px;
          margin-bottom: 10px;
          border: 1px solid #eed9c0;
        }

        .agency-clean-address {
          font-size: 11px;
          color: var(--ink);
          margin: 0;
          line-height: 1.6;
          text-align: center;
        }

        /* =========================================
           MINI FOOTER
           ========================================= */

        .mini-footer {
          width: 100%;
          display: flex;
          justify-content: center;
          margin-top: 2px;
        }

        .mini-footer-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 4px;

          padding: 6px 12px;

          border: 1px solid rgba(255, 224, 150, 0.45);
          border-radius: 999px;
          background: rgba(255, 253, 249, 0.95);

          font-size: 9px;
          color: var(--muted);
          line-height: 1.4;
        }

        .mini-footer-pill strong {
          color: var(--brand-dark);
          font-weight: 800;
        }

        .mini-footer-dot {
          color: var(--gold);
        }

        .mini-footer-pill a {
          color: var(--brand);
          font-weight: 800;
          text-decoration: none;
        }

        /* =========================================
           RESPONSIVE + ACCESSIBILITY
           ========================================= */

        @media (max-width: 360px) {
          .soft-luxury-viewport {
            padding: 10px 11px 24px;
          }

          .cafe-gallery-section {
            padding: 14px 10px 12px;
          }

          .gallery-title {
            font-size: 19px;
          }

          .gallery-image-frame {
            min-height: 190px;
          }

          .gallery-arrow {
            width: 30px;
            height: 30px;
          }

          .icon-disc {
            width: 44px;
            height: 44px;
          }

          .icon-tag {
            font-size: 9px;
          }
        }

        button,
        a {
          -webkit-tap-highlight-color: transparent;
        }

        button:focus-visible,
        a:focus-visible {
          outline: 3px solid #e6c073;
          outline-offset: 3px;
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </main>
  );
}
