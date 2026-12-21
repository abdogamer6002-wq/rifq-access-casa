import { Check, Clock, X, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { useT } from "@/lib/rifq/i18n";
import { useDb } from "@/lib/rifq/store";
import type { Report } from "@/lib/rifq/types";

const ICON: Record<Report["status"], LucideIcon> = { pending: Clock, approved: Check, rejected: X };

export function ReportCard({ report, children }: { report: Report; children?: ReactNode }) {
  const { t } = useT();
  const place = useDb("places").find((p) => p.id === report.placeId);
  const Icon = ICON[report.status];
  return (
    <li className="card space-y-2">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="h3 min-w-0">{t(`ob_${report.type}`)}</h2>
        <span className="pill">
          <Icon aria-hidden />
          {t(`rs_${report.status}`)}
        </span>
      </div>
      <p className="text-sm text-ink-2">
        {place ? place.name : t("street_obstacle")} · {report.createdAt}
      </p>
      <p>{report.description}</p>
      {report.photoData && report.photoAlt && (
        <img src={report.photoData} alt={report.photoAlt} loading="lazy" className="max-h-48 w-full rounded-2xl object-cover" />
      )}
      {!report.photoData && report.photoName && (
        <p className="text-sm text-ink-2">
          {t("photo_attached")} {report.photoAlt}
        </p>
      )}
      {children}
    </li>
  );
}
