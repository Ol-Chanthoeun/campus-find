import { Link } from "react-router-dom";

import {
  Search,
  PlusCircle,
  PackageSearch,
  Smartphone,
  CreditCard,
  Backpack,
  KeyRound,
  ArrowRight,
  MapPin,
  CalendarDays,
  SearchCheck,
  Handshake,
  ShieldCheck,
} from "lucide-react";

function Home() {
  const recentLostItems = [
    {
      id: 1,
      title: "Black Backpack",
      category: "Bags",
      location: "University Library",
      date: "August 8, 2026",
      image:
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: 2,
      title: "Samsung Phone",
      category: "Electronics",
      location: "Building B",
      date: "August 9, 2026",
      image:
        "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: 3,
      title: "Student ID Card",
      category: "Cards & IDs",
      location: "Cafeteria",
      date: "August 10, 2026",
      image:
        "https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=800&q=80",
    },
  ];

  const recentFoundItems = [
    {
      id: 4,
      title: "Silver Key",
      category: "Keys",
      location: "Parking Area",
      date: "August 9, 2026",
      image:
        "https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: 5,
      title: "Water Bottle",
      category: "Others",
      location: "Room 302",
      date: "August 10, 2026",
      image:
        "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: 6,
      title: "Black Wallet",
      category: "Wallet",
      location: "Campus Garden",
      date: "August 10, 2026",
      image:
        "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80",
    },
  ];

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="bg-linear-to-br from-blue-50 via-white to-indigo-50">
        <div className="mx-auto grid min-h-150 max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-2">
          {/* LEFT */}
          <div>
            <span className="inline-block rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-600">
              University Lost & Found Platform
            </span>

            <h1 className="mt-6 max-w-xl text-4xl font-bold leading-tight text-slate-900 sm:text-5xl lg:text-[58px]">
              Lost Something?
              <span className="mt-2 block text-blue-600">
                Find It With CampusFind.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Report lost items, discover found belongings, and reconnect with
              your belongings quickly and safely around campus.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/report"
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                <PlusCircle size={20} />
                Report an Item
              </Link>

              <Link
                to="/lost"
                className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
              >
                <PackageSearch size={20} />
                Browse Items
              </Link>
            </div>
          </div>

          {/* RIGHT */}
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xl sm:p-8">
            <p className="text-sm font-semibold text-blue-600">Quick Search</p>

            <h2 className="mt-1 text-2xl font-bold text-slate-900">
              Find an Item
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Search lost and found items reported around campus.
            </p>

            {/* Search */}
            <div className="mt-6 flex items-center rounded-xl border border-slate-300 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
              <Search size={21} className="text-slate-400" />

              <input
                type="text"
                placeholder="Search phone, backpack, ID card..."
                className="w-full bg-transparent px-3 py-4 text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>

            {/* Search by type */}
            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold text-slate-700">
                Search by type
              </p>

              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/lost"
                  className="rounded-xl border border-red-100 bg-red-50 px-4 py-4 transition hover:border-red-200 hover:bg-red-100"
                >
                  <p className="font-semibold text-red-600">Lost Items</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Browse missing items
                  </p>
                </Link>

                <Link
                  to="/found"
                  className="rounded-xl border border-green-100 bg-green-50 px-4 py-4 transition hover:border-green-200 hover:bg-green-100"
                >
                  <p className="font-semibold text-green-600">Found Items</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Browse found items
                  </p>
                </Link>
              </div>
            </div>

            {/* Categories */}
            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold text-slate-700">
                Popular Categories
              </p>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <CategoryButton
                  icon={<Smartphone size={19} />}
                  label="Electronics"
                />

                <CategoryButton
                  icon={<CreditCard size={19} />}
                  label="ID Cards"
                />

                <CategoryButton
                  icon={<Backpack size={19} />}
                  label="Bags"
                />

                <CategoryButton
                  icon={<KeyRound size={19} />}
                  label="Keys"
                />
              </div>
            </div>

            <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 font-semibold text-white transition hover:bg-blue-600">
              Search Items
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
      </section>

      {/* ================= STATISTICS ================= */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-5 py-8 md:grid-cols-4">
          <StatItem
            number="24"
            label="Lost Items"
            textClass="text-red-600"
          />

          <StatItem
            number="18"
            label="Found Items"
            textClass="text-green-600"
          />

          <StatItem
            number="12"
            label="Items Returned"
            textClass="text-blue-600"
          />

          <StatItem
            number="45"
            label="Students"
            textClass="text-indigo-600"
          />
        </div>
      </section>

      {/* ================= RECENT LOST ITEMS ================= */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-10 flex items-end justify-between gap-4">
            <div>
              <p className="font-semibold text-red-500">Recently Reported</p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                Recent Lost Items
              </h2>

              <p className="mt-2 text-slate-500">
                Check recently reported lost belongings around campus.
              </p>
            </div>

            <Link
              to="/lost"
              className="hidden items-center gap-2 font-semibold text-blue-600 hover:text-blue-700 sm:flex"
            >
              View All
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {recentLostItems.map((item) => (
              <HomeItemCard key={item.id} item={item} type="Lost" />
            ))}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Link
              to="/lost"
              className="inline-flex items-center gap-2 font-semibold text-blue-600"
            >
              View All Lost Items
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ================= RECENT FOUND ITEMS ================= */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-10 flex items-end justify-between gap-4">
            <div>
              <p className="font-semibold text-green-600">
                Recently Discovered
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                Recent Found Items
              </h2>

              <p className="mt-2 text-slate-500">
                Browse items recently found by students around campus.
              </p>
            </div>

            <Link
              to="/found"
              className="hidden items-center gap-2 font-semibold text-blue-600 hover:text-blue-700 sm:flex"
            >
              View All
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {recentFoundItems.map((item) => (
              <HomeItemCard key={item.id} item={item} type="Found" />
            ))}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Link
              to="/found"
              className="inline-flex items-center gap-2 font-semibold text-blue-600"
            >
              View All Found Items
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="font-semibold text-blue-600">Simple Process</p>

            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              How CampusFind Works
            </h2>

            <p className="mt-3 leading-7 text-slate-500">
              Report, search, claim, and safely return lost belongings in a few
              simple steps.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <StepCard
              icon={<PlusCircle size={25} />}
              number="01"
              title="Report"
              description="Report an item that you lost or found around campus."
            />

            <StepCard
              icon={<SearchCheck size={25} />}
              number="02"
              title="Search"
              description="Browse and search reported items by category and location."
            />

            <StepCard
              icon={<Handshake size={25} />}
              number="03"
              title="Claim"
              description="Send a claim request when you recognize your lost item."
            />

            <StepCard
              icon={<ShieldCheck size={25} />}
              number="04"
              title="Return"
              description="Verify ownership and safely return the item to its owner."
            />
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="bg-blue-600 py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-5 text-center lg:flex-row lg:text-left">
          <div>
            <h2 className="text-3xl font-bold text-white">
              Lost or Found Something?
            </h2>

            <p className="mt-3 max-w-2xl leading-7 text-blue-100">
              Help the CampusFind community by reporting it. Your report may
              help someone recover an important belonging.
            </p>
          </div>

          <Link
            to="/report"
            className="flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-blue-600 transition hover:bg-blue-50"
          >
            <PlusCircle size={20} />
            Report an Item
          </Link>
        </div>
      </section>
    </>
  );
}

/* ================= CATEGORY BUTTON ================= */

function CategoryButton({ icon, label }) {
  return (
    <button className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-4 text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600">
      {icon}
      <span className="text-xs font-medium">{label}</span>
    </button>
  );
}

/* ================= STAT CARD ================= */

function StatItem({ number, label, textClass }) {
  return (
    <div className="border-slate-200 px-4 py-4 text-center md:border-r md:last:border-r-0">
      <p className={`text-3xl font-bold ${textClass}`}>{number}</p>

      <p className="mt-1 text-sm font-medium text-slate-600">{label}</p>
    </div>
  );
}

/* ================= ITEM CARD ================= */

function HomeItemCard({ item, type }) {
  const isLost = type === "Lost";

  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Image */}
      <div className="relative overflow-hidden">
        <img
          src={item.image}
          alt={item.title}
          className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
        />

        <span
          className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-bold ${
            isLost
              ? "bg-red-500 text-white"
              : "bg-green-500 text-white"
          }`}
        >
          {type}
        </span>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className="text-xl font-bold text-slate-900">{item.title}</h3>

          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
            {item.category}
          </span>
        </div>

        <div className="mt-4 space-y-3 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <MapPin size={17} className="text-slate-400" />
            <span>{item.location}</span>
          </div>

          <div className="flex items-center gap-2">
            <CalendarDays size={17} className="text-slate-400" />
            <span>{item.date}</span>
          </div>
        </div>

        <Link
          to={`/items/${item.id}`}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 font-semibold text-slate-700 transition hover:border-blue-600 hover:bg-blue-600 hover:text-white"
        >
          View Details
          <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}

/* ================= STEP CARD ================= */

function StepCard({ icon, number, title, description }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
          {icon}
        </div>

        <span className="text-3xl font-bold text-slate-100">{number}</span>
      </div>

      <h3 className="text-xl font-bold text-slate-900">{title}</h3>

      <p className="mt-2 leading-7 text-slate-500">{description}</p>
    </div>
  );
}

export default Home;