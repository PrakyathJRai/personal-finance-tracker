
export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP";

const currencyLocales: Record<CurrencyCode, string> = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "en-IE",
  GBP: "en-GB",
};

export const getPreferredCurrency = (): CurrencyCode => {
  const savedCurrency = localStorage.getItem("preferredCurrency");

  if (
    savedCurrency === "INR" ||
    savedCurrency === "USD" ||
    savedCurrency === "EUR" ||
    savedCurrency === "GBP"
  ) {
    return savedCurrency;
  }

  return "INR";
};

export const formatCurrency = (amount: number): string => {
  const currency = getPreferredCurrency();

  return new Intl.NumberFormat(currencyLocales[currency], {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};
