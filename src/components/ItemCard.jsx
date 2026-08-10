import { MapPin, CalendarDays } from "lucide-react";

function ItemCard({ item }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <img
        src={item.image}
        alt={item.title}
        className="h-52 w-full object-cover"
      />

      <div className="p-5">
        <div className="mb-3 flex items-start justify-between gap-4">
          <h3 className="text-lg font-semibold text-slate-900">
            {item.title}
          </h3>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              item.type === "Lost"
                ? "bg-red-100 text-red-600"
                : "bg-green-100 text-green-600"
            }`}
          >
            {item.type}
          </span>
        </div>

        <p className="mb-4 text-sm text-slate-500">{item.category}</p>

        <div className="space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <MapPin size={16} />
            <span>{item.location}</span>
          </div>

          <div className="flex items-center gap-2">
            <CalendarDays size={16} />
            <span>{item.date}</span>
          </div>
        </div>

        <button className="mt-5 w-full rounded-lg border border-blue-600 py-2 font-medium text-blue-600 transition hover:bg-blue-600 hover:text-white">
          View Details
        </button>
      </div>
    </div>
  );
}

export default ItemCard;