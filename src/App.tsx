import { useState } from "react";
import type { FormEvent } from "react";

import { Room } from "./models/Room";
import { DeluxeRoom } from "./models/DeluxeRoom";
import { ExecutiveSuite } from "./models/ExecutiveSuite";
import { FamilyRoom } from "./models/FamilyRoom";
import { Booking } from "./models/Booking";

type Screen = "home" | "checkout" | "invoice" | "auth" | "reservations";
type AuthMode = "login" | "register";

type SearchData = {
  checkIn: string;
  checkOut: string;
  guests: number;
};

type GuestData = {
  name: string;
  email: string;
  phone: string;
  nationality: string;
  requests: string;
};

type UserData = {
  name: string;
  email: string;
  password: string;
};

type SavedBooking = {
  id: string;
  roomName: string;
  roomImg: string;
  roomPrice: number;
  nights: number;
  checkIn: string;
  checkOut: string;
  guests: number;
  guest: GuestData;
  paymentMethod: string;
  subtotal: number;
  serviceCharge: number;
  tax: number;
  total: number;
  createdAt: string;
};

const rooms: Room[] = [
  new DeluxeRoom(),
  new ExecutiveSuite(),
  new FamilyRoom(),
];

const STORAGE_BOOKINGS = "stayease_bookings";
const STORAGE_USERS = "stayease_users";
const STORAGE_USER = "stayease_current_user";
const STORAGE_LANGUAGE = "stayease_language";
const STORAGE_CURRENCY = "stayease_currency";

type Language = "en" | "id";
type Currency = "IDR" | "USD";

function tr(en: string, id: string): string {
  return localStorage.getItem(STORAGE_LANGUAGE) === "id" ? id : en;
}

function translateAmenity(value: string): string {
  const dictionary: Record<string, string> = {
    "King bed": "Tempat tidur king",
    "Free Wi-Fi": "Wi-Fi gratis",
    "Rain shower": "Shower hujan",
    "Separate lounge": "Ruang santai terpisah",
    "Lounge access": "Akses lounge",
    "Bathtub": "Bak mandi",
    "Two queen beds": "Dua tempat tidur queen",
    "Garden terrace": "Teras taman",
    "Breakfast": "Sarapan",
  };

  return tr(value, dictionary[value] || value);
}

function translatePayment(value: string): string {
  const dictionary: Record<string, string> = {
    "Virtual Account": "Virtual Account",
    "E-Wallet Simulation": "Simulasi Dompet Digital",
    "Credit Card Simulation": "Simulasi Kartu Kredit",
  };

  return tr(value, dictionary[value] || value);
}

function formatGuests(count: number): string {
  return tr(
    `${count} ${count === 1 ? "guest" : "guests"}`,
    `${count} tamu`,
  );
}

const formatMoney = (amount: number, currency: Currency) => {
  const value = currency === "USD" ? amount / 16000 : amount;
  return new Intl.NumberFormat(currency === "USD" ? "en-US" : "id-ID", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "USD" ? 2 : 0,
  }).format(value);
};

const idr = (n: number) => {
  const currency = (localStorage.getItem(STORAGE_CURRENCY) || "IDR") as Currency;
  return formatMoney(n, currency);
};

const formatDate = (value: string) => {
  if (!value) return "-";
  return new Date(value + "T00:00:00").toLocaleDateString(localStorage.getItem(STORAGE_LANGUAGE) === "id" ? "id-ID" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getNights = (start: string, end: string) => {
  const first = new Date(start + "T00:00:00");
  const last = new Date(end + "T00:00:00");
  return Math.round((last.getTime() - first.getTime()) / 86400000);
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

const ROOM_INVENTORY: Record<string, number> = {
  "Deluxe King": 2,
  "Executive Suite": 2,
  "Family Premier": 2,
};

function getAvailableUnits(
  roomName: string,
  checkIn: string,
  checkOut: string,
  savedBookings: SavedBooking[],
): number {
  const totalUnits = ROOM_INVENTORY[roomName] ?? 0;

  if (!checkIn || !checkOut || getNights(checkIn, checkOut) < 1) {
    return 0;
  }

  const overlappingBookings = savedBookings.filter(
    (booking) =>
      booking.roomName === roomName &&
      checkIn < booking.checkOut &&
      checkOut > booking.checkIn,
  ).length;

  return Math.max(0, totalUnits - overlappingBookings);
}

const hair = "border border-hair";
const card = `bg-white rounded-lg ${hair}`;
const label =
  "block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate2 mb-2";
const input =
  "w-full h-11 rounded-lg border border-hair bg-white px-3.5 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:border-pine";
const btn =
  "inline-flex items-center justify-center h-12 px-7 rounded-lg bg-pine text-white text-sm font-semibold tracking-wide hover:bg-[#143327] transition-colors cursor-pointer disabled:opacity-50";
const btn2 =
  "inline-flex items-center justify-center h-12 px-7 rounded-lg border border-hair bg-white text-ink text-sm font-semibold hover:border-ink transition-colors cursor-pointer";

function RoomImage({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-gradient-to-br from-[#d9dfd3] via-[#b9c7b5] to-[#647b69] text-white`}
        role="img"
        aria-label={alt}
      >
        <div className="text-center px-4">
          <div className="font-serif text-3xl tracking-wide">StayEase</div>
          <div className="text-xs tracking-[0.25em] uppercase mt-2 opacity-80">
            Ubud · Bali
          </div>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

function Nav({
  go,
  screen,
  user,
  onAuth,
  onLogout,
  language,
  currency,
  setLanguage,
  setCurrency,
}: {
  go: (s: Screen) => void;
  screen: Screen;
  user: UserData | null;
  onAuth: () => void;
  onLogout: () => void;
  language: Language;
  currency: Currency;
  setLanguage: (value: Language) => void;
  setCurrency: (value: Currency) => void;
}) {
  const [regionalOpen, setRegionalOpen] = useState(false);
  return (
    <header className="bg-[#FAFAF8] border-b border-hair print:hidden">
      <div className="mx-auto max-w-[1280px] min-h-20 flex items-center justify-between gap-4 px-8">
        <button
          onClick={() => go("home")}
          className="font-serif text-2xl tracking-tight cursor-pointer"
        >
          Stay<span className="text-pine">Ease</span>
        </button>

        <nav className="flex items-center gap-5 text-sm font-medium">
          <button
            onClick={() => go("home")}
            className={`cursor-pointer pb-1 border-b ${
              screen === "home"
                ? "border-brass text-ink"
                : "border-transparent text-slate2 hover:text-ink"
            }`}
          >
            {tr("Rooms", "Kamar")}
          </button>

          <button
            onClick={() => go("reservations")}
            className={`cursor-pointer pb-1 border-b ${
              screen === "reservations" || screen === "invoice"
                ? "border-brass text-ink"
                : "border-transparent text-slate2 hover:text-ink"
            }`}
          >
            {tr("My Reservations", "Pemesanan Saya")}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setRegionalOpen(!regionalOpen)}
              aria-expanded={regionalOpen}
              className="flex items-center gap-2 rounded-lg border border-hair bg-white px-3 py-2.5 text-xs font-semibold hover:border-pine transition-colors"
            >
              <span className="text-base">🌐</span>
              <span>{currency} · {language.toUpperCase()}</span>
              <span className="text-slate2">⌄</span>
            </button>

            {regionalOpen && (
              <div className="absolute right-0 top-full mt-3 z-50 w-[310px] rounded-xl border border-hair bg-white p-5 shadow-xl">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-semibold text-base">
                    {language === "id" ? "Pengaturan Regional" : "Regional Settings"}
                  </h3>
                  <button type="button" onClick={() => setRegionalOpen(false)} className="text-slate2 text-xl">×</button>
                </div>
                <p className="text-xs text-slate2 mb-5">
                  {language === "id" ? "Pilih bahasa dan mata uang pilihanmu." : "Choose your preferred language and currency."}
                </p>

                <p className="text-[11px] font-semibold uppercase tracking-widest text-slate2 mb-2">
                  {language === "id" ? "Bahasa" : "Language"}
                </p>
                <div className="space-y-2 mb-5">
                  {([
                    { value: "id", flag: "🇮🇩", title: "Bahasa Indonesia", subtitle: "Indonesian" },
                    { value: "en", flag: "🇬🇧", title: "English", subtitle: "English" },
                  ] as const).map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setLanguage(item.value)}
                      className={`w-full flex items-center gap-3 rounded-lg border p-3 text-left ${language === item.value ? "border-pine bg-[#1B4332]/[0.04]" : "border-hair"}`}
                    >
                      <span className="text-xl">{item.flag}</span>
                      <span className="flex-1">
                        <span className="block text-sm font-semibold">{item.title}</span>
                        <span className="block text-xs text-slate2">{item.subtitle}</span>
                      </span>
                      {language === item.value && <span className="text-pine">✓</span>}
                    </button>
                  ))}
                </div>

                <p className="text-[11px] font-semibold uppercase tracking-widest text-slate2 mb-2">
                  {language === "id" ? "Mata Uang" : "Currency"}
                </p>
                <div className="space-y-2">
                  {(["IDR", "USD"] as Currency[]).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCurrency(item)}
                      className={`w-full flex items-center justify-between rounded-lg border p-3 text-left text-sm ${currency === item ? "border-pine bg-[#1B4332]/[0.04]" : "border-hair"}`}
                    >
                      <span>
                        <span className="block font-semibold">{item === "IDR" ? "Indonesian Rupiah" : "US Dollar"}</span>
                        <span className="text-xs text-slate2">{item}</span>
                      </span>
                      {currency === item && <span className="text-pine">✓</span>}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate2 mt-4 leading-relaxed">
                  {language === "id" ? "Kurs demo: 1 USD = Rp16.000. Transaksi asli tetap dalam Rupiah." : "Demo rate: 1 USD = IDR 16,000. Original transactions remain in Rupiah."}
                </p>
              </div>
            )}
          </div>

          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate2 hidden md:inline">
                {tr("Hello", "Halo")}, {user.name}
              </span>
              <button onClick={onLogout} className={btn2}>
                {tr("Logout", "Keluar")}
              </button>
            </div>
          ) : (
            <button onClick={onAuth} className={btn2}>
              {tr("Login / Register", "Masuk / Daftar")}
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}

function Home({
  search,
  setSearch,
  onSearch,
  filteredRooms,
  availableUnits,
  book,
}: {
  search: SearchData;
  setSearch: (data: SearchData) => void;
  onSearch: () => void;
  filteredRooms: Room[];
  availableUnits: (room: Room) => number;
  book: (room: Room) => void;
}) {
  const [message, setMessage] = useState("");

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();

    if (!search.checkIn || !search.checkOut) {
      setMessage(tr("Please select your check-in and check-out dates.", "Silakan pilih tanggal check-in dan check-out."));
      return;
    }

    if (getNights(search.checkIn, search.checkOut) < 1) {
      setMessage(tr("Check-out date must be after check-in date.", "Tanggal check-out harus setelah tanggal check-in."));
      return;
    }

    setMessage("");
    onSearch();
  };

  return (
    <>
      <section className="mx-auto max-w-[1280px] px-8 pt-12">
        <div className="grid grid-cols-12 gap-10 items-end mb-10">
          <h1 className="col-span-8 font-serif text-[clamp(42px,5vw,68px)] leading-[1.04] tracking-tight">
            {tr("A quieter way to stay, beautifully arranged.", "Pengalaman menginap yang lebih tenang dan berkesan.")}
          </h1>
          <p className="col-span-4 text-slate2 leading-relaxed pb-3">
            {tr(
              "Three room categories with six demo units among the pines of Ubud. Reserve directly, complete a simulated payment, and receive your invoice instantly.",
              "Tiga kategori kamar dengan enam unit demo di tengah suasana alam Ubud. Pesan kamar secara langsung, selesaikan pembayaran simulasi, dan dapatkan invoice secara instan."
            )}
          </p>
        </div>

        <div className="relative">
          <RoomImage
            src="/img/hero.jpg"
            alt="StayEase hotel exterior"
            className="w-full h-[520px] object-cover rounded-lg"
          />

          <form
            onSubmit={submitSearch}
            className={`relative md:absolute md:left-8 md:right-8 md:-bottom-12 ${card} p-5 grid md:grid-cols-[1fr_1fr_0.7fr_auto] gap-4 items-end shadow-[0_1px_2px_rgba(0,0,0,0.04)]`}
          >
            <div>
              <label className={label}>{tr("Check-in Date", "Tanggal Check-in")}</label>
              <input
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={search.checkIn}
                onChange={(e) =>
                  setSearch({ ...search, checkIn: e.target.value })
                }
                className={input}
                required
              />
            </div>

            <div>
              <label className={label}>{tr("Check-out Date", "Tanggal Check-out")}</label>
              <input
                type="date"
                min={search.checkIn || new Date().toISOString().slice(0, 10)}
                value={search.checkOut}
                onChange={(e) =>
                  setSearch({ ...search, checkOut: e.target.value })
                }
                className={input}
                required
              />
            </div>

            <div>
              <label className={label}>{tr("Guests", "Jumlah Tamu")}</label>
              <select
                className={input}
                value={search.guests}
                onChange={(e) =>
                  setSearch({ ...search, guests: Number(e.target.value) })
                }
              >
                {[1, 2, 3, 4].map((number) => (
                  <option key={number} value={number}>
                    {formatGuests(number)}
                  </option>
                ))}
              </select>
            </div>

            <button className={btn} type="submit">
              {tr("Check Availability", "Cari Kamar Tersedia")}
            </button>
          </form>
        </div>

        {message && (
          <p className="text-sm text-red-600 mt-16">{message}</p>
        )}
      </section>

      <section id="room-results" className="mx-auto max-w-[1280px] px-8 pt-32 pb-24">
        <div className="flex items-end justify-between mb-10 gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brass mb-3">
              {tr("Accommodations", "Akomodasi")}
            </p>
            <h2 className="font-serif text-4xl">{tr("Rooms at StayEase", "Kamar di StayEase")}</h2>
          </div>
          <p className="text-sm text-slate2">
            {formatDate(search.checkIn)} – {formatDate(search.checkOut)} ·{" "}
            {formatGuests(search.guests)}
          </p>
        </div>

        {filteredRooms.length === 0 ? (
          <div className={`${card} p-10 text-center`}>
            <h3 className="font-serif text-2xl mb-2">
              {tr("No rooms match your search", "Tidak ada kamar yang sesuai dengan pencarian")}
            </h3>
            <p className="text-sm text-slate2">
              {tr("Try reducing the number of guests.", "Coba kurangi jumlah tamu.")}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-8">
            {filteredRooms.map((room) => (
              <article
                key={room.name}
                className={`${card} overflow-hidden flex flex-col`}
              >
                <RoomImage
                  src={room.img}
                  alt={room.name}
                  className="h-60 w-full object-cover"
                />

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-start justify-between mb-2 gap-2">
                    <h3 className="font-serif text-2xl">{room.name}</h3>
                    <span className="text-xs font-medium text-pine bg-[#1B4332]/[0.07] rounded-full px-2.5 py-1 mt-1">
                      {availableUnits(room)} {tr("units available", "unit tersedia")}
                    </span>
                  </div>

                  <p className="text-sm text-slate2 mb-5">
                    {tr("Up to", "Maksimal")} {room.cap} · {room.size}
                  </p>

                  <ul className="text-sm space-y-2 mb-6">
                    {room.am.map((amenity) => (
                      <li key={amenity} className="flex items-center gap-2.5">
                        <span className="w-1 h-1 rounded-full bg-brass" />
                        {translateAmenity(amenity)}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-5 border-t border-hair flex items-center justify-between gap-3">
                    <div>
                      <span className="font-semibold text-lg">
                        {idr(room.price)}
                      </span>
                      <span className="text-xs text-slate2"> / {tr("night", "malam")}</span>
                    </div>
                    <button
                      onClick={() => book(room)}
                      className="text-sm font-semibold text-pine hover:underline underline-offset-4 cursor-pointer"
                    >
                      {tr("Book now", "Pesan sekarang")} →
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function Checkout({
  room,
  search,
  onPay,
  onBack,
}: {
  room: Room;
  search: SearchData;
  onPay: (guest: GuestData, method: string) => void;
  onBack: () => void;
}) {
  const [method, setMethod] = useState("Virtual Account");
  const [guest, setGuest] = useState<GuestData>({
    name: "",
    email: "",
    phone: "",
    nationality: "Indonesia",
    requests: "",
  });
  const [error, setError] = useState("");

  const nights = getNights(search.checkIn, search.checkOut);
  const booking = new Booking(room, nights, guest.name || "Guest");
  const subtotal = booking.subtotal;
  const service = booking.serviceCharge;
  const tax = booking.tax;

  const methods = [
    "Virtual Account",
    "E-Wallet Simulation",
    "Credit Card Simulation",
  ];

  const submit = (event: FormEvent) => {
    event.preventDefault();

    if (!guest.name.trim() || !guest.email.trim() || !guest.phone.trim()) {
      setError("Please complete your name, email, and phone number.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guest.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    onPay(guest, method);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-8 py-14">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brass mb-3">
        Step 2 of 3 · Checkout
      </p>
      <h1 className="font-serif text-5xl mb-12">{tr("Confirm your stay", "Konfirmasi Penginapan")}</h1>

      <div className="grid lg:grid-cols-[1fr_420px] gap-14 items-start">
        <form onSubmit={submit} className="space-y-10">
          <section className={`${card} p-8`}>
            <h2 className="font-serif text-2xl mb-6">{tr("Guest details", "Detail Tamu")}</h2>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className={label}>{tr("Full name", "Nama Lengkap")}</label>
                <input
                  className={input}
                  value={guest.name}
                  onChange={(e) =>
                    setGuest({ ...guest, name: e.target.value })
                  }
                  placeholder={tr("Your full name", "Nama lengkap Anda")}
                  required
                />
              </div>

              <div>
                <label className={label}>{tr("Email", "Alamat Email")}</label>
                <input
                  type="email"
                  className={input}
                  value={guest.email}
                  onChange={(e) =>
                    setGuest({ ...guest, email: e.target.value })
                  }
                  placeholder="name@example.com"
                  required
                />
              </div>

              <div>
                <label className={label}>{tr("Phone", "Nomor Telepon")}</label>
                <input
                  type="tel"
                  className={input}
                  value={guest.phone}
                  onChange={(e) =>
                    setGuest({ ...guest, phone: e.target.value })
                  }
                  placeholder="+62..."
                  required
                />
              </div>

              <div>
                <label className={label}>{tr("Nationality", "Kewarganegaraan")}</label>
                <input
                  className={input}
                  value={guest.nationality}
                  onChange={(e) =>
                    setGuest({ ...guest, nationality: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="mt-5">
              <label className={label}>{tr("Special requests", "Permintaan Khusus")}</label>
              <textarea
                rows={3}
                className={`${input} h-auto py-3 resize-none`}
                placeholder={tr("Late arrival, quiet room, extra pillows…", "Tiba terlambat, kamar tenang, bantal tambahan…")}
                value={guest.requests}
                onChange={(e) =>
                  setGuest({ ...guest, requests: e.target.value })
                }
              />
            </div>
          </section>

          <section className={`${card} p-8`}>
            <h2 className="font-serif text-2xl mb-6">{tr("Payment method", "Metode Pembayaran")}</h2>
            <div className="space-y-3">
              {methods.map((item) => (
                <label
                  key={item}
                  className={`flex items-center gap-4 rounded-lg border p-4 cursor-pointer ${
                    method === item
                      ? "border-pine bg-[#1B4332]/[0.03]"
                      : "border-hair"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={method === item}
                    onChange={() => setMethod(item)}
                    className="accent-[#1B4332] w-4 h-4"
                  />
                  <span className="text-sm font-semibold">{item}</span>
                </label>
              ))}
            </div>
            <p className="text-xs text-slate2 mt-4">
              {tr("This is a simulation. No real payment will be processed.", "Ini hanya simulasi. Tidak ada pembayaran sungguhan yang diproses.")}
            </p>
          </section>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-3 flex-wrap">
            <button type="button" onClick={onBack} className={btn2}>
              Back to Rooms
            </button>
            <button type="submit" className={btn}>
              Confirm &amp; Pay (Simulation)
            </button>
          </div>
        </form>

        <aside className={`${card} p-6 sticky top-6`}>
          <RoomImage
            src={room.img}
            alt={room.name}
            className="h-44 w-full object-cover rounded-lg mb-5"
          />
          <h3 className="font-serif text-2xl">{room.name}</h3>
          <p className="text-sm text-slate2 mb-5">
            StayEase Ubud · {formatGuests(search.guests)}
          </p>

          <div className="grid grid-cols-2 border-y border-hair py-4 mb-5 text-sm gap-3">
            <div>
              <div className={label}>Check-in</div>
              {formatDate(search.checkIn)}
            </div>
            <div>
              <div className={label}>Check-out</div>
              {formatDate(search.checkOut)}
            </div>
          </div>

          <dl className="text-sm space-y-3">
            <Row a={`${idr(room.price)} × ${nights} nights`} b={idr(subtotal)} />
            <Row a="Service charge (10%)" b={idr(service)} />
            <Row a="Tax PPN (11%)" b={idr(tax)} />
          </dl>

          <div className="flex justify-between items-baseline border-t border-hair mt-5 pt-5">
            <span className="text-sm font-semibold">Total</span>
            <span className="font-serif text-2xl text-pine">
              {idr(booking.total)}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}

const Row = ({ a, b }: { a: string; b: string }) => (
  <div className="flex justify-between gap-4">
    <dt className="text-slate2">{a}</dt>
    <dd className="text-right">{b}</dd>
  </div>
);

function Invoice({
  booking,
  go,
}: {
  booking: SavedBooking;
  go: (screen: Screen) => void;
}) {
  return (
    <div className="bg-[#EDEDEA] min-h-[calc(100vh-80px)] py-14 print:bg-white print:py-0">
      <div className="mx-auto max-w-[794px] bg-white border border-hair rounded-lg px-8 md:px-16 py-14">
        <div className="flex justify-between items-start pb-8 border-b border-hair gap-4">
          <div>
            <div className="font-serif text-3xl">
              Stay<span className="text-pine">Ease</span>
            </div>
            <p className="text-xs text-slate2 mt-2 leading-relaxed">
              Jl. Raya Campuhan 18, Ubud, Bali 80571
              <br />
              reservations@stayease.id
            </p>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate2">
              {tr("Invoice", "Faktur")}
            </div>
            <div className="font-semibold text-lg mt-1">{booking.id}</div>
            <span className="inline-block mt-3 text-xs font-semibold text-pine bg-[#1B4332]/[0.07] border border-pine/20 rounded-full px-3 py-1">
              {tr("Simulated Paid", "Pembayaran Simulasi Berhasil")}
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 py-8 border-b border-hair text-sm">
          <div>
            <div className={label}>{tr("Billed to", "Ditagihkan kepada")}</div>
            <div className="font-semibold">{booking.guest.name}</div>
            <div className="text-slate2">
              {booking.guest.email}
              <br />
              {booking.guest.phone}
            </div>
          </div>
          <div>
            <div className={label}>{tr("Stay", "Detail Menginap")}</div>
            <div className="font-semibold">{booking.roomName}</div>
            <div className="text-slate2">
              {formatDate(booking.checkIn)} – {formatDate(booking.checkOut)}
              <br />
              {booking.nights} {tr("nights", "malam")} · {formatGuests(booking.guests)}
            </div>
          </div>
          <div>
            <div className={label}>{tr("Issued", "Diterbitkan")}</div>
            <div className="font-semibold">{formatDate(booking.createdAt)}</div>
            <div className="text-slate2">
              {translatePayment(booking.paymentMethod)}
              <br />
              {tr("Demo transaction", "Transaksi Demo")}
            </div>
          </div>
        </div>

        <table className="w-full text-sm mt-8">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-[0.12em] text-slate2 border-b border-hair">
              <th className="pb-3 font-semibold">{tr("Description", "Deskripsi")}</th>
              <th className="pb-3 font-semibold text-right">{tr("Qty", "Jumlah")}</th>
              <th className="pb-3 font-semibold text-right">{tr("Amount", "Nominal")}</th>
            </tr>
          </thead>
          <tbody className="[&_td]:py-4 [&_tr]:border-b [&_tr]:border-hair">
            <tr>
              <td>{booking.roomName} — {tr("room charge", "biaya kamar")}</td>
              <td className="text-right">{booking.nights}</td>
              <td className="text-right">{idr(booking.subtotal)}</td>
            </tr>
            <tr>
              <td>{tr("Service charge (10%)", "Biaya layanan (10%)")}</td>
              <td className="text-right">1</td>
              <td className="text-right">{idr(booking.serviceCharge)}</td>
            </tr>
            <tr>
              <td>{tr("Tax PPN (11%)", "Pajak PPN (11%)")}</td>
              <td className="text-right">1</td>
              <td className="text-right">{idr(booking.tax)}</td>
            </tr>
          </tbody>
        </table>

        <div className="flex justify-end mt-6">
          <div className="w-72 text-sm">
            <Row a={tr("Total", "Total")} b={idr(booking.total)} />
            <div className="flex justify-between items-baseline border-t border-ink mt-4 pt-4">
              <span className="font-semibold">{tr("Total paid", "Total Dibayar")}</span>
              <span className="font-serif text-2xl text-pine">
                {idr(booking.total)}
              </span>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate2 mt-16 pt-6 border-t border-hair">
          Thank you for staying with StayEase. This invoice was generated from
          a simulated payment and is not proof of an actual bank transaction.
        </p>
      </div>

      <div className="flex justify-center gap-4 mt-8 print:hidden flex-wrap">
        <button onClick={() => window.print()} className={btn}>
          {tr("Download PDF", "Unduh PDF")}
        </button>
        <button onClick={() => go("reservations")} className={btn2}>
          {tr("My Reservations", "Pemesanan Saya")}
        </button>
        <button onClick={() => go("home")} className={btn2}>
          {tr("Back to Rooms", "Kembali ke Kamar")}
        </button>
      </div>
    </div>
  );
}

function Auth({
  mode,
  setMode,
  onSuccess,
  onBack,
}: {
  mode: AuthMode;
  setMode: (mode: AuthMode) => void;
  onSuccess: (user: UserData) => void;
  onBack: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();

    const users = readStorage<UserData[]>(STORAGE_USERS, []);
    const normalizedEmail = email.trim().toLowerCase();

    if (mode === "register") {
      if (name.trim().length < 2 || password.length < 6) {
        setError(tr("Name is required and password must be at least 6 characters.", "Nama wajib diisi dan kata sandi minimal 6 karakter."));
        return;
      }

      if (users.some((user) => user.email === normalizedEmail)) {
        setError(tr("This email is already registered. Please log in.", "Email ini sudah terdaftar. Silakan masuk."));
        return;
      }

      const newUser = {
        name: name.trim(),
        email: normalizedEmail,
        password,
      };

      localStorage.setItem(STORAGE_USERS, JSON.stringify([...users, newUser]));
      onSuccess(newUser);
      return;
    }

    const found = users.find(
      (user) =>
        user.email === normalizedEmail && user.password === password,
    );

    if (!found) {
      setError(tr("Email or password is incorrect. Please register first.", "Email atau kata sandi salah. Silakan daftar terlebih dahulu."));
      return;
    }

    onSuccess(found);
  };

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <div className={`${card} p-8`}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brass mb-3">
          {tr("Welcome to StayEase", "Selamat Datang di StayEase")}
        </p>
        <h1 className="font-serif text-4xl mb-3">
          {mode === "login" ? tr("Welcome back", "Selamat Datang Kembali") : tr("Create an account", "Buat Akun")}
        </h1>
        <p className="text-sm text-slate2 mb-8">
          {mode === "login"
            ? tr("Log in to view your reservations.", "Masuk untuk melihat pemesanan Anda.")
            : tr("Register to create your StayEase demo account.", "Daftar untuk membuat akun demo StayEase.")}
        </p>

        <form onSubmit={submit} className="space-y-5">
          {mode === "register" && (
            <div>
              <label className={label}>{tr("Full name", "Nama Lengkap")}</label>
              <input
                className={input}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div>
            <label className={label}>{tr("Email", "Alamat Email")}</label>
            <input
              type="email"
              className={input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className={label}>{tr("Password", "Kata Sandi")}</label>
            <input
              type="password"
              className={input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button type="submit" className={`${btn} w-full`}>
            {mode === "login" ? tr("Login", "Masuk") : tr("Create Account", "Buat Akun")}
          </button>
        </form>

        <p className="text-sm text-slate2 text-center mt-6">
          {mode === "login" ? tr("Don't have an account?", "Belum punya akun?") : tr("Already registered?", "Sudah terdaftar?")}{" "}
          <button
            onClick={() => {
              setError("");
              setMode(mode === "login" ? "register" : "login");
            }}
            className="text-pine font-semibold underline cursor-pointer"
          >
            {mode === "login" ? tr("Register", "Daftar") : tr("Login", "Masuk")}
          </button>
        </p>

        <button onClick={onBack} className={`${btn2} w-full mt-4`}>
          {tr("Back to Home", "Kembali ke Beranda")}
        </button>

        <p className="text-xs text-slate2 mt-6 leading-relaxed">
          {tr("Demo only: account details are stored in this browser. Do not use a real password. This prototype does not use server authentication.", "Khusus demo: detail akun disimpan di browser ini. Jangan gunakan kata sandi asli. Prototipe ini tidak menggunakan autentikasi server.")}
        </p>
      </div>
    </div>
  );
}

function Reservations({
  bookings,
  onOpen,
  onCancel,
  onHome,
}: {
  bookings: SavedBooking[];
  onOpen: (booking: SavedBooking) => void;
  onCancel: (booking: SavedBooking) => void;
  onHome: () => void;
}) {
  return (
    <div className="mx-auto max-w-[1100px] px-8 py-14">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brass mb-3">
        {tr("Your account", "Akun Anda")}
      </p>
      <h1 className="font-serif text-5xl mb-10">{tr("My Reservations", "Pemesanan Saya")}</h1>

      {bookings.length === 0 ? (
        <div className={`${card} p-10 text-center`}>
          <h2 className="font-serif text-2xl mb-3">
            {tr("No reservations yet", "Belum Ada Pemesanan")}
          </h2>
          <p className="text-sm text-slate2 mb-6">
            {tr("Your completed demo bookings will appear here.", "Pemesanan demo yang telah Anda selesaikan akan muncul di sini.")}
          </p>
          <button onClick={onHome} className={btn}>
            {tr("Explore Rooms", "Jelajahi Kamar")}
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {bookings.map((booking) => (
            <article
              key={booking.id}
              className={`${card} p-5 flex flex-col md:flex-row gap-5 items-start md:items-center`}
            >
              <RoomImage
                src={booking.roomImg}
                alt={booking.roomName}
                className="w-full md:w-44 h-32 object-cover rounded-lg"
              />
              <div className="flex-1">
                <h2 className="font-serif text-2xl">{booking.roomName}</h2>
                <p className="text-sm text-slate2 mt-1">
                  {formatDate(booking.checkIn)} – {formatDate(booking.checkOut)}
                  {" · "}
                  {booking.nights} {tr("nights", "malam")}
                </p>
                <p className="text-xs text-slate2 mt-2">
                  {booking.id} · {booking.guest.name}
                </p>
              </div>
              <div className="md:text-right">
                <p className="font-semibold">{idr(booking.total)}</p>
                <p className="text-xs text-pine mt-1">{tr("Simulated Paid", "Lunas (Simulasi)")}</p>
                <div className="flex gap-4 md:justify-end flex-wrap">
                  <button
                    onClick={() => onOpen(booking)}
                    className="text-sm text-pine font-semibold underline mt-3"
                  >
                    {tr("View Invoice", "Lihat Invoice")}
                  </button>
                  <button
                    onClick={() => onCancel(booking)}
                    className="text-sm text-red-600 font-semibold underline mt-3"
                  >
                    {tr("Cancel Reservation", "Batalkan Pemesanan")}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [language, setLanguageState] = useState<Language>(
    () => (localStorage.getItem(STORAGE_LANGUAGE) as Language) || "en",
  );
  const [currency, setCurrencyState] = useState<Currency>(
    () => (localStorage.getItem(STORAGE_CURRENCY) as Currency) || "IDR",
  );

  const setLanguage = (value: Language) => {
    setLanguageState(value);
    localStorage.setItem(STORAGE_LANGUAGE, value);
  };

  const setCurrency = (value: Currency) => {
    setCurrencyState(value);
    localStorage.setItem(STORAGE_CURRENCY, value);
  };
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [selectedRoom, setSelectedRoom] = useState<Room>(rooms[0]);

  const [search, setSearch] = useState<SearchData>({
    checkIn: "2027-03-14",
    checkOut: "2027-03-17",
    guests: 2,
  });

  const [currentUser, setCurrentUser] = useState<UserData | null>(() =>
    readStorage<UserData | null>(STORAGE_USER, null),
  );

  const [bookings, setBookings] = useState<SavedBooking[]>(() =>
    readStorage<SavedBooking[]>(STORAGE_BOOKINGS, []),
  );

  const [activeBooking, setActiveBooking] = useState<SavedBooking | null>(null);

  const go = (next: Screen) => {
    setScreen(next);
    window.scrollTo(0, 0);
  };

  const filteredRooms = rooms.filter((room) => {
    const capacity = Number.parseInt(room.cap, 10);
    const available = getAvailableUnits(
      room.name,
      search.checkIn,
      search.checkOut,
      bookings,
    );

    return capacity >= search.guests && available > 0;
  });

  const startBooking = (room: Room) => {
    setSelectedRoom(room);
    go("checkout");
  };

  const completePayment = (guest: GuestData, paymentMethod: string) => {
    const available = getAvailableUnits(
      selectedRoom.name,
      search.checkIn,
      search.checkOut,
      bookings,
    );

    if (available < 1) {
      window.alert(
        "Maaf, kamar sudah tidak tersedia untuk tanggal tersebut. Silakan pilih tanggal lain.",
      );
      go("home");
      return;
    }

    const nights = getNights(search.checkIn, search.checkOut);
    const calculation = new Booking(selectedRoom, nights, guest.name);

    const saved: SavedBooking = {
      id: `SE-${Date.now()}`,
      roomName: selectedRoom.name,
      roomImg: selectedRoom.img,
      roomPrice: selectedRoom.price,
      nights,
      checkIn: search.checkIn,
      checkOut: search.checkOut,
      guests: search.guests,
      guest,
      paymentMethod,
      subtotal: calculation.subtotal,
      serviceCharge: calculation.serviceCharge,
      tax: calculation.tax,
      total: calculation.total,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    const updated = [saved, ...bookings];
    setBookings(updated);
    localStorage.setItem(STORAGE_BOOKINGS, JSON.stringify(updated));
    setActiveBooking(saved);
    go("invoice");
  };

  const loginSuccess = (user: UserData) => {
    setCurrentUser(user);
    localStorage.setItem(STORAGE_USER, JSON.stringify(user));
    go("home");
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_USER);
    go("home");
  };

  const openReservations = () => {
    if (!currentUser) {
      setAuthMode("login");
      go("auth");
      return;
    }

    go("reservations");
  };

  const visibleBookings = currentUser
    ? bookings.filter(
        (booking) =>
          booking.guest.email.toLowerCase() === currentUser.email.toLowerCase(),
      )
    : [];

  return (
    <div className="min-h-screen">
      <Nav
        go={go}
        screen={screen}
        user={currentUser}
        onAuth={() => {
          setAuthMode("login");
          go("auth");
        }}
        onLogout={logout}
        language={language}
        currency={currency}
        setLanguage={setLanguage}
        setCurrency={setCurrency}
      />

      {screen === "home" && (
        <Home
          search={search}
          setSearch={setSearch}
          onSearch={() => {
            document
              .getElementById("room-results")
              ?.scrollIntoView({ behavior: "smooth" });
          }}
          filteredRooms={filteredRooms}
          availableUnits={(room) =>
            getAvailableUnits(
              room.name,
              search.checkIn,
              search.checkOut,
              bookings,
            )
          }
          book={startBooking}
        />
      )}

      {screen === "checkout" && (
        <Checkout
          room={selectedRoom}
          search={search}
          onPay={completePayment}
          onBack={() => go("home")}
        />
      )}

      {screen === "invoice" && activeBooking && (
        <Invoice booking={activeBooking} go={go} />
      )}

      {screen === "auth" && (
        <Auth
          mode={authMode}
          setMode={setAuthMode}
          onSuccess={loginSuccess}
          onBack={() => go("home")}
        />
      )}

      {screen === "reservations" && (
        <Reservations
          bookings={visibleBookings}
          onOpen={(booking) => {
            setActiveBooking(booking);
            go("invoice");
          }}
          onCancel={(booking) => {
            const confirmed = window.confirm(
              `Cancel reservation ${booking.id}?`,
            );

            if (!confirmed) return;

            const updated = bookings.filter(
              (item) => item.id !== booking.id,
            );

            setBookings(updated);
            localStorage.setItem(
              STORAGE_BOOKINGS,
              JSON.stringify(updated),
            );
          }}
          onHome={() => go("home")}
        />
      )}

      {screen === "invoice" && !activeBooking && (
        <div className="mx-auto max-w-xl px-8 py-20 text-center">
          <h1 className="font-serif text-3xl mb-3">No invoice available</h1>
          <p className="text-sm text-slate2 mb-6">
            Complete a booking before viewing an invoice.
          </p>
          <button onClick={() => go("home")} className={btn}>
            Back to Home
          </button>
        </div>
      )}
    </div>
  );
}
