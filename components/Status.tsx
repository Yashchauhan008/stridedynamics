import type { Status as S } from "@/lib/data";

export default function Status({ s }: { s: S }) {
  const cls = s === "Shipping" ? "ship" : s === "In testing" ? "test" : "dev";
  return <span className={`status ${cls}`}>{s}</span>;
}
