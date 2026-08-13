import { useEffect, useState } from "react";
import {
  Link,
  useParams,
} from "react-router-dom";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  Tag,
  User,
  Mail,
  ShieldCheck,
  Clock,
  CheckCircle2,
  PackageCheck,
  SearchCheck,
} from "lucide-react";

import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";

function ItemDetails() {
  const { id } = useParams();

  const { currentUser } = useAuth();

  const [item, setItem] =
    useState(null);

  const [
    existingClaim,
    setExistingClaim,
  ] = useState(null);

  const [
    existingRecovery,
    setExistingRecovery,
  ] = useState(null);

  const [loading, setLoading] =
    useState(true);

  const [
    checkingRequest,
    setCheckingRequest,
  ] = useState(false);

  const [error, setError] =
    useState("");

  // =========================================
  // LOAD ITEM
  // =========================================
  useEffect(() => {
    const fetchItem = async () => {
      if (!id) return;

      try {
        setLoading(true);
        setError("");

        const itemRef = doc(
          db,
          "items",
          id
        );

        const snapshot =
          await getDoc(itemRef);

        if (!snapshot.exists()) {
          setError(
            "Item not found."
          );

          return;
        }

        setItem({
          id: snapshot.id,
          ...snapshot.data(),
        });
      } catch (err) {
        console.error(
          "Item details error:",
          err
        );

        setError(
          "Failed to load item."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  // =========================================
  // CHECK EXISTING CLAIM / RECOVERY
  // =========================================
  useEffect(() => {
    const checkExistingRequest =
      async () => {
        if (
          !currentUser ||
          !item?.id
        ) {
          return;
        }

        // Owner does not need this check
        if (
          item.userId ===
          currentUser.uid
        ) {
          return;
        }

        try {
          setCheckingRequest(true);

          // =================================
          // FOUND ITEM -> CHECK CLAIM
          // =================================
          if (
            item.type === "found"
          ) {
            const claimQuery =
              query(
                collection(
                  db,
                  "claims"
                ),

                where(
                  "itemId",
                  "==",
                  item.id
                ),

                where(
                  "claimantId",
                  "==",
                  currentUser.uid
                )
              );

            const claimSnapshot =
              await getDocs(
                claimQuery
              );

            if (
              !claimSnapshot.empty
            ) {
              const claimDoc =
                claimSnapshot.docs[0];

              setExistingClaim({
                id: claimDoc.id,
                ...claimDoc.data(),
              });
            } else {
              setExistingClaim(
                null
              );
            }
          }

          // =================================
          // LOST ITEM -> CHECK RECOVERY
          // =================================
          if (
            item.type === "lost"
          ) {
            const recoveryQuery =
              query(
                collection(
                  db,
                  "recoveries"
                ),

                where(
                  "itemId",
                  "==",
                  item.id
                ),

                where(
                  "finderId",
                  "==",
                  currentUser.uid
                )
              );

            const recoverySnapshot =
              await getDocs(
                recoveryQuery
              );

            if (
              !recoverySnapshot.empty
            ) {
              const recoveryDoc =
                recoverySnapshot
                  .docs[0];

              setExistingRecovery({
                id:
                  recoveryDoc.id,

                ...recoveryDoc.data(),
              });
            } else {
              setExistingRecovery(
                null
              );
            }
          }
        } catch (err) {
          console.error(
            "Check request error:",
            err
          );
        } finally {
          setCheckingRequest(false);
        }
      };

    checkExistingRequest();
  }, [
    currentUser,
    item,
  ]);

  // =========================================
  // LOADING
  // =========================================
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-32 text-center">
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

        <p className="mt-4 text-lg text-slate-500">
          Loading item...
        </p>
      </div>
    );
  }

  // =========================================
  // ERROR
  // =========================================
  if (
    error ||
    !item
  ) {
    return (
      <div className="min-h-screen bg-slate-50 px-5 py-32 text-center">
        <h1 className="text-3xl font-bold text-slate-900">
          Item Not Found
        </h1>

        <p className="mt-3 text-slate-500">
          {error}
        </p>

        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white"
        >
          Back Home
        </Link>
      </div>
    );
  }

  const isLost =
    item.type === "lost";

  const isFound =
    item.type === "found";

  const isOwner =
    currentUser?.uid ===
    item.userId;

  const status =
    item.status || "active";

  const isClaimed =
    status === "claimed";

  const isReturned =
    status === "returned";

  // =========================================
  // UI
  // =========================================
  return (
    <div className="min-h-screen bg-slate-50">
      <section className="mx-auto max-w-6xl px-5 py-10">
        {/* BACK */}
        <Link
          to={
            isLost
              ? "/lost"
              : "/found"
          }
          className="mb-7 inline-flex items-center gap-2 font-semibold text-slate-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />

          Back to{" "}
          {isLost
            ? "Lost Items"
            : "Found Items"}
        </Link>

        {/* MAIN CARD */}
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="grid lg:grid-cols-2">
            {/* ================= IMAGE ================= */}
            <div className="min-h-[420px] bg-slate-100">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={
                    item.title ||
                    "Item"
                  }
                  className="h-full min-h-[420px] w-full object-cover"
                />
              ) : (
                <div className="flex min-h-[420px] items-center justify-center text-slate-400">
                  No Image
                </div>
              )}
            </div>

            {/* ================= CONTENT ================= */}
            <div className="p-7 md:p-10">
              {/* STATUS */}
              <StatusBadge
                item={item}
              />

              {/* TITLE */}
              <h1 className="mt-5 text-4xl font-bold text-slate-900">
                {item.title}
              </h1>

              {/* DETAILS */}
              <div className="mt-7 space-y-5">
                <Info
                  icon={
                    <Tag
                      size={19}
                    />
                  }
                  label="Category"
                  value={
                    item.category
                  }
                />

                <Info
                  icon={
                    <MapPin
                      size={19}
                    />
                  }
                  label="Location"
                  value={
                    item.location
                  }
                />

                <Info
                  icon={
                    <CalendarDays
                      size={19}
                    />
                  }
                  label={
                    isLost
                      ? "Date Lost"
                      : "Date Found"
                  }
                  value={
                    item.date
                  }
                />
              </div>

              <div className="my-8 border-t border-slate-200" />

              {/* DESCRIPTION */}
              <h2 className="text-lg font-bold text-slate-900">
                Description
              </h2>

              <p className="mt-3 whitespace-pre-line leading-7 text-slate-600">
                {item.description ||
                  "No description provided."}
              </p>

              <div className="my-8 border-t border-slate-200" />

              {/* REPORTED BY */}
              <h2 className="text-lg font-bold text-slate-900">
                Reported By
              </h2>

              <div className="mt-4 rounded-2xl bg-slate-50 p-5">
                <div className="flex items-center gap-3">
                  <User
                    size={20}
                    className="text-slate-400"
                  />

                  <div>
                    <p className="text-xs text-slate-400">
                      Name
                    </p>

                    <p className="font-semibold text-slate-800">
                      {item.userName ||
                        "User"}
                    </p>
                  </div>
                </div>

                {item.userEmail && (
                  <div className="mt-4 flex items-center gap-3">
                    <Mail
                      size={20}
                      className="text-slate-400"
                    />

                    <div>
                      <p className="text-xs text-slate-400">
                        Email
                      </p>

                      <p className="font-semibold text-slate-800">
                        {
                          item.userEmail
                        }
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* =====================================
                  RETURNED
              ===================================== */}
              {isReturned && (
                <div className="mt-8 rounded-2xl border border-green-200 bg-green-50 p-5">
                  <div className="flex items-start gap-3">
                    <PackageCheck
                      size={24}
                      className="mt-0.5 shrink-0 text-green-600"
                    />

                    <div>
                      <h3 className="font-bold text-green-900">
                        Item Returned
                      </h3>

                      <p className="mt-1 text-sm leading-6 text-green-700">
                        This item has already been returned to its owner.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* =====================================
                  CLAIMED
              ===================================== */}
              {!isReturned &&
                isClaimed && (
                  <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                    <div className="flex items-start gap-3">
                      <Clock
                        size={24}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />

                      <div>
                        <h3 className="font-bold text-amber-900">
                          Recovery In Progress
                        </h3>

                        <p className="mt-1 text-sm leading-6 text-amber-700">
                          A request for this item has been approved. The item is waiting to be returned.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

              {/* =====================================
                  ACTIVE FOUND ITEM
              ===================================== */}
              {isFound &&
                !isClaimed &&
                !isReturned && (
                  <div className="mt-8">
                    {isOwner ? (
                      <OwnerBox
                        text="You reported this found item, so you cannot claim it yourself."
                      />
                    ) : !currentUser ? (
                      <LoginRequired />
                    ) : checkingRequest ? (
                      <CheckingBox />
                    ) : existingClaim ? (
                      <ExistingRequest
                        request={
                          existingClaim
                        }
                        type="claim"
                      />
                    ) : (
                      <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
                        <div className="flex items-start gap-3">
                          <ShieldCheck
                            size={22}
                            className="mt-0.5 shrink-0 text-green-600"
                          />

                          <div>
                            <h3 className="font-bold text-green-900">
                              Is this your item?
                            </h3>

                            <p className="mt-1 text-sm leading-6 text-green-700">
                              Submit a claim and provide information that can help verify ownership.
                            </p>
                          </div>
                        </div>

                        <Link
                          to={`/claim/${item.id}`}
                          className="mt-5 block w-full rounded-xl bg-green-600 px-5 py-3.5 text-center font-semibold text-white transition hover:bg-green-700"
                        >
                          Claim This Item
                        </Link>
                      </div>
                    )}
                  </div>
                )}

              {/* =====================================
                  ACTIVE LOST ITEM
              ===================================== */}
              {isLost &&
                !isClaimed &&
                !isReturned && (
                  <div className="mt-8">
                    {isOwner ? (
                      <OwnerBox
                        text="You reported this lost item. Other users can report it if they find it."
                      />
                    ) : !currentUser ? (
                      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                        <h3 className="font-bold text-amber-900">
                          Found this item?
                        </h3>

                        <p className="mt-1 text-sm leading-6 text-amber-700">
                          Login first to submit a recovery report.
                        </p>

                        <Link
                          to="/login"
                          className="mt-4 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
                        >
                          Login
                        </Link>
                      </div>
                    ) : checkingRequest ? (
                      <CheckingBox />
                    ) : existingRecovery ? (
                      <ExistingRequest
                        request={
                          existingRecovery
                        }
                        type="recovery"
                      />
                    ) : (
                      <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
                        <div className="flex items-start gap-3">
                          <SearchCheck
                            size={23}
                            className="mt-0.5 shrink-0 text-green-600"
                          />

                          <div>
                            <h3 className="font-bold text-green-900">
                              Did you find this item?
                            </h3>

                            <p className="mt-1 text-sm leading-6 text-green-700">
                              Send a recovery report to help return this item to its owner.
                            </p>
                          </div>
                        </div>

                        <Link
                          to={`/found-lost-item/${item.id}`}
                          className="mt-5 block w-full rounded-xl bg-green-600 px-5 py-3.5 text-center font-semibold text-white transition hover:bg-green-700"
                        >
                          I Found This Item
                        </Link>
                      </div>
                    )}
                  </div>
                )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// =========================================
// OWNER BOX
// =========================================
function OwnerBox({
  text,
}) {
  return (
    <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
      <div className="flex items-start gap-3">
        <ShieldCheck
          size={22}
          className="mt-0.5 shrink-0 text-blue-600"
        />

        <div>
          <h3 className="font-bold text-blue-900">
            Your Report
          </h3>

          <p className="mt-1 text-sm leading-6 text-blue-700">
            {text}
          </p>
        </div>
      </div>
    </div>
  );
}

// =========================================
// LOGIN REQUIRED
// =========================================
function LoginRequired() {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
      <h3 className="font-bold text-amber-900">
        Login Required
      </h3>

      <p className="mt-1 text-sm text-amber-700">
        You need to login before submitting a request.
      </p>

      <Link
        to="/login"
        className="mt-4 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
      >
        Login
      </Link>
    </div>
  );
}

// =========================================
// CHECKING
// =========================================
function CheckingBox() {
  return (
    <div className="rounded-xl bg-slate-100 p-5 text-slate-500">
      Checking your request...
    </div>
  );
}

// =========================================
// EXISTING REQUEST
// =========================================
function ExistingRequest({
  request,
  type,
}) {
  const status =
    request.status || "pending";

  if (status === "approved") {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
        <CheckCircle2
          size={22}
          className="text-green-600"
        />

        <h3 className="mt-2 font-bold text-green-900">
          Request Approved
        </h3>

        <p className="mt-1 text-sm text-green-700">
          Your{" "}
          {type === "claim"
            ? "claim"
            : "recovery report"}{" "}
          has been approved.
        </p>
      </div>
    );
  }

  if (status === "rejected") {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <h3 className="font-bold text-red-900">
          Request Rejected
        </h3>

        <p className="mt-1 text-sm text-red-700">
          Your request was not approved.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
      <Clock
        size={22}
        className="text-amber-600"
      />

      <h3 className="mt-2 font-bold text-amber-900">
        Request Pending
      </h3>

      <p className="mt-1 text-sm text-amber-700">
        You already submitted this request. It is waiting for review.
      </p>
    </div>
  );
}

// =========================================
// STATUS BADGE
// =========================================
function StatusBadge({
  item,
}) {
  const status =
    item.status || "active";

  if (status === "returned") {
    return (
      <span className="inline-flex rounded-full bg-green-100 px-4 py-1.5 text-sm font-bold text-green-700">
        RETURNED
      </span>
    );
  }

  if (status === "claimed") {
    return (
      <span className="inline-flex rounded-full bg-amber-100 px-4 py-1.5 text-sm font-bold text-amber-700">
        CLAIMED
      </span>
    );
  }

  if (item.type === "lost") {
    return (
      <span className="inline-flex rounded-full bg-red-100 px-4 py-1.5 text-sm font-bold text-red-600">
        LOST ITEM
      </span>
    );
  }

  return (
    <span className="inline-flex rounded-full bg-green-100 px-4 py-1.5 text-sm font-bold text-green-700">
      FOUND ITEM
    </span>
  );
}

// =========================================
// INFO
// =========================================
function Info({
  icon,
  label,
  value,
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-1 text-blue-600">
        {icon}
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {label}
        </p>

        <p className="mt-1 font-semibold text-slate-800">
          {value ||
            "Not provided"}
        </p>
      </div>
    </div>
  );
}

export default ItemDetails;