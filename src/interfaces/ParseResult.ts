import type { ParseNode } from "./ParseNode";

export interface ParseResult {
  accepted: boolean;
  tree?: ParseNode;
  message: string;
}
