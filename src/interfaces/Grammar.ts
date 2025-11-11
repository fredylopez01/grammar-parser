import type { Production } from "./Production";

export interface Grammar {
  type: "tipo2" | "tipo3";
  nonTerminals: string[];
  terminals: string[];
  productions: Production[];
  startSymbol: string;
}
