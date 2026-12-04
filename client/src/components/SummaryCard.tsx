
import type { ReactNode } from "react";
import { formatCurrency } from "../utils/currency";

interface SummaryCardProps {
  title: string;
  amount: number;
  icon: ReactNode;
  color: "green" | "red" | "blue";
  description: string;
}

function SummaryCard({
  title,
  amount,
  icon,
  color,
  description,
}: SummaryCardProps) {
  const colors = {
    green: "bg-emerald-50 text-emerald-600",
    red: "bg-red-50 text-red-600",
    blue: "bg-blue-50 text-blue-600",
  };

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${colors[color]}`}
        >
          {icon}
        </div>
      </div>

      <h2 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
        {formatCurrency(amount)}
      </h2>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
}

export default SummaryCard;
