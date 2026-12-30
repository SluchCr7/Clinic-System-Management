import i18n from "@/app/i18next";

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  EGP: "ج.م",
  EUR: "€",
  SAR: "ر.س",
  AED: "د.إ",
  GBP: "£",
};

export function formatCurrency(
  amount: number | null | undefined,
  currency = "EGP"
): string {
  const value = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const currencyCode = currency.toUpperCase();
  const formattedAmount = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(value);
  const isArabic = i18n.resolvedLanguage?.startsWith("ar") ||
    i18n.language.startsWith("ar");
  const symbol = CURRENCY_SYMBOLS[currencyCode] || currencyCode;
  const formatted = isArabic
    ? `${formattedAmount} ${symbol}`
    : `${currencyCode} ${formattedAmount}`;

  return `\u2068${formatted}\u2069`;
}
