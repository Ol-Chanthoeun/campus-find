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
} from "lucide-react";

function Home() {
  return (
    <>
      {/* HERO */}
      <section className="bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="mx-auto grid min-h-[620px] max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2">

          {/* LEFT SIDE */}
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

          {/* RIGHT SIDE */}
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xl sm:p-8">
            <div>
              <p className="text-sm font-semibold text-blue-600">
                Quick Search
              </p>

              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                Find an Item
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Search lost and found items reported around campus.
              </p>
            </div>

            {/* Search */}
            <div className="mt-6 flex items-center rounded-xl border border-slate-300 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
              <Search size={21} className="text-slate-400" />

              <input
                type="text"
                placeholder="Search phone, backpack, ID card..."
                className="w-full bg-transparent px-3 py-4 text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>

            {/* Type Buttons */}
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

            {/* Popular Categories */}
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

      {/* STATISTICS */}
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
    </>
  );
}

function CategoryButton({ icon, label }) {
  return (
    <button className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-4 text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600">
      {icon}

      <span className="text-xs font-medium">{label}</span>
    </button>
  );
}

function StatItem({ number, label, textClass }) {
  return (
    <div className="border-slate-200 px-4 py-4 text-center md:border-r md:last:border-r-0">
      <p className={`text-3xl font-bold ${textClass}`}>
        {number}
      </p>

      <p className="mt-1 text-sm font-medium text-slate-600">
        {label}
      </p>
    </div>
  );
}

export default Home;