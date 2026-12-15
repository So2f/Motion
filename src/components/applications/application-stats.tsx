import { Award, Briefcase, Calendar, TrendingUp } from "lucide-react";
import type { Application } from "@/domain/application";
import { computeStats } from "@/domain/stats";

export function ApplicationStats({
  applications,
}: {
  applications: Application[];
}) {
  const { total, sent, responded, interviewed, offers } =
    computeStats(applications);

  const items = [
    {
      label: "Candidatures totales",
      value: total,
      icon: Briefcase,
      color: "from-blue-500 to-blue-600",
    },
    {
      label: "Entretiens obtenus",
      value: interviewed,
      icon: Calendar,
      color: "from-purple-500 to-purple-600",
    },
    {
      label: "Offres reçues",
      value: offers,
      icon: Award,
      color: "from-teal-500 to-teal-600",
    },
    {
      label: "Taux de réponse",
      value: sent === 0 ? "—" : `${Math.round((responded / sent) * 100)} %`,
      // A rate always comes with its counts: 50 % of 2 applications means very little.
      detail:
        sent === 0 ? "Aucune envoyée" : `${responded} sur ${sent} envoyées`,
      icon: TrendingUp,
      color: "from-green-500 to-green-600",
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
      {items.map(({ label, value, detail, icon: Icon, color }) => (
        <div
          key={label}
          className="hover-lift flex items-start justify-between gap-2 rounded-xl bg-white p-4 shadow-lg md:p-6"
        >
          <div>
            <dt className="mb-1 text-sm font-medium text-gray-500">{label}</dt>
            <dd className="text-3xl font-bold tracking-tight text-gray-900 tabular-nums">
              {value}
            </dd>
            {detail && <dd className="mt-1 text-xs text-gray-500">{detail}</dd>}
          </div>
          <div
            className={`hidden rounded-xl bg-linear-to-r p-3 shadow-lg sm:block ${color}`}
          >
            <Icon aria-hidden className="size-6 text-white" />
          </div>
        </div>
      ))}
    </dl>
  );
}
