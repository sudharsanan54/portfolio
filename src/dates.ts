/** "2025-08" becomes "Aug 2025", and a year alone stays as it is. */
export const when = (date: string) => {
  const [year = '', month] = date.split('-');
  if (!month) return year;
  return new Date(Date.UTC(+year, +month - 1)).toLocaleString('en', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

export const span = ({ start, end }: { start: string; end?: string | undefined }) =>
  end ? `${when(start)} to ${when(end)}` : `Since ${when(start)}`;
