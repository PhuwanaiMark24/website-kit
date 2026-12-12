export const fmt = (n: number) => n.toLocaleString("en-US");

export const timeTH = (iso: string) =>
    new Date(iso).toLocaleTimeString("en-GB", {
      timeZone: "Asia/Bangkok", hour: "2-digit", minute: "2-digit",
  });