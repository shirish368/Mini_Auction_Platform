const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const compactInrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
});

export function formatINR(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return '₹0';
  return inrFormatter.format(Math.round(numeric));
}

export function formatCompactINR(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return '₹0';
  return compactInrFormatter.format(numeric);
}
