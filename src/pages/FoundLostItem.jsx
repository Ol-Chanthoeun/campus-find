import { useEffect, useState } from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";

import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  SearchCheck,
  ShieldCheck,
  FileText,
} from "lucide-react";

import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";

function FoundLostItem() {
  const { id } = useParams();

  const navigate = useNavigate();

  const {
    currentUser,
    userProfile,
  } = useAuth();

  const [item, setItem] =
    useState(null);

  const [message, setMessage] =
    useState("");

  const [details, setDetails] =
    useState("");

  const [loadingItem, setLoadingItem] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  // =====================================================
  // LOAD LOST ITEM
  // =====================================================
  useEffect(() => {
    const fetchItem = async () => {
      if (!id || !currentUser) {
        setLoadingItem(false);
        return;
      }

      try {
        setLoadingItem(true);
        setError("");

        // ---------------------------------------------
        // GET ITEM
        // ---------------------------------------------
        const itemRef = doc(
          db,
          "items",
          id
        );

        const itemSnapshot =
          await getDoc(itemRef);

        // ---------------------------------------------
        // ITEM DOES NOT EXIST
        // ---------------------------------------------
        if (!itemSnapshot.exists()) {
          setError(
            "Item not found."
          );

          return;
        }

        const itemData = {
          id: itemSnapshot.id,
          ...itemSnapshot.data(),
        };

        // ---------------------------------------------
        // ONLY LOST ITEMS
        // ---------------------------------------------
        if (
          itemData.type !== "lost"
        ) {
          setError(
            "Only lost items can be reported as found."
          );

          return;
        }

        // ---------------------------------------------
        // RETURNED ITEM
        // ---------------------------------------------
        if (
          itemData.status ===
          "returned"
        ) {
          setError(
            "This item has already been returned to its owner."
          );

          return;
        }

        // ---------------------------------------------
        // CLAIMED ITEM
        // ---------------------------------------------
        if (
          itemData.status ===
          "claimed"
        ) {
          setError(
            "A recovery request for this item has already been approved."
          );

          return;
        }

        // ---------------------------------------------
        // OWNER CANNOT REPORT OWN LOST ITEM AS FOUND
        // ---------------------------------------------
        if (
          itemData.userId ===
          currentUser.uid
        ) {
          setError(
            "You cannot report your own lost item as found."
          );

          return;
        }

        // ---------------------------------------------
        // CHECK EXISTING RECOVERY
        // ---------------------------------------------
        const existingQuery = query(
          collection(
            db,
            "recoveries"
          ),

          where(
            "itemId",
            "==",
            itemData.id
          ),

          where(
            "finderId",
            "==",
            currentUser.uid
          )
        );

        const existingSnapshot =
          await getDocs(
            existingQuery
          );

        if (
          !existingSnapshot.empty
        ) {
          setError(
            "You have already submitted a recovery report for this item."
          );

          return;
        }

        // ---------------------------------------------
        // SAVE ITEM TO STATE
        // ---------------------------------------------
        setItem(itemData);
      } catch (err) {
        console.error(
          "Load lost item error:",
          err
        );

        setError(
          err?.message ||
            "Failed to load item."
        );
      } finally {
        setLoadingItem(false);
      }
    };

    fetchItem();
  }, [
    id,
    currentUser,
  ]);

  // =====================================================
  // SUBMIT RECOVERY REPORT
  // =====================================================
  const handleSubmit =
    async (e) => {
      e.preventDefault();

      if (
        !currentUser ||
        !item
      ) {
        return;
      }

      setError("");

      // ---------------------------------------------
      // VALIDATE MESSAGE
      // ---------------------------------------------
      if (!message.trim()) {
        setError(
          "Please explain where and how you found this item."
        );

        return;
      }

      // ---------------------------------------------
      // VALIDATE DETAILS
      // ---------------------------------------------
      if (!details.trim()) {
        setError(
          "Please provide some identifying details about the item."
        );

        return;
      }

      try {
        setSubmitting(true);

        // =================================================
        // CHECK ITEM AGAIN
        // =================================================
        const latestItemSnapshot =
          await getDoc(
            doc(
              db,
              "items",
              item.id
            )
          );

        if (
          !latestItemSnapshot.exists()
        ) {
          setError(
            "This item no longer exists."
          );

          return;
        }

        const latestItem = {
          id:
            latestItemSnapshot.id,

          ...latestItemSnapshot.data(),
        };

        // ---------------------------------------------
        // CHECK STATUS AGAIN
        // ---------------------------------------------
        if (
          latestItem.status ===
          "returned"
        ) {
          setError(
            "This item has already been returned."
          );

          return;
        }

        if (
          latestItem.status ===
          "claimed"
        ) {
          setError(
            "A recovery request for this item has already been approved."
          );

          return;
        }

        // =================================================
        // CHECK DUPLICATE AGAIN
        // =================================================
        const existingQuery = query(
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

        const existingSnapshot =
          await getDocs(
            existingQuery
          );

        if (
          !existingSnapshot.empty
        ) {
          setError(
            "You have already submitted a recovery report for this item."
          );

          return;
        }

        // =================================================
        // CREATE RECOVERY
        // =================================================
        await addDoc(
          collection(
            db,
            "recoveries"
          ),
          {
            // -----------------------------------------
            // ITEM INFORMATION
            // -----------------------------------------
            itemId:
              item.id,

            itemTitle:
              item.title ||
              "Lost Item",

            itemImageUrl:
              item.imageUrl ||
              "",

            itemCategory:
              item.category ||
              "",

            itemLocation:
              item.location ||
              "",

            itemDate:
              item.date ||
              "",

            // -----------------------------------------
            // ITEM OWNER
            // -----------------------------------------
            itemOwnerId:
              item.userId ||
              "",

            itemOwnerName:
              item.userName ||
              "User",

            itemOwnerEmail:
              item.userEmail ||
              "",

            // -----------------------------------------
            // FINDER
            // -----------------------------------------
            finderId:
              currentUser.uid,

            finderName:
              userProfile?.name ||
              currentUser.displayName ||
              "User",

            finderEmail:
              userProfile?.email ||
              currentUser.email ||
              "",

            // -----------------------------------------
            // RECOVERY INFORMATION
            // -----------------------------------------
            message:
              message.trim(),

            details:
              details.trim(),

            status:
              "pending",

            itemReturned:
              false,

            createdAt:
              serverTimestamp(),
          }
        );

        alert(
          "Recovery report submitted successfully."
        );

        // IMPORTANT
        // We use /item/:id everywhere
        navigate(
          `/item/${item.id}`
        );
      } catch (err) {
        console.error(
          "Submit recovery error:",
          err
        );

        setError(
          err?.message ||
            "Failed to submit recovery report."
        );
      } finally {
        setSubmitting(false);
      }
    };

  // =====================================================
  // LOADING
  // =====================================================
  if (loadingItem) {
    return (
      <div className="min-h-screen bg-slate-50 px-5 py-32 text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

        <p className="mt-4 text-lg text-slate-500">
          Loading item...
        </p>
      </div>
    );
  }

  // =====================================================
  // ERROR / CANNOT REPORT
  // =====================================================
  if (
    error &&
    !item
  ) {
    return (
      <div className="min-h-screen bg-slate-50 px-5 py-32 text-center">
        <SearchCheck
          size={52}
          className="mx-auto text-slate-300"
        />

        <h1 className="mt-5 text-3xl font-bold text-slate-900">
          Cannot Report Item
        </h1>

        <p className="mx-auto mt-3 max-w-xl leading-7 text-slate-500">
          {error}
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to={`/item/${id}`}
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Back to Item
          </Link>

          <Link
            to="/lost"
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            Lost Items
          </Link>
        </div>
      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================
  return (
    <div className="min-h-screen bg-slate-50">
      {/* =================================================
          HEADER
      ================================================= */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-5 py-12">
          <Link
            to={`/item/${id}`}
            className="inline-flex items-center gap-2 font-semibold text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft
              size={18}
            />

            Back to Item
          </Link>

          <p className="mt-7 font-semibold text-green-600">
            Recovery Report
          </p>

          <h1 className="mt-2 text-4xl font-bold text-slate-900">
            I Found This Item
          </h1>

          <p className="mt-3 max-w-2xl leading-7 text-slate-500">
            Tell the owner and CampusFind where you found the item and provide details that can help verify it.
          </p>
        </div>
      </section>

      {/* =================================================
          CONTENT
      ================================================= */}
      <section className="mx-auto max-w-5xl px-5 py-12">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          {/* =================================================
              ITEM CARD
          ================================================= */}
          <div className="h-fit overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            {/* IMAGE */}
            {item?.imageUrl ? (
              <img
                src={
                  item.imageUrl
                }
                alt={
                  item.title ||
                  "Lost Item"
                }
                className="h-64 w-full object-cover"
              />
            ) : (
              <div className="flex h-64 items-center justify-center bg-slate-100 text-slate-400">
                No Image
              </div>
            )}

            {/* ITEM INFO */}
            <div className="p-6">
              <span className="inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-600">
                LOST ITEM
              </span>

              <h2 className="mt-4 text-2xl font-bold text-slate-900">
                {item?.title}
              </h2>

              <p className="mt-2 text-sm font-semibold text-blue-600">
                {item?.category ||
                  "Other"}
              </p>

              <div className="mt-5 space-y-3">
                <div className="flex items-start gap-3 text-sm text-slate-500">
                  <MapPin
                    size={18}
                    className="mt-0.5 shrink-0"
                  />

                  <span>
                    {item?.location ||
                      "No location"}
                  </span>
                </div>

                <div className="flex items-start gap-3 text-sm text-slate-500">
                  <CalendarDays
                    size={18}
                    className="mt-0.5 shrink-0"
                  />

                  <span>
                    {item?.date ||
                      "No date"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* =================================================
              FORM
          ================================================= */}
          <form
            onSubmit={
              handleSubmit
            }
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            {/* INFORMATION */}
            <div className="flex items-start gap-3 rounded-2xl border border-green-100 bg-green-50 p-5">
              <ShieldCheck
                size={23}
                className="mt-0.5 shrink-0 text-green-600"
              />

              <div>
                <h3 className="font-bold text-green-900">
                  Help Return This Item
                </h3>

                <p className="mt-1 text-sm leading-6 text-green-700">
                  Provide accurate information about where you found the item. The report will be reviewed before the item is marked as recovered.
                </p>
              </div>
            </div>

            {/* =================================================
                WHERE / HOW FOUND
            ================================================= */}
            <div className="mt-7">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <SearchCheck
                  size={18}
                  className="text-slate-400"
                />

                Where and how did you find it?
              </label>

              <textarea
                rows="5"
                value={message}
                onChange={(e) =>
                  setMessage(
                    e.target.value
                  )
                }
                placeholder="Example: I found this item on a table near the library entrance this afternoon..."
                className="mt-2 w-full resize-none rounded-xl border border-slate-300 px-4 py-3.5 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* =================================================
                DETAILS
            ================================================= */}
            <div className="mt-6">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <FileText
                  size={18}
                  className="text-slate-400"
                />

                Identifying Details
              </label>

              <textarea
                rows="5"
                value={details}
                onChange={(e) =>
                  setDetails(
                    e.target.value
                  )
                }
                placeholder="Example: The bag is black, has a small white logo, and contains two notebooks..."
                className="mt-2 w-full resize-none rounded-xl border border-slate-300 px-4 py-3.5 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-2 text-xs leading-5 text-slate-400">
                Do not include passwords, PIN codes, or sensitive personal information.
              </p>
            </div>

            {/* =================================================
                ERROR
            ================================================= */}
            {error && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                {error}
              </div>
            )}

            {/* =================================================
                SUBMIT
            ================================================= */}
            <button
              type="submit"
              disabled={
                submitting
              }
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3.5 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <SearchCheck
                size={19}
              />

              {submitting
                ? "Submitting Report..."
                : "Submit Recovery Report"}
            </button>

            {/* CANCEL */}
            <Link
              to={`/item/${id}`}
              className="mt-3 block w-full rounded-xl border border-slate-300 px-5 py-3.5 text-center font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </Link>
          </form>
        </div>
      </section>
    </div>
  );
}

export default FoundLostItem;