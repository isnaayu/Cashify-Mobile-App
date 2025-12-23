export const formatCurrency = (value: string | number) => {
  return Number(value || 0).toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
  });
};

export const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};