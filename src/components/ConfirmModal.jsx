// src/components/ConfirmModal.jsx

import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Trash2,
  X,
  XCircle,
} from "lucide-react";

function ConfirmModal({
  open,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "default",
  loading = false,
  onConfirm,
  onClose,
}) {
  if (!open) return null;

  const config = {
    default: {
      icon: <Info size={26} />,
      iconBox: "bg-blue-100 text-blue-600",
      button: "bg-blue-600 hover:bg-blue-700",
    },

    success: {
      icon: <CheckCircle2 size={26} />,
      iconBox: "bg-green-100 text-green-600",
      button: "bg-green-600 hover:bg-green-700",
    },

    danger: {
      icon: <Trash2 size={26} />,
      iconBox: "bg-red-100 text-red-600",
      button: "bg-red-600 hover:bg-red-700",
    },

    reject: {
      icon: <XCircle size={26} />,
      iconBox: "bg-red-100 text-red-600",
      button: "bg-red-600 hover:bg-red-700",
    },

    warning: {
      icon: <AlertTriangle size={26} />,
      iconBox: "bg-amber-100 text-amber-600",
      button: "bg-amber-500 hover:bg-amber-600",
    },
  };

  const current =
    config[type] || config.default;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (
          e.target ===
          e.currentTarget
        ) {
          if (!loading) {
            onClose();
          }
        }
      }}
    >
      <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl">
        {/* HEADER */}
        <div className="flex items-start justify-between gap-4 p-6">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${current.iconBox}`}
            >
              {current.icon}
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {title}
              </h2>

              <p className="mt-2 leading-6 text-slate-500">
                {message}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-5">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-5 py-2.5 font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cancelText}
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`rounded-xl px-5 py-2.5 font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${current.button}`}
          >
            {loading
              ? "Processing..."
              : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;