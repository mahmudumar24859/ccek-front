import {
  CheckCircle2,
  Clock3,
  FileText,
  XCircle,
} from "lucide-react";

import type {
  ApplicationStatus,
} from "@/types";

interface Props {
  status: ApplicationStatus;
}

const config = {
  DRAFT: {
    label: "Draft",
    icon: FileText,
  },
  SUBMITTED: {
    label: "Submitted",
    icon: CheckCircle2,
  },
  UNDER_REVIEW: {
    label: "Under Review",
    icon: Clock3,
  },
  ACCEPTED: {
    label: "Accepted",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "Rejected",
    icon: XCircle,
  },
};

export function ApplicationStatusBadge({
  status,
}: Props) {
  const item = config[status];
  const Icon = item.icon;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium">
      <Icon className="h-3.5 w-3.5" />
      {item.label}
    </span>
  );
}