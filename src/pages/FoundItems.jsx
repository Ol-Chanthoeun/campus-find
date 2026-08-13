import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import {
  Search,
  MapPin,
  CalendarDays,
  CheckCircle2,
  Clock3,
} from "lucide-react";

import { db } from "../firebase/firebase";

function FoundItems() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================================
  // FETCH FOUND ITEMS
  // =========================================
  useEffect(() => {
    const fetchFoundItems = async () => {
      try {
        setLoading(true);
        setError("");

        const q = query(
          collection(db, "items"),
          where("type", "==", "found")
        );

        const snapshot = await getDocs(q);

        const data = snapshot.docs.map((itemDoc) => ({
          id: itemDoc.id,
          ...itemDoc.data(),
        }));

        // Newest first
        data.sort((a, b) => {
          const aTime =
            a.createdAt?.seconds ??
            a.createdAt?.toMillis?.() ??
            0;

          const bTime =
            b.createdAt?.seconds ??
            b.createdAt?.toMillis?.() ??
            0;

          return bTime - aTime;
        });

        setItems(data);
      } catch (err) {
        console.error(
          "Fetch found items error:",
          err
        );

        setError(
          "Failed to load found items."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchFoundItems();
  }, []);

  // =========================================
  // SEARCH + FILTER
  // =========================================
  const filteredItems = items.filter((item) => {
    const keyword =
      search.trim().toLowerCase();

    const matchesSearch =
      !keyword ||
      item.title
        ?.toLowerCase()
        .includes(keyword) ||
      item.category
        ?.toLowerCase()
        .includes(keyword) ||
      item.location
        ?.toLowerCase()
        .includes(keyword);

    const currentStatus =
      item.status || "active";

    const matchesStatus =
      statusFilter === "all" ||
      currentStatus === statusFilter;

    return (
      matchesSearch &&
      matchesStatus
    );
  });

  // =========================================
  // COUNTS
  // =========================================
  const activeCount = items.filter(
    (item) =>
      !item.status ||
      item.status === "active"
  ).length;

  const claimedCount = items.filter(
    (item) =>
      item.status === "claimed"
  ).length;

  const returnedCount = items.filter(
    (item) =>
      item.status === "returned"
  ).length;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ================= HEADER ================= */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12">
          <p className="font-semibold text-green-600">
            CampusFind
          </p>

          <h1 className="mt-2 text-4xl font-bold text-slate-900">
            Found Items
          </h1>

          <p className="mt-3 max-w-2xl text-slate-600">
            Browse items that students have found around campus.
          </p>
        </div>
      </section>

      {/* ================= CONTENT ================= */}
      <section className="mx-auto max-w-7xl px-5 py-10">
        {/* STATISTICS */}
        <div className="mb-7 grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Available"
            value={activeCount}
            type="active"
          />

          <StatCard
            title="Claimed"
            value={claimedCount}
            type="claimed"
          />

          <StatCard
            title="Returned"
            value={returnedCount}
            type="returned"
          />
        </div>

        {/* SEARCH + STATUS */}
        <div className="mb-8 grid gap-4 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
              placeholder="Search found items..."
              className="w-full rounded-xl border border-slate-300 bg-white py-4 pl-12 pr-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value
              )
            }
            className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
          >
            <option value="all">
              All Status
            </option>

            <option value="active">
              Available
            </option>

            <option value="claimed">
              Claimed
            </option>

            <option value="returned">
              Returned
            </option>
          </select>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="py-20 text-center text-slate-500">
            Loading found items...
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
            {error}
          </div>
        )}

        {/* EMPTY */}
        {!loading &&
          !error &&
          filteredItems.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white py-20 text-center">
              <h2 className="text-xl font-bold text-slate-800">
                No found items
              </h2>

              <p className="mt-2 text-slate-500">
                No items match your current search or filter.
              </p>
            </div>
          )}

        {/* ITEMS */}
        {!loading && !error && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <FoundItemCard
                key={item.id}
                item={item}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// =========================================
// FOUND ITEM CARD
// =========================================
function FoundItemCard({
  item,
}) {
  const itemStatus =
    item.status || "active";

  const isClaimed =
    itemStatus === "claimed";

  const isReturned =
    itemStatus === "returned";

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      {/* IMAGE */}
      <div className="relative h-56 bg-slate-100">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={
              item.title ||
              "Found item"
            }
            className={`h-full w-full object-cover ${
              isReturned
                ? "opacity-75"
                : ""
            }`}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">
            No Image
          </div>
        )}

        {/* STATUS BADGE */}
        <ItemStatusBadge
          status={itemStatus}
        />
      </div>

      {/* INFO */}
      <div className="p-5">
        <p className="text-sm font-semibold text-blue-600">
          {item.category ||
            "Other"}
        </p>

        <h2 className="mt-1 text-xl font-bold text-slate-900">
          {item.title ||
            "Untitled Item"}
        </h2>

        <div className="mt-4 space-y-2 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <MapPin size={16} />

            <span>
              {item.location ||
                "No location"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <CalendarDays
              size={16}
            />

            <span>
              {item.date ||
                "No date"}
            </span>
          </div>
        </div>

        {/* STATUS MESSAGE */}
        {isClaimed && (
          <div className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-700">
            <Clock3
              size={17}
              className="mt-0.5 shrink-0"
            />

            <span>
              A claim has been approved. This item is waiting to be returned.
            </span>
          </div>
        )}

        {isReturned && (
          <div className="mt-5 flex items-start gap-2 rounded-xl bg-green-50 p-3 text-sm text-green-700">
            <CheckCircle2
              size={17}
              className="mt-0.5 shrink-0"
            />

            <span>
              This item has been returned to its owner.
            </span>
          </div>
        )}

        {/* VIEW */}
        <Link
          to={`/items/${item.id}`}
          className={`mt-5 block rounded-xl px-4 py-3 text-center font-semibold transition ${
            isReturned
              ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {isReturned
            ? "View Returned Item"
            : "View Details"}
        </Link>
      </div>
    </article>
  );
}

// =========================================
// STATUS BADGE
// =========================================
function ItemStatusBadge({
  status,
}) {
  if (
    status === "returned"
  ) {
    return (
      <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-green-600 px-3 py-1.5 text-xs font-bold text-white shadow">
        <CheckCircle2
          size={13}
        />

        RETURNED
      </span>
    );
  }

  if (
    status === "claimed"
  ) {
    return (
      <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1.5 text-xs font-bold text-white shadow">
        <Clock3 size={13} />

        CLAIMED
      </span>
    );
  }

  return (
    <span className="absolute left-4 top-4 rounded-full bg-green-600 px-3 py-1.5 text-xs font-bold text-white shadow">
      FOUND
    </span>
  );
}

// =========================================
// STAT CARD
// =========================================
function StatCard({
  title,
  value,
  type,
}) {
  let icon;

  if (
    type === "returned"
  ) {
    icon = (
      <CheckCircle2
        size={21}
      />
    );
  } else if (
    type === "claimed"
  ) {
    icon = (
      <Clock3
        size={21}
      />
    );
  } else {
    icon = (
      <Search size={21} />
    );
  }

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        {icon}
      </div>

      <div>
        <p className="text-2xl font-bold text-slate-900">
          {value}
        </p>

        <p className="text-sm text-slate-500">
          {title}
        </p>
      </div>
    </div>
  );
}

export default FoundItems;