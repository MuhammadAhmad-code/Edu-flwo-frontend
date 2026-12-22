export function formatEgpFromPiasters(piasters: number): string {
  if (piasters === 0) {
    return "مجاني";
  }

  return new Intl.NumberFormat("ar-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 2,
  }).format(piasters / 100);
}

export function formatDurationArabic(seconds: number): string {
  if (!seconds || seconds <= 0) {
    return "—";
  }

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs} س ${remMins} د`;
  }

  return `${mins} د ${secs} ث`;
}

export function formatArabicDate(isoString: string | null | undefined): string {
  if (!isoString) {
    return "—";
  }

  return new Intl.DateTimeFormat("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(isoString));
}
