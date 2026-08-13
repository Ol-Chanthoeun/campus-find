import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";

import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";

function MyPosts() {
  const { currentUser } = useAuth();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // =========================================
  // FETCH MY POSTS
  // =========================================
  useEffect(() => {
    const fetchMyPosts = async () => {
      if (!currentUser) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const postsQuery = query(
          collection(db, "items"),
          where("userId", "==", currentUser.uid)
        );

        const snapshot = await getDocs(postsQuery);

        const myPosts = snapshot.docs.map((itemDoc) => ({
          id: itemDoc.id,
          ...itemDoc.data(),
        }));

        // Newest first
        myPosts.sort((a, b) => {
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

        setPosts(myPosts);
      } catch (err) {
        console.error(
          "Fetch My Posts Error:",
          err
        );

        setError(
          "Failed to load your posts. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyPosts();
  }, [currentUser]);

  // =========================================
  // DELETE
  // =========================================
  const handleDelete = async (post) => {
    // Do not delete completed item
    if (post.status === "returned") {
      alert(
        "Returned items cannot be deleted."
      );

      return;
    }

    // Safer: do not delete approved/claimed item either
    if (post.status === "claimed") {
      alert(
        "This item has an approved claim and cannot be deleted."
      );

      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${post.title}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(post.id);

      await deleteDoc(
        doc(db, "items", post.id)
      );

      setPosts((previousPosts) =>
        previousPosts.filter(
          (item) => item.id !== post.id
        )
      );

      alert(
        "Item deleted successfully."
      );
    } catch (err) {
      console.error(
        "Delete Item Error:",
        err
      );

      alert(
        "Failed to delete item. Please check Firestore rules."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // =========================================
  // COUNTS
  // =========================================
  const activeCount = posts.filter(
    (post) =>
      !post.status ||
      post.status === "active"
  ).length;

  const claimedCount = posts.filter(
    (post) =>
      post.status === "claimed"
  ).length;

  const returnedCount = posts.filter(
    (post) =>
      post.status === "returned"
  ).length;

  // =========================================
  // LOADING
  // =========================================
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-20 text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

          <p className="mt-4 text-lg text-slate-500">
            Loading your posts...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ================= HEADER ================= */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-semibold text-blue-600">
              My Account
            </p>

            <h1 className="mt-2 text-4xl font-bold text-slate-900">
              My Posts
            </h1>

            <p className="mt-3 text-slate-500">
              View and manage the lost and found items you have reported.
            </p>
          </div>

          <Link
            to="/report"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={19} />

            Report Item
          </Link>
        </div>
      </section>

      {/* ================= CONTENT ================= */}
      <section className="mx-auto max-w-7xl px-5 py-12">
        {/* ERROR */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
            {error}
          </div>
        )}

        {/* ================= STATS ================= */}
        {posts.length > 0 && (
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <SummaryCard
              title="Active"
              value={activeCount}
            />

            <SummaryCard
              title="Claimed"
              value={claimedCount}
            />

            <SummaryCard
              title="Returned"
              value={returnedCount}
            />
          </div>
        )}

        {/* ================= EMPTY ================= */}
        {!error &&
          posts.length === 0 && (
            <div className="rounded-3xl border border-slate-200 bg-white px-5 py-20 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
                <Plus
                  size={28}
                  className="text-blue-600"
                />
              </div>

              <h2 className="mt-5 text-2xl font-bold text-slate-900">
                No Posts Yet
              </h2>

              <p className="mx-auto mt-2 max-w-md text-slate-500">
                You haven't reported any lost or found items yet.
              </p>

              <Link
                to="/report"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                <Plus size={18} />

                Report Your First Item
              </Link>
            </div>
          )}

        {/* ================= POSTS ================= */}
        {posts.length > 0 && (
          <>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Your Reported Items
              </h2>

              <p className="text-sm text-slate-500">
                {posts.length}{" "}
                {posts.length === 1
                  ? "post"
                  : "posts"}
              </p>
            </div>

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  deletingId={deletingId}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

// =====================================================
// POST CARD
// =====================================================
function PostCard({
  post,
  deletingId,
  onDelete,
}) {
  const isLost =
    post.type === "lost";

  const status =
    post.status || "active";

  const isClaimed =
    status === "claimed";

  const isReturned =
    status === "returned";

  const canEdit =
    !isClaimed &&
    !isReturned;

  const canDelete =
    !isClaimed &&
    !isReturned;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      {/* IMAGE */}
      <div className="relative h-56 overflow-hidden bg-slate-100">
        {post.imageUrl ? (
          <img
            src={post.imageUrl}
            alt={
              post.title ||
              "Item"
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

        {/* TYPE */}
        <span
          className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold text-white ${
            isLost
              ? "bg-red-500"
              : "bg-green-600"
          }`}
        >
          {isLost
            ? "LOST"
            : "FOUND"}
        </span>

        {/* STATUS */}
        <PostStatusBadge
          status={status}
        />
      </div>

      {/* CONTENT */}
      <div className="p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-blue-600">
          {post.category ||
            "Uncategorized"}
        </p>

        <h3 className="mt-2 line-clamp-1 text-xl font-bold text-slate-900">
          {post.title ||
            "Untitled Item"}
        </h3>

        <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-slate-500">
          {post.description ||
            "No description provided."}
        </p>

        <div className="mt-5 flex items-center gap-2 text-sm text-slate-500">
          <MapPin size={17} />

          <span className="line-clamp-1">
            {post.location ||
              "No location"}
          </span>
        </div>

        <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
          <CalendarDays size={17} />

          <span>
            {post.date ||
              "No date"}
          </span>
        </div>

        {/* STATUS MESSAGE */}
        {isClaimed && (
          <div className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-700">
            <Clock3
              size={17}
              className="mt-0.5 shrink-0"
            />

            <span>
              An ownership claim has been approved. This item is waiting to be returned.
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
              This item has been returned successfully.
            </span>
          </div>
        )}

        {/* ================= ACTIONS ================= */}
        <div className="mt-6 grid grid-cols-3 gap-2 border-t border-slate-100 pt-5">
          {/* VIEW */}
          <Link
            to={`/items/${post.id}`}
            className="flex items-center justify-center gap-1 rounded-lg bg-slate-100 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-200"
          >
            <Eye size={16} />

            View
          </Link>

          {/* EDIT */}
          {canEdit ? (
            <Link
              to={`/edit-item/${post.id}`}
              className="flex items-center justify-center gap-1 rounded-lg bg-blue-50 py-2.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-100"
            >
              <Pencil size={16} />

              Edit
            </Link>
          ) : (
            <button
              type="button"
              disabled
              title="This item can no longer be edited."
              className="flex cursor-not-allowed items-center justify-center gap-1 rounded-lg bg-slate-100 py-2.5 text-sm font-semibold text-slate-400"
            >
              <Pencil size={16} />

              Edit
            </button>
          )}

          {/* DELETE */}
          <button
            type="button"
            onClick={() =>
              onDelete(post)
            }
            disabled={
              !canDelete ||
              deletingId === post.id
            }
            title={
              canDelete
                ? "Delete item"
                : "Claimed or returned items cannot be deleted."
            }
            className={`flex items-center justify-center gap-1 rounded-lg py-2.5 text-sm font-semibold transition ${
              canDelete
                ? "bg-red-50 text-red-600 hover:bg-red-100"
                : "cursor-not-allowed bg-slate-100 text-slate-400"
            }`}
          >
            <Trash2 size={16} />

            {deletingId ===
            post.id
              ? "..."
              : "Delete"}
          </button>
        </div>
      </div>
    </article>
  );
}

// =====================================================
// STATUS BADGE
// =====================================================
function PostStatusBadge({
  status,
}) {
  if (status === "returned") {
    return (
      <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-green-600 px-3 py-1.5 text-xs font-bold text-white shadow">
        <CheckCircle2
          size={13}
        />

        RETURNED
      </span>
    );
  }

  if (status === "claimed") {
    return (
      <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1.5 text-xs font-bold text-white shadow">
        <Clock3 size={13} />

        CLAIMED
      </span>
    );
  }

  return (
    <span className="absolute right-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-blue-600 shadow">
      ACTIVE
    </span>
  );
}

// =====================================================
// SUMMARY CARD
// =====================================================
function SummaryCard({
  title,
  value,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-3xl font-bold text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-sm font-medium text-slate-500">
        {title}
      </p>
    </div>
  );
}

export default MyPosts;