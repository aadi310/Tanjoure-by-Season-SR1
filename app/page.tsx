"use client"
import { useState, useEffect, useRef } from "react"
import type React from "react"

import Image from "next/image"
import { Cormorant_Garamond, Jost } from "next/font/google"
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import {
  ChevronRight,
  ChevronLeft,
  Star,
  Download,
  Mail,
  Phone,
  Instagram,
  MapPin,
  Gift,
  Copy,
  Check,
  Navigation,
  MessageCircle,
  History,
  ShoppingBag,
  X,
  Crown,
  Lock,
} from "lucide-react"

/* ------------------------------------------------------------------ */
/*  OPTION A: "ROYAL VIOLET"                                           */
/*  The receipt lives on the logo's violet. The bill itself is an      */
/*  ivory paper slip with scalloped edges, like a boutique bill book.  */
/*  On desktop the receipt floats as a card on a neutral stone page.   */
/* ------------------------------------------------------------------ */
const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
})
const body = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-body",
})
const DISPLAY: React.CSSProperties = { fontFamily: "var(--font-display), Georgia, serif" }

/* ------------------------------------------------------------------ */
/*  BRAND TOKENS (picked from the logo: violet ground, gold medallion) */
/*  Please confirm the exact hex values with the brand.                 */
/* ------------------------------------------------------------------ */
const VIOLET = "#33075A" // receipt ground (also used for coupon notches)
const PAPER = "#FBF8F1" // ivory cards and slip
const PAGE_BG = "linear-gradient(180deg,#EFEAE3 0%,#E3DCD3 100%)" // neutral page behind the receipt (visible on desktop)
const GOLD_FOIL = "linear-gradient(135deg,#F3E2B0 0%,#D8B15C 40%,#B8893A 65%,#EBD39A 100%)"
const HERO_GLOW = "radial-gradient(90% 100% at 50% 0%, #5A1796 0%, rgba(51,7,90,0) 100%)"
const MEMBER_BG = "linear-gradient(145deg,#4B0E7C 0%,#2A0548 100%)"

/* Logo and banners live in public/images. File names are case sensitive on Vercel: tanjoure.png */
const LOGO_SRC = "/images/tanjoure.png"

/* Banner creatives: 1200 x 600 px (2:1). Banners link to Instagram only (the brand has no website). */
const BANNER_W = 1200
const BANNER_H = 600

/* Name follows the logo medallion and the Instagram handle ("Tanjoure"). Change here if the brand prefers another spelling. */
const STORE = {
  name: "Tanjoure by Season",
  gstin: "07XXXXXXXXXX1Z5", // replace with the store's real GSTIN
  addressLines: ["8 (Upper Ground Floor), Main Road", "Opposite AGCR Enclave, Shanti Vihar", "Delhi - 110092"],
  hours: "Mon, Wed to Sun · 10:30 AM to 8:30 PM · Closed on Tuesdays",
  phone: "", // add the store number (e.g. "+911100000000") to show the Call button
  phoneLabel: "",
}

const BRAND = {
  handle: "@tanjourebyseason",
  instagram: "https://www.instagram.com/tanjourebyseason/",
  dm: "https://ig.me/m/tanjourebyseason",
  maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    "Tanjoure by Season, 8 Main Road, Opposite AGCR Enclave, Shanti Vihar, Delhi 110092",
  )}`,
}

const BANNERS = [
  { src: "/images/banner-1.png", alt: "Wedding season edit: bridal and sangeet outfits" },
  { src: "/images/banner-2.png", alt: "New festive suits and kurti sets" },
  { src: "/images/banner-3.png", alt: "Indo-Western co-ord sets" },
]

/* ------------------------------------------------------------------ */
/*  COUPONS (swipe through them) and LOYALTY                           */
/* ------------------------------------------------------------------ */
const COUPONS = [
  { code: "TANJOURE500", amount: "₹500", sub: "off", title: "A little something for next time", text: "off your next bill above ₹5,000", valid: "Valid till 31-01-2027" },
  { code: "FESTIVE10", amount: "10%", sub: "off", title: "Festive suits and kurti sets", text: "off on festive suits and kurti sets, min. bill ₹3,000", valid: "Valid till 28-02-2027" },
  { code: "BRIDAL1000", amount: "₹1,000", sub: "off", title: "Bridal and sangeet wear", text: "off on bridal and sangeet outfits above ₹15,000", valid: "Valid till 31-03-2027" },
  { code: "SAREEFALL", amount: "Free", sub: "fall & pico", title: "On your next saree", text: "Free fall and pico with any saree you buy", valid: "Valid till 31-01-2027" },
]

const PROGRAM = "Season Circle"
const POINT_RATE = 100 // ₹ spent for 1 point (and 100 points = ₹100 off)
const WELCOME_BONUS = 50
const REWARDS = [
  { at: 200, label: "₹200 off" },
  { at: 500, label: "₹500 off" },
  { at: 1000, label: "₹1,000 off + styling session" },
]
const TIERS = [
  { name: "Silver", from: 0 },
  { name: "Gold", from: 500 },
  { name: "Royal", from: 1000 },
]
const pointsFor = (total: number) => Math.floor(total / POINT_RATE)

/* Consent shown under the loyalty form. Wording follows the Levi's form; have the brand confirm it.
   If you remove the Birthday field from the form, also remove "and Date of Birth" here. */
const CONSENT_TEXT = `By proceeding, I confirm that the Name, Email ID, Mobile Number and Date of Birth provided by me are accurate. I consent to ${STORE.name} collecting and processing this information for the purpose of maintaining/updating my customer information and providing my digital receipt.`

/* ------------------------------------------------------------------ */
/*  HELPERS                                                            */
/* ------------------------------------------------------------------ */
const r2 = (n: number) => Math.round(n * 100) / 100
const fmt = (n: number) =>
  `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const fmt0 = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`

const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven",
  "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
]
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"]
const two = (n: number) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ""))
const three = (n: number) =>
  (n >= 100 ? `${ONES[Math.floor(n / 100)]} Hundred${n % 100 ? " " : ""}` : "") + (n % 100 ? two(n % 100) : "")

function inrWords(amount: number) {
  const rupees = Math.floor(amount)
  const paise = Math.round((amount - rupees) * 100)
  const crore = Math.floor(rupees / 10000000)
  const lakh = Math.floor(rupees / 100000) % 100
  const thousand = Math.floor(rupees / 1000) % 100
  const rest = rupees % 1000
  const parts = [
    crore ? `${three(crore)} Crore` : "",
    lakh ? `${two(lakh)} Lakh` : "",
    thousand ? `${two(thousand)} Thousand` : "",
    rest ? three(rest) : "",
  ].filter(Boolean)
  const rupeeText = `${parts.join(" ") || "Zero"} Rupees`
  return paise ? `${rupeeText} and ${two(paise)} Paise Only` : `${rupeeText} Only`
}

/* Store open / closed, in IST. Closed on Tuesdays. */
const OPEN_MIN = 10 * 60 + 30
const CLOSE_MIN = 20 * 60 + 30
function getStoreStatus() {
  const ist = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }))
  const day = ist.getDay()
  const mins = ist.getHours() * 60 + ist.getMinutes()
  if (day === 2) return { open: false, text: "Closed on Tuesdays. Opens tomorrow at 10:30 AM" }
  if (mins >= OPEN_MIN && mins < CLOSE_MIN) return { open: true, text: "Open now. Closes at 8:30 PM" }
  if (mins < OPEN_MIN) return { open: false, text: "Opens today at 10:30 AM" }
  return { open: false, text: `Closed now. Opens ${(day + 1) % 7 === 2 ? "Wednesday" : "tomorrow"} at 10:30 AM` }
}

/* ------------------------------------------------------------------ */
/*  DATA (sample). SKUs and prices are illustrative, not the brand's.  */
/*  GST: 5% up to ₹2,500 per piece, 18% above. Confirm with their CA.  */
/* ------------------------------------------------------------------ */
type RawItem = {
  id: number
  name: string
  category: string
  colour: string
  size: string
  sku: string
  hsn: string
  price: number // MRP inclusive of GST
  qty: number
}
type RawReceipt = {
  id: string
  date: string
  time: string
  associate: string
  payment: string
  items: RawItem[]
}
type ReceiptId = "current" | "hist1" | "hist2"
const RECEIPT_IDS: ReceiptId[] = ["current", "hist1", "hist2"]

const RAW_RECEIPTS: Record<ReceiptId, RawReceipt> = {
  current: {
    id: "TBS-261212-0142",
    date: "12-12-2026",
    time: "17:42:08",
    associate: "Kavita",
    payment: "PhonePe · UPI",
    items: [
      { id: 0, name: "Banarasi Silk Saree", category: "Saree", colour: "Wine with gold zari", size: "Free size", sku: "TBS-SR-0412", hsn: "5007", price: 8990, qty: 1 },
      { id: 1, name: "Chikankari Kurti Set", category: "Kurti set", colour: "Ivory", size: "M", sku: "TBS-KS-1187", hsn: "6204", price: 3490, qty: 1 },
      { id: 2, name: "Straight Cotton Suit", category: "Suit set", colour: "Mustard", size: "L", sku: "TBS-SU-0733", hsn: "6204", price: 2190, qty: 1 },
    ],
  },
  hist1: {
    id: "TBS-261103-0088",
    date: "03-11-2026",
    time: "14:18:55",
    associate: "Kavita",
    payment: "Visa •••• 4532",
    items: [
      { id: 0, name: "Anarkali Festive Suit", category: "Suit set", colour: "Emerald green", size: "M", sku: "TBS-SU-0801", hsn: "6204", price: 4990, qty: 1 },
      { id: 1, name: "Zari Border Dupatta", category: "Dupatta", colour: "Wine", size: "Free size", sku: "TBS-DU-0156", hsn: "6214", price: 1290, qty: 1 },
    ],
  },
  hist2: {
    id: "TBS-260918-0031",
    date: "18-09-2026",
    time: "12:05:30",
    associate: "Pooja",
    payment: "Cash",
    items: [
      { id: 0, name: "Block Print Cotton Kurti", category: "Kurti", colour: "Indigo", size: "M", sku: "TBS-KU-0290", hsn: "6206", price: 1490, qty: 1 },
      { id: 1, name: "Mirror Work Co-ord Set", category: "Co-ord set", colour: "Sage", size: "S", sku: "TBS-CO-0455", hsn: "6204", price: 3290, qty: 1 },
    ],
  },
}

const gstRateFor = (price: number) => (price <= 2500 ? 5 : 18)

function buildReceipt(raw: RawReceipt) {
  const items = raw.items.map((it) => {
    const rate = gstRateFor(it.price)
    const line = it.price * it.qty
    const base = r2(line / (1 + rate / 100))
    return { ...it, rate, line, base, gst: r2(line - base) }
  })
  const total = items.reduce((s, i) => s + i.line, 0)
  const subtotal = r2(items.reduce((s, i) => s + i.base, 0))
  const slabs = Array.from(new Set(items.map((i) => i.rate)))
    .sort((a, b) => a - b)
    .map((rate) => {
      const gst = r2(items.filter((i) => i.rate === rate).reduce((s, i) => s + i.gst, 0))
      const cgst = r2(gst / 2)
      return { rate, cgst, sgst: r2(gst - cgst) }
    })
  return { ...raw, items, total, subtotal, slabs }
}
type Receipt = ReturnType<typeof buildReceipt>

const RECEIPTS: Record<ReceiptId, Receipt> = {
  current: buildReceipt(RAW_RECEIPTS.current),
  hist1: buildReceipt(RAW_RECEIPTS.hist1),
  hist2: buildReceipt(RAW_RECEIPTS.hist2),
}

/* points already earned across the customer's sample orders */
const PAST_POINTS = RECEIPT_IDS.reduce((s, id) => s + pointsFor(RECEIPTS[id].total), 0)

const TERMS = [
  "Prices are inclusive of applicable GST.",
  "Exchange and alterations are as per store policy. Please carry this receipt.",
  "Embroidered, zari and silk pieces are best dry cleaned.",
  "Coupons are valid once, on a single bill, at the store only.",
  `${PROGRAM} points are earned on the amount paid and can be redeemed at the billing counter.`,
]

/* ------------------------------------------------------------------ */
/*  SMALL PIECES                                                       */
/* ------------------------------------------------------------------ */
function GoldText({ children, className = "", style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <span
      className={className}
      style={{ ...style, backgroundImage: GOLD_FOIL, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}
    >
      {children}
    </span>
  )
}

/* Scalloped edge for the paper slip */
function Scallop({ position }: { position: "top" | "bottom" }) {
  const y = position === "top" ? "0" : "12px"
  return (
    <div
      aria-hidden="true"
      className="h-3 w-full"
      style={{ background: `radial-gradient(circle at 8px ${y}, transparent 7px, ${PAPER} 7.5px) 0 0 / 16px 12px repeat-x` }}
    />
  )
}

/* Paid seal echoing the logo medallion: the name runs around the ring, a four-petal flower in the centre */
function PaidSeal({ size = 84 }: { size?: number }) {
  const petals = [0, 45, 90, 135]
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="shrink-0" style={{ transform: "rotate(-8deg)" }} role="img" aria-label="Paid">
      <defs>
        <linearGradient id="tbsSeal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F3E2B0" />
          <stop offset="50%" stopColor="#D8B15C" />
          <stop offset="100%" stopColor="#EBD39A" />
        </linearGradient>
        <path id="tbsRing" d="M 50,50 m -37,0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0" fill="none" />
      </defs>
      <circle cx="50" cy="50" r="48" fill="rgba(20,2,40,0.45)" />
      <circle cx="50" cy="50" r="47" fill="none" stroke="url(#tbsSeal)" strokeWidth="1.2" />
      <circle cx="50" cy="50" r="28" fill="none" stroke="url(#tbsSeal)" strokeWidth="0.9" />
      <text fontSize="7" fontWeight="500" fill="#EBD39A" style={{ fontFamily: "var(--font-body)" }}>
        <textPath href="#tbsRing" textLength="228" lengthAdjust="spacing">TANJOURE · BY SEASON · TANJOURE · BY SEASON ·</textPath>
      </text>
      <g transform="translate(50 40)" fill="none" stroke="url(#tbsSeal)" strokeWidth="1">
        {petals.map((a) => (
          <ellipse key={a} cx="0" cy="0" rx="4" ry="11" transform={`rotate(${a})`} />
        ))}
      </g>
      <text x="50" y="68" fontSize="9.5" fontWeight="600" fill="url(#tbsSeal)" textAnchor="middle" letterSpacing="2" style={{ fontFamily: "var(--font-body)" }}>
        PAID
      </text>
    </svg>
  )
}

function Dashed() {
  return <div className="border-t border-dashed border-[#C99A3B]/55" />
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */
export default function Home() {
  const customerName = "Riya"

  const [currentId, setCurrentId] = useState<ReceiptId>("current")
  const [showHistory, setShowHistory] = useState(false)
  const [expanded, setExpanded] = useState<number[]>([])
  const [rating, setRating] = useState(0)
  const [tags, setTags] = useState<string[]>([])
  const [feedbackDone, setFeedbackDone] = useState(false)
  const [showTerms, setShowTerms] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [status, setStatus] = useState<{ open: boolean; text: string } | null>(null)
  const [promoApi, setPromoApi] = useState<CarouselApi>()
  const [promoSlide, setPromoSlide] = useState(0)

  const couponRef = useRef<HTMLDivElement>(null)
  const [couponIdx, setCouponIdx] = useState(0)

  const [member, setMember] = useState({ name: customerName, mobile: "", email: "", dob: "" })
  const [consent, setConsent] = useState(false)
  const [joined, setJoined] = useState(false)

  const receipt = RECEIPTS[currentId]
  const itemCount = receipt.items.reduce((s, i) => s + i.qty, 0)

  /* loyalty maths */
  const earnedHere = pointsFor(receipt.total)
  const balance = PAST_POINTS + (joined ? WELCOME_BONUS : 0)
  const nextReward = REWARDS.find((r) => r.at > balance)
  const tier = [...TIERS].reverse().find((t) => balance >= t.from)?.name ?? "Silver"
  const progress = nextReward ? Math.min(100, Math.round((balance / nextReward.at) * 100)) : 100

  useEffect(() => {
    setStatus(getStoreStatus())
    const id = setInterval(() => setStatus(getStoreStatus()), 60000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!promoApi) return
    const id = setInterval(() => promoApi.scrollNext(), 4500)
    const onSelect = () => setPromoSlide(promoApi.selectedScrollSnap())
    promoApi.on("select", onSelect)
    return () => {
      clearInterval(id)
      promoApi.off("select", onSelect)
    }
  }, [promoApi])

  /* collapse opened pieces when switching receipts */
  useEffect(() => {
    setExpanded([])
  }, [currentId])

  /* close the orders modal with Escape */
  useEffect(() => {
    if (!showHistory) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowHistory(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [showHistory])

  /* auto-height for WordPress / iframe embedding */
  useEffect(() => {
    const postHeight = () => {
      const marker = document.getElementById("height-marker")
      if (marker && window.parent) {
        const rect = marker.getBoundingClientRect()
        window.parent.postMessage({ frameHeight: Math.ceil(rect.top + rect.height + window.scrollY) }, "*")
      }
    }
    postHeight()
    const ro = new ResizeObserver(postHeight)
    ro.observe(document.body)
    window.addEventListener("resize", postHeight)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", postHeight)
    }
  }, [])

  const showToast = (m: string) => {
    setToast(m)
    setTimeout(() => setToast(null), 2400)
  }
  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      showToast(`${code} copied`)
    } catch {
      showToast("Press and hold to copy the code")
    }
  }
  const toggle = (id: number) => setExpanded((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  const openLink = (url: string) => window.open(url, "_blank", "noopener,noreferrer")

  const openReceipt = (id: ReceiptId) => {
    setCurrentId(id)
    setShowHistory(false)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  /* coupon scroller */
  const couponStep = () => {
    const first = couponRef.current?.firstElementChild as HTMLElement | null
    return first ? first.offsetWidth + 12 : 280
  }
  const scrollCoupons = (dir: 1 | -1) => couponRef.current?.scrollBy({ left: dir * couponStep(), behavior: "smooth" })
  const onCouponScroll = () => {
    const el = couponRef.current
    if (!el) return
    setCouponIdx(Math.min(COUPONS.length - 1, Math.max(0, Math.round(el.scrollLeft / couponStep()))))
  }

  const handleJoin = () => {
    const mobile = member.mobile.replace(/\D/g, "")
    if (!member.name.trim()) return showToast("Please add your name")
    if (!/^[6-9]\d{9}$/.test(mobile)) return showToast("Enter a valid 10-digit mobile number")
    if (member.email.trim() && !/^\S+@\S+\.\S+$/.test(member.email.trim())) return showToast("Please check your email address")
    if (!consent) return showToast("Please tick the consent box to continue")
    setJoined(true)
  }

  const handleEmail = () =>
    window.open(`mailto:?subject=${encodeURIComponent("Your Tanjoure by Season receipt")}&body=${encodeURIComponent(`Receipt no. ${receipt.id}`)}`)

  const handleDownload = () => {
    const rows = receipt.items
      .map(
        (it) => `<tr>
<td><div class="n">${it.name}</div><div class="m">${it.category} · ${it.colour} · Size ${it.size}<br>SKU ${it.sku} · HSN ${it.hsn}</div></td>
<td class="c">${it.qty}</td><td class="r">${fmt(it.base)}</td><td class="r">${it.rate}%</td><td class="r">${fmt(it.gst)}</td><td class="r"><b>${fmt(it.line)}</b></td></tr>`,
      )
      .join("")
    const taxRows = receipt.slabs
      .map((s) => `<div><span>CGST ${s.rate / 2}%</span><span>${fmt(s.cgst)}</span></div><div><span>SGST ${s.rate / 2}%</span><span>${fmt(s.sgst)}</span></div>`)
      .join("")
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Tax Invoice ${receipt.id}</title>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Jost',sans-serif;font-size:13px;color:#25123A;width:800px;margin:0 auto;padding:32px;background:#fff}
.head{text-align:center;padding:22px 0 16px;background:#33075A;border-bottom:3px solid #D8B15C;margin-bottom:22px}
.head p{font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#EBD39A;margin-top:10px}
.meta{display:flex;justify-content:space-between;line-height:1.8;font-size:12px;margin-bottom:20px}.meta .r{text-align:right}
table{width:100%;border-collapse:collapse;margin-bottom:20px}
th{background:#33075A;color:#EBD39A;font-weight:500;font-size:10px;letter-spacing:1px;text-transform:uppercase;padding:10px 8px;text-align:left}
th.c,td.c{text-align:center}th.r,td.r{text-align:right}
td{padding:12px 8px;border-bottom:1px solid #E8DEC9;vertical-align:top;font-size:12px}
.n{font-weight:500;font-size:13px}.m{font-size:10.5px;color:#7A6B8A;margin-top:4px;line-height:1.7}
.t{margin-left:auto;width:290px}.t div{display:flex;justify-content:space-between;margin-bottom:7px;font-size:12px;color:#5b4a6b}
.t .g{font-size:17px;font-weight:600;color:#33075A;border-top:1px solid #D8B15C;padding-top:10px;margin-top:10px}
.w{margin-top:12px;font-size:11px;color:#5b4a6b}
.f{text-align:center;margin-top:30px;padding-top:18px;border-top:1px dashed #D8B15C;font-size:11px;color:#7A6B8A;line-height:1.9}
@media print{body{-webkit-print-color-adjust:exact;width:100%;padding:0}}
</style></head><body>
<div class="head"><img src="${window.location.origin}${LOGO_SRC}" alt="${STORE.name}" style="height:58px;width:auto"><p>Tax Invoice</p></div>
<div class="meta">
<div><b>${STORE.name}</b><br>${STORE.addressLines.join(", ")}<br>GSTIN: ${STORE.gstin}<br>Styled by ${receipt.associate}</div>
<div class="r">Receipt no. <b>${receipt.id}</b><br>${receipt.date} · ${receipt.time}<br>Paid via ${receipt.payment}</div></div>
<table><thead><tr><th>Piece</th><th class="c">Qty</th><th class="r">Taxable</th><th class="r">GST</th><th class="r">Tax</th><th class="r">Amount</th></tr></thead><tbody>${rows}</tbody></table>
<div class="t"><div><span>Subtotal (excl. GST)</span><span>${fmt(receipt.subtotal)}</span></div>${taxRows}<div class="g"><span>Total paid</span><span>${fmt(receipt.total)}</span></div></div>
<p class="w">Amount in words: ${inrWords(receipt.total)}</p>
<div class="f"><b>${STORE.name}</b> · ${BRAND.handle}<br>Open Mon, Wed to Sun, 10:30 AM to 8:30 PM · Closed on Tuesdays<br>Powered by RDEP Smart Receipts</div>
</body></html>`
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }))
    const a = document.createElement("a")
    a.href = url
    a.download = `Tanjoure_Receipt_${receipt.id}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const historyList = RECEIPT_IDS.map((id) => ({
    id,
    date: RECEIPTS[id].date,
    pieces: RECEIPTS[id].items.reduce((s, i) => s + i.qty, 0),
    amount: RECEIPTS[id].total,
  }))

  const feedbackTags =
    rating >= 4
      ? ["Styling help", "Fabric and finish", "Collection", "Trial and fit"]
      : ["Fit and sizing", "Waiting time", "Availability", "Billing"]

  /* 16px inputs stop iPhones from zooming in when a field is tapped */
  const inputCls =
    "mt-1 w-full appearance-none rounded-xl border border-[#E3D8C3] bg-white px-3.5 py-2.5 text-base text-[#25123A] outline-none placeholder:text-[#B9AFC4] focus:border-[#33075A] focus:ring-1 focus:ring-[#33075A]"

  return (
    <div
      className={`${display.variable} ${body.variable} flex min-h-screen justify-center md:items-start md:px-6 md:py-10`}
      style={{ background: PAGE_BG }}
    >
      <div
        id="receipt-root"
        className="relative mx-auto w-full max-w-md overflow-hidden text-[#FBF8F1] md:rounded-[36px] md:shadow-[0_40px_90px_-30px_rgba(51,7,90,0.6)] md:ring-1 md:ring-[#D8B15C]/30"
        style={{ background: VIOLET, fontFamily: "var(--font-body), system-ui, sans-serif" }}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px]" style={{ background: HERO_GLOW }} />

        <div className="relative flex flex-col gap-5">
          {/* ============ HERO ============ */}
          <section className="px-6 pt-9 text-center">
            <Image src={LOGO_SRC} alt={STORE.name} width={480} height={300} priority className="mx-auto h-[88px] w-auto" />

            {currentId !== "current" && (
              <div className="mt-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#D8B15C]/50 bg-black/20 py-1 pl-3.5 pr-1 text-[12.5px] text-[#EBD39A]">
                  Past order · {receipt.date}
                  <button
                    type="button"
                    onClick={() => setCurrentId("current")}
                    className="rounded-full px-3 py-1 text-[12px] font-semibold text-[#33075A]"
                    style={{ backgroundImage: GOLD_FOIL }}
                  >
                    Latest
                  </button>
                </div>
              </div>
            )}

            <p className="mt-5 text-[15px] font-light text-[#FBF8F1]/80">Thank you for shopping with us</p>
            <div style={DISPLAY} className="mt-0.5 text-[36px] font-medium leading-tight">
              {customerName}
            </div>
            <div className="mt-5 flex items-center justify-center gap-5">
              <div className="text-left">
                <div className="text-[14px] text-[#EBD39A]/85">Amount paid</div>
                <GoldText className="block text-[58px] font-medium leading-[0.95]" style={DISPLAY}>
                  {fmt0(receipt.total)}
                </GoldText>
                <div className="mt-2 text-[13px] text-white/60">
                  Inclusive of GST · {itemCount} {itemCount === 1 ? "piece" : "pieces"}
                </div>
              </div>
              <PaidSeal size={92} />
            </div>
          </section>

          {/* ============ PAPER SLIP ============ */}
          <div className="mx-3 text-[#25123A]">
            <Scallop position="top" />
            <div className="px-5 pb-1 pt-3" style={{ background: PAPER }}>
              <div className="flex items-start justify-between gap-4">
                <dl className="min-w-0 flex-1 space-y-2 text-[13.5px]">
                  {[
                    ["Receipt no.", receipt.id],
                    ["Date", `${receipt.date} · ${receipt.time}`],
                    ["Styled by", receipt.associate],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-baseline justify-between gap-3">
                      <dt className="text-[12.5px] text-[#7A6B8A]">{k}</dt>
                      <dd className="truncate text-right font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="shrink-0 rounded-lg border border-[#E8DEC9] bg-white p-1.5">
                  <Image src="/images/design-mode/800px-QR_code_for_mobile_English_Wikipedia.svg.png" alt="Receipt QR code" width={56} height={56} />
                </div>
              </div>

              <div className="my-4">
                <Dashed />
              </div>

              {/* pieces */}
              <div className="divide-y divide-[#EFE6D3]">
                {receipt.items.map((item) => {
                  const open = expanded.includes(item.id)
                  return (
                    <div key={item.id} className="py-3.5">
                      <button type="button" onClick={() => toggle(item.id)} aria-expanded={open} className="flex w-full items-start gap-3 text-left">
                        <div className="min-w-0 flex-1">
                          <div style={DISPLAY} className="text-[22px] font-semibold leading-tight text-[#33075A]">
                            {item.name}
                          </div>
                          <div className="mt-1 text-[13px] text-[#7A6B8A]">
                            {item.category} · {item.colour} · Size {item.size}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-[16px] font-semibold">{fmt0(item.line)}</div>
                          {item.qty > 1 && <div className="text-[12px] text-[#7A6B8A]">Qty {item.qty}</div>}
                        </div>
                        <ChevronRight className={`mt-1.5 h-4 w-4 shrink-0 text-[#B8893A] transition-transform duration-200 ${open ? "rotate-90" : ""}`} />
                      </button>
                      {open && (
                        <div className="mt-3 grid grid-cols-4 gap-2 rounded-xl bg-[#F4ECDA]/70 px-3 py-3 text-[12.5px]">
                          {[
                            ["SKU", item.sku],
                            ["HSN", item.hsn],
                            ["Taxable", fmt(item.base)],
                            [`GST ${item.rate}%`, fmt(item.gst)],
                          ].map(([k, v]) => (
                            <div key={k} className="min-w-0">
                              <div className="text-[10.5px] text-[#7A6B8A]">{k}</div>
                              <div className="mt-0.5 truncate font-medium">{v}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              <Dashed />

              {/* totals */}
              <div className="mt-4 space-y-2.5 text-[14px]">
                {[
                  ["Subtotal (excl. GST)", fmt(receipt.subtotal)],
                  ...receipt.slabs.flatMap((s) => [
                    [`CGST @ ${s.rate / 2}%`, fmt(s.cgst)],
                    [`SGST @ ${s.rate / 2}%`, fmt(s.sgst)],
                  ]),
                ].map(([k, v]) => (
                  <div key={k} className="flex items-baseline gap-2">
                    <span className="text-[#5B4A6B]">{k}</span>
                    <span className="flex-1 -translate-y-[3px] border-b border-dotted border-[#D9C79B]" />
                    <span className="font-medium">{v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-baseline justify-between rounded-xl px-4 py-3.5" style={{ background: VIOLET }}>
                <span className="text-[15px] font-medium text-[#EBD39A]">Total paid</span>
                <GoldText className="text-[34px] font-semibold leading-none" style={DISPLAY}>
                  {fmt(receipt.total)}
                </GoldText>
              </div>
              <p className="mt-3 text-center text-[12px] leading-relaxed text-[#7A6B8A]">{inrWords(receipt.total)}</p>
              <p className="mb-3 mt-1 text-center text-[13px] text-[#5B4A6B]">Paid via {receipt.payment}</p>
            </div>
            <Scallop position="bottom" />
          </div>

          {/* ============ ACTIONS ============ */}
          <div className="mx-3 grid grid-cols-3 gap-2.5">
            {[
              { label: "Orders", Icon: History, onClick: () => setShowHistory(true) },
              { label: "Email", Icon: Mail, onClick: handleEmail },
              { label: "Invoice", Icon: Download, onClick: handleDownload },
            ].map(({ label, Icon, onClick }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                className="flex h-12 items-center justify-center gap-2 rounded-full border border-[#D8B15C]/60 text-[14px] font-medium text-[#EBD39A] transition active:scale-[0.98] active:bg-white/5"
              >
                <Icon className="h-[18px] w-[18px]" /> {label}
              </button>
            ))}
          </div>

          {/* ============ FEEDBACK (ivory card) ============ */}
          <section className="mx-3 rounded-[26px] p-5 text-center text-[#25123A]" style={{ background: PAPER }}>
            {feedbackDone ? (
              <div className="py-1">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full" style={{ background: VIOLET }}>
                  <Check className="h-5 w-5 text-[#EBD39A]" />
                </div>
                <div style={DISPLAY} className="mt-3 text-[26px] font-semibold text-[#33075A]">Thank you for telling us</div>
                {rating >= 4 && (
                  <button
                    type="button"
                    onClick={() => openLink(BRAND.instagram)}
                    className="mx-auto mt-3 inline-flex items-center gap-2 rounded-full border border-[#B8893A]/60 bg-[#F4ECDA]/70 px-4 py-2.5 text-[13.5px] font-medium text-[#33075A]"
                  >
                    <Instagram className="h-4 w-4" /> Tag us {BRAND.handle}
                  </button>
                )}
              </div>
            ) : (
              <>
                <div style={DISPLAY} className="text-[26px] font-semibold text-[#33075A]">How was your visit?</div>
                <div className="mt-3 flex justify-center gap-2.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-label={`${s} star`}
                      onClick={() => {
                        setRating(s)
                        setTags([])
                      }}
                      className="transition-transform active:scale-90"
                    >
                      <Star className={`h-9 w-9 ${s <= rating ? "fill-[#D8B15C] text-[#D8B15C]" : "text-[#D9CFE3]"}`} />
                    </button>
                  ))}
                </div>
                {rating > 0 && (
                  <>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {feedbackTags.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTags((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]))}
                          className={`rounded-full border px-3.5 py-2 text-[13px] transition ${
                            tags.includes(t) ? "border-[#33075A] bg-[#33075A] text-[#FBF8F1]" : "border-[#E3D8C3] bg-white text-[#5B4A6B]"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setFeedbackDone(true)}
                      className="mt-4 h-12 w-full rounded-full text-[14.5px] font-semibold text-[#EBD39A] transition active:scale-[0.98]"
                      style={{ background: VIOLET }}
                    >
                      Send feedback
                    </button>
                  </>
                )}
              </>
            )}
          </section>

          {/* ============ COUPONS (swipe) ============ */}
          <section>
            <div className="mb-3 flex items-end justify-between px-6">
              <div>
                <div className="text-[11.5px] font-medium uppercase tracking-[0.22em] text-[#EBD39A]/85">Your offers</div>
                <div style={DISPLAY} className="text-[26px] font-medium leading-tight">
                  {COUPONS.length} coupons for next time
                </div>
              </div>
              <div className="flex gap-1.5">
                <button type="button" aria-label="Previous coupon" onClick={() => scrollCoupons(-1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D8B15C]/50 text-[#EBD39A] active:bg-white/5">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button type="button" aria-label="Next coupon" onClick={() => scrollCoupons(1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D8B15C]/50 text-[#EBD39A] active:bg-white/5">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              ref={couponRef}
              onScroll={onCouponScroll}
              className="flex snap-x snap-mandatory scroll-pl-3 gap-3 overflow-x-auto px-3 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {COUPONS.map((c) => (
                <div key={c.code} className="relative flex w-[90%] shrink-0 snap-start overflow-hidden rounded-2xl text-[#25123A]" style={{ background: PAPER }}>
                  <div className="flex w-[32%] flex-col items-center justify-center border-r border-dashed border-[#C99A3B]/60 px-1.5 py-4 text-center">
                    <span style={DISPLAY} className="text-[30px] font-semibold leading-none text-[#33075A]">{c.amount}</span>
                    <span className="mt-1 text-[12px] leading-tight text-[#7A6B8A]">{c.sub}</span>
                  </div>
                  <div className="min-w-0 flex-1 p-4">
                    <div className="flex items-center gap-1.5 text-[14px] font-medium text-[#33075A]">
                      <Gift className="h-4 w-4 shrink-0" /> <span className="truncate">{c.title}</span>
                    </div>
                    <p className="mt-1 text-[13px] leading-snug text-[#5B4A6B]">{c.text}</p>
                    <button
                      type="button"
                      onClick={() => copyCode(c.code)}
                      className="mt-3 inline-flex items-center gap-2 rounded-lg border border-dashed border-[#B8893A] bg-[#F4ECDA]/70 px-3 py-1.5"
                    >
                      <span className="text-[14px] font-semibold tracking-[0.1em] text-[#33075A]">{c.code}</span>
                      <Copy className="h-4 w-4 text-[#B8893A]" />
                    </button>
                    <p className="mt-2 text-[11.5px] leading-snug text-[#7A6B8A]">{c.valid}. Show this at the billing counter.</p>
                  </div>
                  <span className="absolute left-[32%] top-0 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: VIOLET }} />
                  <span className="absolute bottom-0 left-[32%] h-4 w-4 -translate-x-1/2 translate-y-1/2 rounded-full" style={{ background: VIOLET }} />
                </div>
              ))}
            </div>

            <div className="mt-3 flex justify-center gap-1.5">
              {COUPONS.map((c, i) => (
                <span key={c.code} className={`h-1.5 rounded-full transition-all duration-300 ${i === couponIdx ? "w-5 bg-[#EBD39A]" : "w-1.5 bg-white/35"}`} />
              ))}
            </div>
          </section>

          {/* ============ LOYALTY: JOIN FORM ============ */}
          <section className="mx-3 rounded-[26px] p-5 text-[#25123A]" style={{ background: PAPER }}>
            {joined ? (
              <div className="py-1 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full" style={{ background: VIOLET }}>
                  <Check className="h-5 w-5 text-[#EBD39A]" />
                </div>
                <div style={DISPLAY} className="mt-3 text-[26px] font-semibold leading-tight text-[#33075A]">
                  Welcome to the {PROGRAM}, {member.name.trim().split(" ")[0]}
                </div>
                <p className="mx-auto mt-2 max-w-[280px] text-[13.5px] leading-relaxed text-[#7A6B8A]">
                  {WELCOME_BONUS} welcome points have been added. Your points are shown below.
                </p>
                <div className="mx-auto mt-3.5 inline-flex items-center gap-2 rounded-lg border border-dashed border-[#B8893A] bg-[#F4ECDA]/70 px-3.5 py-2">
                  <span className="text-[11.5px] uppercase tracking-[0.16em] text-[#7A6B8A]">Member ID</span>
                  <span className="text-[15px] font-semibold tracking-[0.1em] text-[#33075A]">SC-{member.mobile.replace(/\D/g, "").slice(-4)}</span>
                </div>
              </div>
            ) : (
              <>
                <div className="text-[11.5px] font-medium uppercase tracking-[0.22em] text-[#B8893A]">{PROGRAM}</div>
                <div style={DISPLAY} className="mt-1 text-[26px] font-semibold leading-tight text-[#33075A]">
                  Join and earn points on every bill
                </div>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#7A6B8A]">
                  Earn 1 point for every ₹{POINT_RATE} you spend. 100 points = ₹100 off. Join now for {WELCOME_BONUS} welcome points.
                </p>

                <div className="mt-4 space-y-3.5">
                  {[
                    { key: "name", label: "Full name", type: "text", ph: "e.g. Riya Sharma", mode: undefined },
                    { key: "mobile", label: "Mobile number", type: "tel", ph: "10-digit mobile number", mode: "numeric" as const },
                    { key: "email", label: "Email (optional)", type: "email", ph: "name@email.com", mode: undefined },
                    { key: "dob", label: "Birthday (optional)", type: "date", ph: "", mode: undefined },
                  ].map((f) => (
                    <label key={f.key} className="block">
                      <span className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#7A6B8A]">{f.label}</span>
                      <input
                        type={f.type}
                        inputMode={f.mode}
                        placeholder={f.ph}
                        max={f.key === "dob" ? new Date().toISOString().split("T")[0] : undefined}
                        value={member[f.key as "name" | "mobile" | "email" | "dob"]}
                        onChange={(e) => {
                          const v = f.key === "mobile" ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value
                          setMember((p) => ({ ...p, [f.key]: v }))
                        }}
                        className={inputCls}
                      />
                    </label>
                  ))}
                </div>

                {/* consent */}
                <div className="mt-5 rounded-xl border border-[#E3D8C3] p-3.5">
                  <p className="text-[12.5px] leading-relaxed text-[#5B4A6B]">{CONSENT_TEXT}</p>
                  <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-[13.5px] text-[#25123A]">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-[1px] h-5 w-5 shrink-0 accent-[#33075A]"
                    />
                    <span>I have read and agree to the above.</span>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={handleJoin}
                  className="mt-4 h-12 w-full rounded-full text-[14.5px] font-semibold text-[#33075A] transition active:scale-[0.98]"
                  style={{ backgroundImage: GOLD_FOIL }}
                >
                  Join and claim my points
                </button>
              </>
            )}
          </section>

          {/* ============ LOYALTY: POINTS ============ */}
          <section className="relative mx-3 overflow-hidden rounded-[26px] border border-[#D8B15C]/40 p-5" style={{ background: MEMBER_BG }}>
            <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[#D8B15C]/15 blur-3xl" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[11.5px] font-medium uppercase tracking-[0.22em] text-[#EBD39A]">
                  <Crown className="h-4 w-4" /> {PROGRAM}
                </div>
                {joined && (
                  <span className="rounded-full border border-[#D8B15C]/60 px-3 py-1 text-[11.5px] font-medium text-[#EBD39A]">{tier} member</span>
                )}
              </div>

              {joined ? (
                <>
                  <div className="mt-3 flex items-end justify-between gap-3">
                    <div>
                      <GoldText className="block text-[60px] font-medium leading-none" style={DISPLAY}>
                        {balance}
                      </GoldText>
                      <div className="mt-1 text-[13px] text-[#FBF8F1]/70">points · worth {fmt0(balance)} at the store</div>
                    </div>
                    <span className="mb-1 rounded-full bg-[#EBD39A] px-3 py-1.5 text-[12.5px] font-semibold text-[#33075A]">+{earnedHere} on this bill</span>
                  </div>

                  <div className="mt-4">
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${progress}%`, backgroundImage: GOLD_FOIL }} />
                    </div>
                    <div className="mt-2 text-[13px] text-[#FBF8F1]/80">
                      {nextReward ? `${nextReward.at - balance} more points to unlock ${nextReward.label}` : "You have unlocked every reward"}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {REWARDS.map((r) => {
                      const done = balance >= r.at
                      return (
                        <div key={r.at} className={`rounded-xl border px-2 py-3 text-center ${done ? "border-[#EBD39A]/70 bg-white/10" : "border-white/15"}`}>
                          <div className="flex items-center justify-center gap-1 text-[17px] font-semibold text-[#EBD39A]">
                            {done && <Check className="h-3.5 w-3.5" />} {r.at}
                          </div>
                          <div className="mt-0.5 text-[11px] leading-tight text-[#FBF8F1]/70">{r.label}</div>
                        </div>
                      )
                    })}
                  </div>
                </>
              ) : (
                <div className="mt-3 flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#D8B15C]/50">
                    <Lock className="h-5 w-5 text-[#EBD39A]" />
                  </div>
                  <div>
                    <div className="text-[15px] font-medium">
                      <GoldText className="text-[34px] font-medium" style={DISPLAY}>{earnedHere}</GoldText> points waiting on this bill
                    </div>
                    <p className="mt-0.5 text-[13px] leading-snug text-[#FBF8F1]/70">Join above to add them to your balance and see your rewards.</p>
                  </div>
                </div>
              )}

              <p className="mt-4 text-[12px] leading-relaxed text-[#FBF8F1]/55">
                1 point for every ₹{POINT_RATE} spent · 100 points = ₹100 off · Redeem at the billing counter
              </p>
            </div>
          </section>

          {/* ============ BANNER ============ */}
          <section className="relative mx-3 overflow-hidden rounded-[26px]">
            <Carousel className="w-full" setApi={setPromoApi} opts={{ loop: true }}>
              <CarouselContent className="ml-0">
                {BANNERS.map((b, i) => (
                  <CarouselItem key={b.src} className="pl-0">
                    <a href={BRAND.instagram} target="_blank" rel="noopener noreferrer" className="block">
                      <Image src={b.src} alt={b.alt} width={BANNER_W} height={BANNER_H} sizes="(max-width: 448px) 100vw, 448px" priority={i === 0} className="h-auto w-full" />
                    </a>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="absolute inset-x-0 bottom-2.5 z-10 flex justify-center">
                <div className="flex gap-1.5 rounded-full bg-black/30 px-2.5 py-1.5 backdrop-blur-sm">
                  {BANNERS.map((b, i) => (
                    <button
                      key={b.src}
                      type="button"
                      aria-label={`Go to banner ${i + 1}`}
                      onClick={() => promoApi?.scrollTo(i)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${promoSlide === i ? "w-5 bg-[#EBD39A]" : "w-1.5 bg-white/60"}`}
                    />
                  ))}
                </div>
              </div>
            </Carousel>
          </section>

          {/* ============ VISIT US ============ */}
          <section className="mx-3 rounded-[26px] border border-[#D8B15C]/30 bg-white/[0.06] p-5">
            <div className="flex items-start gap-3">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#EBD39A]" />
              <div className="text-[14px] leading-relaxed text-[#FBF8F1]/85">
                <div style={DISPLAY} className="text-[24px] font-semibold leading-tight text-[#FBF8F1]">{STORE.name}</div>
                {STORE.addressLines.map((l) => (
                  <div key={l}>{l}</div>
                ))}
              </div>
            </div>
            <div className="mt-3.5 flex items-center gap-2 text-[13.5px]">
              <span className={`h-2.5 w-2.5 rounded-full ${status ? (status.open ? "bg-[#7BD88F]" : "bg-[#E8A0A0]") : "bg-white/30"}`} />
              <span className="text-[#FBF8F1]/85">{status ? status.text : STORE.hours}</span>
            </div>
            <div className="mt-1 text-[12px] text-[#FBF8F1]/55">{STORE.hours}</div>

            <div className={`mt-4 grid gap-2.5 ${STORE.phone ? "grid-cols-3" : "grid-cols-2"}`}>
              {[
                { label: "Directions", Icon: Navigation, onClick: () => openLink(BRAND.maps), show: true },
                { label: "Message us", Icon: MessageCircle, onClick: () => openLink(BRAND.dm), show: true },
                { label: "Call", Icon: Phone, onClick: () => window.open(`tel:${STORE.phone}`), show: !!STORE.phone },
              ]
                .filter((a) => a.show)
                .map(({ label, Icon, onClick }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={onClick}
                    className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/15 py-3.5 transition active:scale-[0.97]"
                  >
                    <Icon className="h-5 w-5 text-[#EBD39A]" />
                    <span className="text-[13px] font-medium">{label}</span>
                  </button>
                ))}
            </div>

            <button type="button" onClick={() => setShowTerms(!showTerms)} aria-expanded={showTerms} className="mt-4 flex w-full items-center justify-center gap-1 text-[13px] text-[#FBF8F1]/65">
              Terms and care <ChevronRight className={`h-4 w-4 transition-transform ${showTerms ? "rotate-90" : ""}`} />
            </button>
            {showTerms && (
              <ul className="mt-2 space-y-1.5 px-1 text-[12.5px] leading-relaxed text-[#FBF8F1]/65">
                {TERMS.map((t) => (
                  <li key={t}>• {t}</li>
                ))}
              </ul>
            )}
          </section>

          {/* ============ FOOTER ============ */}
          <div className="flex items-center justify-center gap-2 pb-4 text-[12px] text-[#FBF8F1]/60">
            <span>Powered by</span>
            <span className="rounded-full px-3 py-1.5" style={{ background: PAPER }}>
              <Image src="/images/design-mode/RDEP%20cropped.png" alt="RDEP" width={120} height={40} className="h-5 w-auto" />
            </span>
          </div>

          <div id="height-marker" className="-mt-5" style={{ height: "1px" }} />
        </div>

        {toast && (
          <div className="pointer-events-none fixed bottom-6 left-1/2 z-[10000] -translate-x-1/2 rounded-full px-5 py-3 text-[13.5px] font-medium text-[#33075A] shadow-xl" style={{ backgroundImage: GOLD_FOIL }} role="status">
            {toast}
          </div>
        )}

        {/* ============ ORDER HISTORY MODAL ============ */}
        {showHistory && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-[#14022A]/70 backdrop-blur-sm" onClick={() => setShowHistory(false)} />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Order history"
              className="relative w-full max-w-sm overflow-hidden rounded-[26px] border border-[#D8B15C]/50 text-[#25123A] shadow-2xl"
              style={{ background: PAPER }}
            >
              <div className="flex items-center justify-between px-5 py-4" style={{ background: VIOLET }}>
                <div className="flex items-center gap-2.5">
                  <History className="h-[18px] w-[18px] text-[#EBD39A]" />
                  <h3 style={DISPLAY} className="text-[23px] font-semibold text-[#FBF8F1]">Your orders</h3>
                </div>
                <button type="button" aria-label="Close" onClick={() => setShowHistory(false)} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10">
                  <X className="h-4 w-4 text-[#EBD39A]" />
                </button>
              </div>
              <div className="max-h-80 space-y-3 overflow-y-auto p-4">
                {historyList.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => openReceipt(h.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
                      currentId === h.id ? "border-[#D8B15C] bg-[#F4ECDA]" : "border-[#E8DEC9] bg-white hover:border-[#33075A]/50"
                    }`}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: VIOLET }}>
                      <ShoppingBag className="h-[18px] w-[18px] text-[#EBD39A]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-[15px] font-medium">
                        {h.pieces} {h.pieces === 1 ? "piece" : "pieces"}
                        {h.id === "current" && (
                          <span className="rounded-full px-2 py-0.5 text-[10.5px] font-semibold text-[#33075A]" style={{ backgroundImage: GOLD_FOIL }}>
                            Latest
                          </span>
                        )}
                      </span>
                      <span className="block text-[12.5px] text-[#7A6B8A]">{h.date}</span>
                    </span>
                    <span className="text-[15px] font-semibold text-[#33075A]">{fmt0(h.amount)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
