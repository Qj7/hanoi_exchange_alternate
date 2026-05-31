export type CurrencyCode = "RUB" | "VND" | "USDT";

export interface Currency {
  code: CurrencyCode;
  label: string;
  flag: string;
  symbol: string;
}

export const CURRENCIES: Currency[] = [
  { code: "RUB", label: "Российский рубль", flag: "RU", symbol: "₽" },
  { code: "VND", label: "Вьетнамский донг", flag: "VN", symbol: "₫" },
  { code: "USDT", label: "Tether (TRC-20)", flag: "₮", symbol: "₮" },
];

export const CURRENCY_MAP: Record<CurrencyCode, Currency> = CURRENCIES.reduce(
  (acc, c) => {
    acc[c.code] = c;
    return acc;
  },
  {} as Record<CurrencyCode, Currency>
);

export interface PaymentOption {
  id: string;
  label: string;
  currencies: CurrencyCode[];
  group: "give" | "receive";
  hint?: string;
}

export const PAYMENT_OPTIONS: PaymentOption[] = [
  // GIVE side (way to pay)
  { id: "cash_rub", label: "Наличные RUB", currencies: ["RUB"], group: "give" },
  { id: "cash_vnd", label: "Наличные VND", currencies: ["VND"], group: "give" },
  { id: "sber", label: "Сбербанк", currencies: ["RUB"], group: "give" },
  { id: "tinkoff", label: "Т-Банк (Тинькофф)", currencies: ["RUB"], group: "give" },
  { id: "sbp", label: "СБП (по номеру телефона)", currencies: ["RUB"], group: "give" },
  { id: "vietcombank", label: "Vietcombank / BIDV", currencies: ["VND"], group: "give" },
  { id: "usdt_trc20", label: "USDT TRC-20", currencies: ["USDT"], group: "give" },
  // RECEIVE side
  { id: "in_person", label: "Личная встреча", currencies: ["RUB", "VND"], group: "receive" },
  { id: "atm_tpbank", label: "Банкомат TP Bank", currencies: ["VND"], group: "receive" },
  { id: "transfer_qr", label: "Перевод по QR", currencies: ["VND"], group: "receive" },
  { id: "transfer_rub", label: "Перевод на RUB-карту", currencies: ["RUB"], group: "receive" },
  { id: "usdt_receive", label: "USDT TRC-20", currencies: ["USDT"], group: "receive" },
];

export function paymentOptionsFor(
  group: "give" | "receive",
  currency: CurrencyCode
): PaymentOption[] {
  return PAYMENT_OPTIONS.filter(
    (o) => o.group === group && o.currencies.includes(currency)
  );
}

export function paymentOptionLabel(id: string): string {
  const opt = PAYMENT_OPTIONS.find((o) => o.id === id);
  return opt?.label ?? id;
}
