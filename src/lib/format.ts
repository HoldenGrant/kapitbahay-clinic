const timeZone = "Asia/Manila";

export const peso = (value: number | string) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(Number(value));

export const day = (value: string) =>
  new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeZone }).format(new Date(value));

export const dayTime = (value: string) =>
  new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone }).format(new Date(value));

/** Today in the Philippines, as YYYY-MM-DD. */
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());
