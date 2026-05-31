import type { CurrencyCode } from "./data";

/** Пороги комиссии в рублёвом эквиваленте. */
const TIER_RUB_MID = 9_000;
const TIER_RUB_HIGH = 36_000;

/** База для пересчёта: 9 000 ₽ = 100 USDT = 2 500 000 ₫. */
export const FEE_REF_RUB = 9_000;
export const FEE_REF_USDT = 100;
export const FEE_REF_VND = 2_500_000;

/** Сколько RUB в 1 единице валюты (по фиксированным эквивалентам). */
const RUB_PER_UNIT: Record<CurrencyCode, number> = {
  RUB: 1,
  USDT: FEE_REF_RUB / FEE_REF_USDT,
  VND: FEE_REF_RUB / FEE_REF_VND,
};

export function toRubEquivalent(
  amount: number,
  currency: CurrencyCode
): number {
  return amount * RUB_PER_UNIT[currency];
}

/** Базовая ступень комиссии по RUB-эквиваленту: <9k → 9%, ≥9k → 7%, ≥36k → 5%. */
export function rubMarkupPercent(rubEquivalent: number): number {
  if (rubEquivalent >= TIER_RUB_HIGH) return 5;
  if (rubEquivalent >= TIER_RUB_MID) return 7;
  return 9;
}

/** Дополнительная надбавка к базовой ступени (п.п.). */
const MARKUP_EXTRA_PP = 1;

export type ConversionSides = {
  give: number;
  receive: number;
};

/**
 * Курс Binance с комиссией в пользу компании (вычитается из суммы клиента).
 * Ступень — по RUB-эквиваленту введённой суммы + 1 п.п.
 * Итого: <9k → 10%, ≥9k → 8%, ≥36k → 6%.
 */
export function applyRubMarkup(
  give: CurrencyCode,
  receive: CurrencyCode,
  amountSide: "give" | "receive",
  amountInput: number,
  rate: number
): ConversionSides {
  let giveAmount: number;
  let receiveAmount: number;

  if (amountSide === "receive") {
    receiveAmount = amountInput;
    giveAmount = amountInput / rate;
  } else {
    giveAmount = amountInput;
    receiveAmount = amountInput * rate;
  }

  const tierCurrency = amountSide === "give" ? give : receive;
  const rubEquivalent = toRubEquivalent(amountInput, tierCurrency);
  const markup = (rubMarkupPercent(rubEquivalent) + MARKUP_EXTRA_PP) / 100;

  if (amountSide === "give") {
    receiveAmount *= 1 - markup;
  } else {
    giveAmount /= 1 - markup;
  }

  return { give: giveAmount, receive: receiveAmount };
}
