// src/pages/Home.jsx

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  collection,
  getDocs,
} from "firebase/firestore";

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
  RotateCcw,
} from "lucide-react";

import { db } from "../firebase/firebase";

function Home() {
  const [items, setItems] = useState([]);

  const [search, setSearch] = useState("");
  const [activeSearch, setActiveSearch] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const searchResultRef = useRef(null);

  // =====================================================
  // LOAD FIRESTORE ITEMS
  // =====================================================
  useEffect(() => {
    const fetchItems = async () => {
      try {
        setLoading(true);
        setError("");

        const snapshot = await getDocs(
          collection(db, "items")
        );

        const data = snapshot.docs.map(
          (itemDoc) => ({
            id: itemDoc.id,
            ...itemDoc.data(),
          })
        );

        // newest first
        data.sort((a, b) => {
          const aTime =
            a.createdAt?.toMillis?.() ??
            a.createdAt?.seconds ??
            0;

          const bTime =
            b.createdAt?.toMillis?.() ??
            b.createdAt?.seconds ??
            0;

          return bTime - aTime;
        });

        setItems(data);
      } catch (err) {
        console.error(
          "Home fetch items error:",
          err
        );

        setError(
          "Failed to load CampusFind items."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, []);

  // =====================================================
  // RECENT LOST
  // =====================================================
  const recentLostItems =
    useMemo(() => {
      return items
        .filter(
          (item) =>
            item.type === "lost" &&
            item.status !== "returned"
        )
        .slice(0, 3);
    }, [items]);

  // =====================================================
  // RECENT FOUND
  // =====================================================
  const recentFoundItems =
    useMemo(() => {
      return items
        .filter(
          (item) =>
            item.type === "found" &&
            item.status !== "returned"
        )
        .slice(0, 3);
    }, [items]);

  // =====================================================
  // STATISTICS
  // =====================================================
  const totalLost =
    items.filter(
      (item) =>
        item.type === "lost"
    ).length;

  const totalFound =
    items.filter(
      (item) =>
        item.type === "found"
    ).length;

  const totalReturned =
    items.filter(
      (item) =>
        item.status === "returned"
    ).length;

  const totalActive =
    items.filter(
      (item) =>
        item.status !== "returned"
    ).length;

  // =====================================================
  // SEARCH RESULTS
  // =====================================================
  const searchResults =
    useMemo(() => {
      const keyword =
        activeSearch
          .trim()
          .toLowerCase();

      if (!keyword) {
        return [];
      }

      return items.filter((item) => {
        return (
          item.title
            ?.toLowerCase()
            .includes(keyword) ||
          item.category
            ?.toLowerCase()
            .includes(keyword) ||
          item.location
            ?.toLowerCase()
            .includes(keyword) ||
          item.description
            ?.toLowerCase()
            .includes(keyword) ||
          item.type
            ?.toLowerCase()
            .includes(keyword)
        );
      });
    }, [
      activeSearch,
      items,
    ]);

  // =====================================================
  // SEARCH
  // =====================================================
  const handleSearch = (event) => {
    event.preventDefault();

    const keyword =
      search.trim();

    if (!keyword) {
      return;
    }

    setActiveSearch(keyword);

    setTimeout(() => {
      searchResultRef.current?.scrollIntoView(
        {
          behavior: "smooth",
          block: "start",
        }
      );
    }, 50);
  };

  // =====================================================
  // CATEGORY SEARCH
  // =====================================================
  const handleCategorySearch =
    (category) => {
      setSearch(category);
      setActiveSearch(category);

      setTimeout(() => {
        searchResultRef.current?.scrollIntoView(
          {
            behavior: "smooth",
            block: "start",
          }
        );
      }, 50);
    };

  // =====================================================
  // CLEAR SEARCH
  // =====================================================
  const clearSearch = () => {
    setSearch("");
    setActiveSearch("");
  };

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
              Report lost items,
              discover found belongings,
              and reconnect with your
              belongings quickly and
              safely around campus.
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
            <p className="text-sm font-semibold text-blue-600">
              Quick Search
            </p>

            <h2 className="mt-1 text-2xl font-bold text-slate-900">
              Find an Item
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Search lost and found
              items reported around
              campus.
            </p>

            {/* SEARCH */}
            <form
              onSubmit={handleSearch}
            >
              <div className="mt-6 flex items-center rounded-xl border border-slate-300 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                <Search
                  size={21}
                  className="shrink-0 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value
                    )
                  }
                  placeholder="Search phone, backpack, ID card..."
                  className="min-w-0 w-full bg-transparent px-3 py-4 text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>

              {/* SEARCH BY TYPE */}
              <div className="mt-6">
                <p className="mb-3 text-sm font-semibold text-slate-700">
                  Search by type
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/lost"
                    className="rounded-xl border border-red-100 bg-red-50 px-4 py-4 transition hover:border-red-200 hover:bg-red-100"
                  >
                    <p className="font-semibold text-red-600">
                      Lost Items
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Browse missing items
                    </p>
                  </Link>

                  <Link
                    to="/found"
                    className="rounded-xl border border-green-100 bg-green-50 px-4 py-4 transition hover:border-green-200 hover:bg-green-100"
                  >
                    <p className="font-semibold text-green-600">
                      Found Items
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Browse found items
                    </p>
                  </Link>
                </div>
              </div>

              {/* CATEGORIES */}
              <div className="mt-6">
                <p className="mb-3 text-sm font-semibold text-slate-700">
                  Popular Categories
                </p>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <CategoryButton
                    icon={
                      <Smartphone
                        size={19}
                      />
                    }
                    label="Electronics"
                    onClick={() =>
                      handleCategorySearch(
                        "Electronics"
                      )
                    }
                  />

                  <CategoryButton
                    icon={
                      <CreditCard
                        size={19}
                      />
                    }
                    label="ID Cards"
                    onClick={() =>
                      handleCategorySearch(
                        "ID"
                      )
                    }
                  />

                  <CategoryButton
                    icon={
                      <Backpack
                        size={19}
                      />
                    }
                    label="Bags"
                    onClick={() =>
                      handleCategorySearch(
                        "Bags"
                      )
                    }
                  />

                  <CategoryButton
                    icon={
                      <KeyRound
                        size={19}
                      />
                    }
                    label="Keys"
                    onClick={() =>
                      handleCategorySearch(
                        "Keys"
                      )
                    }
                  />
                </div>
              </div>

              <button
                type="submit"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 font-semibold text-white transition hover:bg-blue-600"
              >
                Search Items
                <ArrowRight size={19} />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ================= SEARCH RESULTS ================= */}
      {activeSearch && (
        <section
          ref={searchResultRef}
          className="border-y border-slate-200 bg-white py-16"
        >
          <div className="mx-auto max-w-7xl px-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-semibold text-blue-600">
                  Search Results
                </p>

                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  Results for "
                  {activeSearch}"
                </h2>

                <p className="mt-2 text-slate-500">
                  {searchResults.length}{" "}
                  {searchResults.length === 1
                    ? "item"
                    : "items"}{" "}
                  found.
                </p>
              </div>

              <button
                type="button"
                onClick={clearSearch}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                <RotateCcw size={17} />
                Clear Search
              </button>
            </div>

            {searchResults.length > 0 ? (
              <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {searchResults.map(
                  (item) => (
                    <HomeItemCard
                      key={item.id}
                      item={item}
                    />
                  )
                )}
              </div>
            ) : (
              <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-16 text-center">
                <SearchCheck
                  size={40}
                  className="mx-auto text-slate-300"
                />

                <h3 className="mt-4 text-xl font-bold text-slate-800">
                  No matching items
                </h3>

                <p className="mt-2 text-slate-500">
                  Try searching by another
                  item name, category, or
                  location.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ================= STATISTICS ================= */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-5 py-8 md:grid-cols-4">
          <StatItem
            number={totalLost}
            label="Lost Items"
            textClass="text-red-600"
          />

          <StatItem
            number={totalFound}
            label="Found Items"
            textClass="text-green-600"
          />

          <StatItem
            number={totalReturned}
            label="Items Returned"
            textClass="text-blue-600"
          />

          <StatItem
            number={totalActive}
            label="Active Reports"
            textClass="text-indigo-600"
          />
        </div>
      </section>

      {/* ================= RECENT LOST ITEMS ================= */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-10 flex items-end justify-between gap-4">
            <div>
              <p className="font-semibold text-red-500">
                Recently Reported
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                Recent Lost Items
              </h2>

              <p className="mt-2 text-slate-500">
                Check recently reported
                lost belongings around
                campus.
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

          {loading ? (
            <LoadingBox />
          ) : recentLostItems.length > 0 ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {recentLostItems.map(
                (item) => (
                  <HomeItemCard
                    key={item.id}
                    item={item}
                  />
                )
              )}
            </div>
          ) : (
            <EmptyBox
              text="No lost items have been reported yet."
            />
          )}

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
                Browse items recently
                found by students around
                campus.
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

          {loading ? (
            <LoadingBox />
          ) : recentFoundItems.length > 0 ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {recentFoundItems.map(
                (item) => (
                  <HomeItemCard
                    key={item.id}
                    item={item}
                  />
                )
              )}
            </div>
          ) : (
            <EmptyBox
              text="No found items have been reported yet."
            />
          )}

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
            <p className="font-semibold text-blue-600">
              Simple Process
            </p>

            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              How CampusFind Works
            </h2>

            <p className="mt-3 leading-7 text-slate-500">
              Report, search, claim, and
              safely return lost
              belongings in a few simple
              steps.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <StepCard
              icon={
                <PlusCircle size={25} />
              }
              number="01"
              title="Report"
              description="Report an item that you lost or found around campus."
            />

            <StepCard
              icon={
                <SearchCheck size={25} />
              }
              number="02"
              title="Search"
              description="Browse and search reported items by category and location."
            />

            <StepCard
              icon={
                <Handshake size={25} />
              }
              number="03"
              title="Claim"
              description="Send a claim request when you recognize your lost item."
            />

            <StepCard
              icon={
                <ShieldCheck size={25} />
              }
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
              Help the CampusFind
              community by reporting it.
              Your report may help someone
              recover an important
              belonging.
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

      {/* ERROR */}
      {error && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600 shadow-lg">
          {error}
        </div>
      )}
    </>
  );
}

/* ================= CATEGORY BUTTON ================= */

function CategoryButton({
  icon,
  label,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-4 text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
    >
      {icon}

      <span className="text-xs font-medium">
        {label}
      </span>
    </button>
  );
}

/* ================= STAT ================= */

function StatItem({
  number,
  label,
  textClass,
}) {
  return (
    <div className="border-slate-200 px-4 py-4 text-center md:border-r md:last:border-r-0">
      <p
        className={`text-3xl font-bold ${textClass}`}
      >
        {number}
      </p>

      <p className="mt-1 text-sm font-medium text-slate-600">
        {label}
      </p>
    </div>
  );
}

/* ================= ITEM CARD ================= */

function HomeItemCard({
  item,
}) {
  const isLost =
    item.type === "lost";

  const isReturned =
    item.status === "returned";

  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* IMAGE */}
      <div className="relative h-56 overflow-hidden bg-slate-100">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={
              item.title || "Item"
            }
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">
            <PackageSearch size={38} />
          </div>
        )}

        <span
          className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-bold text-white ${
            isReturned
              ? "bg-blue-600"
              : isLost
                ? "bg-red-500"
                : "bg-green-500"
          }`}
        >
          {isReturned
            ? "Returned"
            : isLost
              ? "Lost"
              : "Found"}
        </span>
      </div>

      {/* CONTENT */}
      <div className="p-5">
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 text-xl font-bold text-slate-900">
            {item.title ||
              "Untitled Item"}
          </h3>

          <span className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
            {item.category ||
              "Other"}
          </span>
        </div>

        <div className="mt-4 space-y-3 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <MapPin
              size={17}
              className="shrink-0 text-slate-400"
            />

            <span className="truncate">
              {item.location ||
                "Unknown location"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <CalendarDays
              size={17}
              className="shrink-0 text-slate-400"
            />

            <span>
              {formatItemDate(
                item.date
              )}
            </span>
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

function StepCard({
  icon,
  number,
  title,
  description,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
          {icon}
        </div>

        <span className="text-3xl font-bold text-slate-100">
          {number}
        </span>
      </div>

      <h3 className="text-xl font-bold text-slate-900">
        {title}
      </h3>

      <p className="mt-2 leading-7 text-slate-500">
        {description}
      </p>
    </div>
  );
}

/* ================= LOADING ================= */

function LoadingBox() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center text-slate-400">
      Loading items...
    </div>
  );
}

/* ================= EMPTY ================= */

function EmptyBox({
  text,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center text-slate-400">
      {text}
    </div>
  );
}

/* ================= FORMAT DATE ================= */

function formatItemDate(value) {
  if (!value) {
    return "No date";
  }

  try {
    const date =
      new Date(
        `${value}T00:00:00`
      );

    return date.toLocaleDateString(
      "en-US",
      {
        month: "long",
        day: "numeric",
        year: "numeric",
      }
    );
  } catch {
    return value;
  }
}

export default Home;