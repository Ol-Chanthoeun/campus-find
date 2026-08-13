// src/admin/ManageItems.jsx

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from "firebase/firestore";

import {
  Search,
  Eye,
  Trash2,
  MapPin,
  CalendarDays,
  PackageSearch,
  CheckCircle2,
  User,
  Tag,
} from "lucide-react";

import { db } from "../firebase/firebase";
import ConfirmModal from "../components/ConfirmModal";

function ManageItems() {
  const [items, setItems] = useState([]);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const [error, setError] = useState("");

  const [confirmAction, setConfirmAction] = useState({
    open: false,
    type: "",
    item: null,
    newStatus: "",
  });

  // =====================================================
  // FETCH
  // =====================================================
  useEffect(() => {
    const fetchItems = async () => {
      try {
        setLoading(true);
        setError("");

        const snapshot = await getDocs(
          collection(db, "items")
        );

        const data = snapshot.docs.map((itemDoc) => ({
          id: itemDoc.id,
          ...itemDoc.data(),
        }));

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
        console.error("Fetch items error:", err);

        setError(
          "Failed to load items. Please check Firestore rules."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, []);

  // =====================================================
  // FILTER
  // =====================================================
  const filteredItems = items.filter((item) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      !keyword ||
      item.title?.toLowerCase().includes(keyword) ||
      item.category?.toLowerCase().includes(keyword) ||
      item.location?.toLowerCase().includes(keyword) ||
      item.userName?.toLowerCase().includes(keyword) ||
      item.userEmail?.toLowerCase().includes(keyword);

    const matchesType =
      typeFilter === "all" ||
      item.type === typeFilter;

    const currentStatus =
      item.status || "active";

    const matchesStatus =
      statusFilter === "all" ||
      currentStatus === statusFilter;

    return (
      matchesSearch &&
      matchesType &&
      matchesStatus
    );
  });

  // =====================================================
  // CONFIRM ACTION
  // =====================================================
  const askDelete = (item) => {
    setConfirmAction({
      open: true,
      type: "delete",
      item,
      newStatus: "",
    });
  };

  const askStatus = (item, newStatus) => {
    const currentStatus =
      item.status || "active";

    if (currentStatus === newStatus) {
      return;
    }

    setConfirmAction({
      open: true,
      type: "status",
      item,
      newStatus,
    });
  };

  const closeConfirm = () => {
    if (processingId) return;

    setConfirmAction({
      open: false,
      type: "",
      item: null,
      newStatus: "",
    });
  };

  const executeAction = async () => {
    const item = confirmAction.item;

    if (!item) return;

    try {
      setProcessingId(item.id);

      // DELETE
      if (confirmAction.type === "delete") {
        await deleteDoc(
          doc(db, "items", item.id)
        );

        setItems((prev) =>
          prev.filter(
            (oldItem) =>
              oldItem.id !== item.id
          )
        );
      }

      // STATUS
      if (confirmAction.type === "status") {
        await updateDoc(
          doc(db, "items", item.id),
          {
            status:
              confirmAction.newStatus,
          }
        );

        setItems((prev) =>
          prev.map((oldItem) =>
            oldItem.id === item.id
              ? {
                  ...oldItem,
                  status:
                    confirmAction.newStatus,
                }
              : oldItem
          )
        );
      }

      setConfirmAction({
        open: false,
        type: "",
        item: null,
        newStatus: "",
      });
    } catch (err) {
      console.error(
        "Item action error:",
        err
      );

      alert("Action failed.");
    } finally {
      setProcessingId(null);
    }
  };

  // =====================================================
  // STATS
  // =====================================================
  const totalItems =
    items.length;

  const lostItems =
    items.filter(
      (item) =>
        item.type === "lost"
    ).length;

  const foundItems =
    items.filter(
      (item) =>
        item.type === "found"
    ).length;

  const returnedItems =
    items.filter(
      (item) =>
        item.status === "returned"
    ).length;

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-500">
        Loading items...
      </div>
    );
  }

  return (
    <>
      <div className="min-w-0">
        {/* HEADER */}
        <div className="mb-6 sm:mb-8">
          <p className="text-sm font-semibold text-blue-600 sm:text-base">
            Item Management
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Manage Items
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            View and manage all lost and found item reports.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* STATS */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Items"
            value={totalItems}
          />

          <StatCard
            title="Lost Items"
            value={lostItems}
          />

          <StatCard
            title="Found Items"
            value={foundItems}
          />

          <StatCard
            title="Returned"
            value={returnedItems}
          />
        </div>

        {/* MAIN */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* FILTER */}
          <div className="border-b border-slate-200 p-4 sm:p-5">
            <div className="grid gap-3 lg:grid-cols-[2fr_1fr_1fr_auto]">
              <div className="flex items-center rounded-xl border border-slate-300 px-3">
                <Search
                  size={18}
                  className="shrink-0 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) =>
                    setSearch(
                      e.target.value
                    )
                  }
                  placeholder="Search items..."
                  className="min-w-0 w-full bg-transparent px-3 py-3 text-sm outline-none"
                />
              </div>

              <select
                value={typeFilter}
                onChange={(e) =>
                  setTypeFilter(
                    e.target.value
                  )
                }
                className="rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm"
              >
                <option value="all">
                  All Types
                </option>

                <option value="lost">
                  Lost
                </option>

                <option value="found">
                  Found
                </option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value
                  )
                }
                className="rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm"
              >
                <option value="all">
                  All Status
                </option>

                <option value="active">
                  Active
                </option>

                <option value="claimed">
                  Claimed
                </option>

                <option value="returned">
                  Returned
                </option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setTypeFilter("all");
                  setStatusFilter("all");
                }}
                className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Clear
              </button>
            </div>
          </div>

          {/* =========================================
              MOBILE CARDS
          ========================================= */}
          <div className="divide-y divide-slate-100 md:hidden">
            {filteredItems.map((item) => {
              const status =
                item.status || "active";

              return (
                <article
                  key={item.id}
                  className="p-4"
                >
                  {/* TOP */}
                  <div className="flex items-start gap-3">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={
                          item.title ||
                          "Item"
                        }
                        className="h-14 w-14 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                        <PackageSearch
                          size={22}
                          className="text-slate-400"
                        />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold leading-5 text-slate-900">
                        {item.title ||
                          "Untitled Item"}
                      </h3>

                      <p className="mt-1 text-xs text-blue-600">
                        {item.category ||
                          "No category"}
                      </p>
                    </div>

                    <TypeBadge
                      type={item.type}
                    />
                  </div>

                  {/* INFO */}
                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
                    <MobileInfo
                      icon={
                        <MapPin size={15} />
                      }
                      label="Location"
                      value={
                        item.location || "-"
                      }
                    />

                    <MobileInfo
                      icon={
                        <CalendarDays
                          size={15}
                        />
                      }
                      label="Date"
                      value={item.date || "-"}
                    />

                    <MobileInfo
                      icon={<User size={15} />}
                      label="Reported By"
                      value={
                        item.userName ||
                        "User"
                      }
                    />

                    <MobileInfo
                      icon={<Tag size={15} />}
                      label="Status"
                      value={
                        status
                          .charAt(0)
                          .toUpperCase() +
                        status.slice(1)
                      }
                    />
                  </div>

                  {/* STATUS */}
                  <div className="mt-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Change Status
                    </p>

                    <select
                      value={status}
                      disabled={
                        processingId ===
                        item.id
                      }
                      onChange={(e) =>
                        askStatus(
                          item,
                          e.target.value
                        )
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700"
                    >
                      <option value="active">
                        Active
                      </option>

                      <option value="claimed">
                        Claimed
                      </option>

                      <option value="returned">
                        Returned
                      </option>
                    </select>
                  </div>

                  {/* ACTIONS */}
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Link
                      to={`/items/${item.id}`}
                      className="flex items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-600"
                    >
                      <Eye size={16} />
                      View
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        askDelete(item)
                      }
                      className="flex items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}

            {filteredItems.length === 0 && (
              <div className="px-5 py-14 text-center text-slate-400">
                No items found.
              </div>
            )}
          </div>

          {/* =========================================
              DESKTOP TABLE
          ========================================= */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-5 py-4">
                    Item
                  </th>

                  <th className="px-5 py-4">
                    Type
                  </th>

                  <th className="px-5 py-4">
                    Location
                  </th>

                  <th className="px-5 py-4">
                    Date
                  </th>

                  <th className="px-5 py-4">
                    Status
                  </th>

                  <th className="px-5 py-4 text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredItems.map((item) => {
                  const status =
                    item.status ||
                    "active";

                  return (
                    <tr
                      key={item.id}
                      className="border-t border-slate-100"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {item.title}
                        </p>

                        <p className="text-xs text-slate-400">
                          {item.category}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <TypeBadge
                          type={item.type}
                        />
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {item.location || "-"}
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {item.date || "-"}
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={status}
                          disabled={
                            processingId ===
                            item.id
                          }
                          onChange={(e) =>
                            askStatus(
                              item,
                              e.target.value
                            )
                          }
                          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        >
                          <option value="active">
                            Active
                          </option>

                          <option value="claimed">
                            Claimed
                          </option>

                          <option value="returned">
                            Returned
                          </option>
                        </select>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            to={`/items/${item.id}`}
                            className="flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 font-semibold text-blue-600"
                          >
                            <Eye size={16} />
                            View
                          </Link>

                          <button
                            type="button"
                            onClick={() =>
                              askDelete(item)
                            }
                            className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 font-semibold text-red-600"
                          >
                            <Trash2
                              size={16}
                            />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmAction.open}
        type={
          confirmAction.type === "delete"
            ? "danger"
            : confirmAction.newStatus ===
                "returned"
              ? "success"
              : "warning"
        }
        title={
          confirmAction.type === "delete"
            ? "Delete Item?"
            : "Change Item Status?"
        }
        message={
          confirmAction.type === "delete"
            ? `Are you sure you want to delete "${confirmAction.item?.title || "this item"}"?`
            : `Change "${confirmAction.item?.title || "this item"}" to "${confirmAction.newStatus}"?`
        }
        confirmText={
          confirmAction.type === "delete"
            ? "Delete Item"
            : "Change Status"
        }
        loading={
          processingId ===
          confirmAction.item?.id
        }
        onClose={closeConfirm}
        onConfirm={executeAction}
      />
    </>
  );
}

function StatCard({
  title,
  value,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <p className="text-2xl font-bold text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500 sm:text-sm">
        {title}
      </p>
    </div>
  );
}

function TypeBadge({ type }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
        type === "lost"
          ? "bg-red-100 text-red-600"
          : "bg-green-100 text-green-700"
      }`}
    >
      {type === "lost"
        ? "Lost"
        : "Found"}
    </span>
  );
}

function MobileInfo({
  icon,
  label,
  value,
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5 text-xs text-slate-400">
        {icon}
        {label}
      </div>

      <p className="mt-1 truncate text-sm font-semibold text-slate-700">
        {value}
      </p>
    </div>
  );
}

export default ManageItems;