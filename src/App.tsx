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

const idr = (n: number) =>
  "IDR " + n.toLocaleString("id-ID");

const formatDate = (value: string) => {
  if (!value) return "-";
  return new Date(value + "T00:00:00").toLocaleDateString("en-GB", {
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
}: {
  go: (s: Screen) => void;
  screen: Screen;
  user: UserData | null;
  onAuth: () => void;
  onLogout: () => void;
}) {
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
            Rooms
          </button>

          <button
            onClick={() => go("reservations")}
            className={`cursor-pointer pb-1 border-b ${
              screen === "reservations" || screen === "invoice"
                ? "border-brass text-ink"
                : "border-transparent text-slate2 hover:text-ink"
            }`}
          >
            My Reservations
          </button>

          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate2 hidden md:inline">
                Hello, {user.name}
              </span>
              <button onClick={onLogout} className={btn2}>
                Logout
              </button>
            </div>
          ) : (
            <button onClick={onAuth} className={btn2}>
              Login / Register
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
  book,
}: {
  search: SearchData;
  setSearch: (data: SearchData) => void;
  onSearch: () => void;
  filteredRooms: Room[];
  book: (room: Room) => void;
}) {
  const [message, setMessage] = useState("");

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();

    if (!search.checkIn || !search.checkOut) {
      setMessage("Please select your check-in and check-out dates.");
      return;
    }

    if (getNights(search.checkIn, search.checkOut) < 1) {
      setMessage("Check-out date must be after check-in date.");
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
            A quieter way to stay,{" "}
            <em className="text-pine">beautifully</em> arranged.
          </h1>
          <p className="col-span-4 text-slate2 leading-relaxed pb-3">
            Twenty-four rooms among the pines of Ubud. Reserve directly, pay
            in minutes, and receive your invoice instantly.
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
              <label className={label}>Check-in Date</label>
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
              <label className={label}>Check-out Date</label>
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
              <label className={label}>Guests</label>
              <select
                className={input}
                value={search.guests}
                onChange={(e) =>
                  setSearch({ ...search, guests: Number(e.target.value) })
                }
              >
                {[1, 2, 3, 4].map((number) => (
                  <option key={number} value={number}>
                    {number} {number === 1 ? "guest" : "guests"}
                  </option>
                ))}
              </select>
            </div>

            <button className={btn} type="submit">
              Check Availability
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
              Accommodations
            </p>
            <h2 className="font-serif text-4xl">Rooms at StayEase</h2>
          </div>
          <p className="text-sm text-slate2">
            {formatDate(search.checkIn)} – {formatDate(search.checkOut)} ·{" "}
            {search.guests} guests
          </p>
        </div>

        {filteredRooms.length === 0 ? (
          <div className={`${card} p-10 text-center`}>
            <h3 className="font-serif text-2xl mb-2">
              No rooms match your search
            </h3>
            <p className="text-sm text-slate2">
              Try reducing the number of guests.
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
                      Available
                    </span>
                  </div>

                  <p className="text-sm text-slate2 mb-5">
                    Up to {room.cap} · {room.size}
                  </p>

                  <ul className="text-sm space-y-2 mb-6">
                    {room.am.map((amenity) => (
                      <li key={amenity} className="flex items-center gap-2.5">
                        <span className="w-1 h-1 rounded-full bg-brass" />
                        {amenity}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-5 border-t border-hair flex items-center justify-between gap-3">
                    <div>
                      <span className="font-semibold text-lg">
                        {idr(room.price)}
                      </span>
                      <span className="text-xs text-slate2"> / night</span>
                    </div>
                    <button
                      onClick={() => book(room)}
                      className="text-sm font-semibold text-pine hover:underline underline-offset-4 cursor-pointer"
                    >
                      Book now →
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
      <h1 className="font-serif text-5xl mb-12">Confirm your stay</h1>

      <div className="grid lg:grid-cols-[1fr_420px] gap-14 items-start">
        <form onSubmit={submit} className="space-y-10">
          <section className={`${card} p-8`}>
            <h2 className="font-serif text-2xl mb-6">Guest details</h2>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className={label}>Full name</label>
                <input
                  className={input}
                  value={guest.name}
                  onChange={(e) =>
                    setGuest({ ...guest, name: e.target.value })
                  }
                  placeholder="Your full name"
                  required
                />
              </div>

              <div>
                <label className={label}>Email</label>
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
                <label className={label}>Phone</label>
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
                <label className={label}>Nationality</label>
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
              <label className={label}>Special requests</label>
              <textarea
                rows={3}
                className={`${input} h-auto py-3 resize-none`}
                placeholder="Late arrival, quiet room, extra pillows…"
                value={guest.requests}
                onChange={(e) =>
                  setGuest({ ...guest, requests: e.target.value })
                }
              />
            </div>
          </section>

          <section className={`${card} p-8`}>
            <h2 className="font-serif text-2xl mb-6">Payment method</h2>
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
              This is a simulation. No real payment will be processed.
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
            StayEase Ubud · {search.guests} guests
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
              Invoice
            </div>
            <div className="font-semibold text-lg mt-1">{booking.id}</div>
            <span className="inline-block mt-3 text-xs font-semibold text-pine bg-[#1B4332]/[0.07] border border-pine/20 rounded-full px-3 py-1">
              Simulated Paid
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 py-8 border-b border-hair text-sm">
          <div>
            <div className={label}>Billed to</div>
            <div className="font-semibold">{booking.guest.name}</div>
            <div className="text-slate2">
              {booking.guest.email}
              <br />
              {booking.guest.phone}
            </div>
          </div>
          <div>
            <div className={label}>Stay</div>
            <div className="font-semibold">{booking.roomName}</div>
            <div className="text-slate2">
              {formatDate(booking.checkIn)} – {formatDate(booking.checkOut)}
              <br />
              {booking.nights} nights · {booking.guests} guests
            </div>
          </div>
          <div>
            <div className={label}>Issued</div>
            <div className="font-semibold">{formatDate(booking.createdAt)}</div>
            <div className="text-slate2">
              {booking.paymentMethod}
              <br />
              Demo transaction
            </div>
          </div>
        </div>

        <table className="w-full text-sm mt-8">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-[0.12em] text-slate2 border-b border-hair">
              <th className="pb-3 font-semibold">Description</th>
              <th className="pb-3 font-semibold text-right">Qty</th>
              <th className="pb-3 font-semibold text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="[&_td]:py-4 [&_tr]:border-b [&_tr]:border-hair">
            <tr>
              <td>{booking.roomName} — room charge</td>
              <td className="text-right">{booking.nights}</td>
              <td className="text-right">{idr(booking.subtotal)}</td>
            </tr>
            <tr>
              <td>Service charge (10%)</td>
              <td className="text-right">1</td>
              <td className="text-right">{idr(booking.serviceCharge)}</td>
            </tr>
            <tr>
              <td>Tax PPN (11%)</td>
              <td className="text-right">1</td>
              <td className="text-right">{idr(booking.tax)}</td>
            </tr>
          </tbody>
        </table>

        <div className="flex justify-end mt-6">
          <div className="w-72 text-sm">
            <Row a="Total" b={idr(booking.total)} />
            <div className="flex justify-between items-baseline border-t border-ink mt-4 pt-4">
              <span className="font-semibold">Total paid</span>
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
          Download PDF
        </button>
        <button onClick={() => go("reservations")} className={btn2}>
          My Reservations
        </button>
        <button onClick={() => go("home")} className={btn2}>
          Back to Rooms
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
        setError("Name is required and password must be at least 6 characters.");
        return;
      }

      if (users.some((user) => user.email === normalizedEmail)) {
        setError("This email is already registered. Please log in.");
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
      setError("Email or password is incorrect. Please register first.");
      return;
    }

    onSuccess(found);
  };

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <div className={`${card} p-8`}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brass mb-3">
          Welcome to StayEase
        </p>
        <h1 className="font-serif text-4xl mb-3">
          {mode === "login" ? "Welcome back" : "Create an account"}
        </h1>
        <p className="text-sm text-slate2 mb-8">
          {mode === "login"
            ? "Log in to view your reservations."
            : "Register to create your StayEase demo account."}
        </p>

        <form onSubmit={submit} className="space-y-5">
          {mode === "register" && (
            <div>
              <label className={label}>Full name</label>
              <input
                className={input}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div>
            <label className={label}>Email</label>
            <input
              type="email"
              className={input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className={label}>Password</label>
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
            {mode === "login" ? "Login" : "Create Account"}
          </button>
        </form>

        <p className="text-sm text-slate2 text-center mt-6">
          {mode === "login" ? "Don't have an account?" : "Already registered?"}{" "}
          <button
            onClick={() => {
              setError("");
              setMode(mode === "login" ? "register" : "login");
            }}
            className="text-pine font-semibold underline cursor-pointer"
          >
            {mode === "login" ? "Register" : "Login"}
          </button>
        </p>

        <button onClick={onBack} className={`${btn2} w-full mt-4`}>
          Back to Home
        </button>

        <p className="text-xs text-slate2 mt-6 leading-relaxed">
          Demo only: account details are stored in this browser. Do not use a
          real password. This prototype does not use server authentication.
        </p>
      </div>
    </div>
  );
}

function Reservations({
  bookings,
  onOpen,
  onHome,
}: {
  bookings: SavedBooking[];
  onOpen: (booking: SavedBooking) => void;
  onHome: () => void;
}) {
  return (
    <div className="mx-auto max-w-[1100px] px-8 py-14">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brass mb-3">
        Your account
      </p>
      <h1 className="font-serif text-5xl mb-10">My Reservations</h1>

      {bookings.length === 0 ? (
        <div className={`${card} p-10 text-center`}>
          <h2 className="font-serif text-2xl mb-3">
            No reservations yet
          </h2>
          <p className="text-sm text-slate2 mb-6">
            Your completed demo bookings will appear here.
          </p>
          <button onClick={onHome} className={btn}>
            Explore Rooms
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
                  {booking.nights} nights
                </p>
                <p className="text-xs text-slate2 mt-2">
                  {booking.id} · {booking.guest.name}
                </p>
              </div>
              <div className="md:text-right">
                <p className="font-semibold">{idr(booking.total)}</p>
                <p className="text-xs text-pine mt-1">Simulated Paid</p>
                <button
                  onClick={() => onOpen(booking)}
                  className="text-sm text-pine font-semibold underline mt-3"
                >
                  View Invoice
                </button>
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
    return capacity >= search.guests;
  });

  const startBooking = (room: Room) => {
    setSelectedRoom(room);
    go("checkout");
  };

  const completePayment = (guest: GuestData, paymentMethod: string) => {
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
