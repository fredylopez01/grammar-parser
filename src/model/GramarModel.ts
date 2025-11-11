import type { Grammar, ParseNode, ParseResult } from "../interfaces";

export class GrammarModel {
  static validateGrammar(grammar: Grammar): string | null {
    if (!grammar.nonTerminals.length)
      return "Debe haber al menos un no terminal";
    if (!grammar.terminals.length) return "Debe haber al menos un terminal";
    if (!grammar.productions.length)
      return "Debe haber al menos una producción";
    if (!grammar.startSymbol) return "Debe especificar un símbolo inicial";
    if (!grammar.nonTerminals.includes(grammar.startSymbol)) {
      return "El símbolo inicial debe ser un no terminal";
    }

    for (const prod of grammar.productions) {
      if (!grammar.nonTerminals.includes(prod.left)) {
        return `El lado izquierdo '${prod.left}' debe ser un no terminal`;
      }

      if (grammar.type === "tipo3") {
        if (prod.right !== "ε" && prod.right !== "") {
          const symbols = prod.right.split(" ").filter((s) => s);
          if (symbols.length > 2) {
            return `Producción '${prod.left} → ${prod.right}' no es válida para Tipo 3`;
          }
        }
      }
    }

    return null;
  }

  static parseString(grammar: Grammar, input: string): ParseResult {
    const normalizedInput = input.trim();

    if (grammar.type === "tipo3") {
      return this.parseType3(grammar, normalizedInput);
    } else {
      return this.parseType2(grammar, normalizedInput);
    }
  }

  private static parseType3(grammar: Grammar, input: string): ParseResult {
    const memo = new Map<string, boolean>();

    const parse = (
      current: string,
      remaining: string,
      node: ParseNode
    ): boolean => {
      const key = `${current}:${remaining}`;
      if (memo.has(key)) return memo.get(key)!;

      if (remaining === "") {
        const epsilonProds = grammar.productions.filter(
          (p) => p.left === current && (p.right === "ε" || p.right === "")
        );
        if (epsilonProds.length > 0) {
          node.children.push({ symbol: "ε", children: [] });
          memo.set(key, true);
          return true;
        }
        memo.set(key, false);
        return false;
      }

      for (const prod of grammar.productions) {
        if (prod.left !== current) continue;
        if (prod.right === "ε" || prod.right === "") continue;

        const symbols = prod.right.split(" ").filter((s) => s);

        if (symbols.length === 1) {
          const term = symbols[0];
          if (remaining === term) {
            node.children.push({ symbol: term, children: [] });
            memo.set(key, true);
            return true;
          }
        } else if (symbols.length === 2) {
          const [term, nonTerm] = symbols;
          if (remaining.startsWith(term)) {
            const childNode: ParseNode = { symbol: nonTerm, children: [] };
            node.children.push({ symbol: term, children: [] });
            if (parse(nonTerm, remaining.slice(term.length), childNode)) {
              node.children.push(childNode);
              memo.set(key, true);
              return true;
            }
            node.children.pop();
          }
        }
      }

      memo.set(key, false);
      return false;
    };

    const tree: ParseNode = { symbol: grammar.startSymbol, children: [] };
    const accepted = parse(grammar.startSymbol, input, tree);

    return {
      accepted,
      tree: accepted ? tree : undefined,
      message: accepted ? "Cadena aceptada" : "Cadena rechazada",
    };
  }

  private static parseType2(grammar: Grammar, input: string): ParseResult {
    if (input === "") {
      const hasEpsilon = grammar.productions.some(
        (p) =>
          p.left === grammar.startSymbol && (p.right === "ε" || p.right === "")
      );
      if (hasEpsilon) {
        return {
          accepted: true,
          tree: {
            symbol: grammar.startSymbol,
            children: [{ symbol: "ε", children: [] }],
          },
          message: "Cadena vacía aceptada",
        };
      }
      return { accepted: false, message: "Cadena vacía no aceptada" };
    }

    const memo = new Map<string, ParseNode | null>();

    const parse = (
      symbol: string,
      str: string,
      depth: number
    ): ParseNode | null => {
      if (depth > 100) return null;

      const key = `${symbol}:${str}`;
      if (memo.has(key)) return memo.get(key)!;

      if (grammar.terminals.includes(symbol)) {
        const result = str === symbol ? { symbol, children: [] } : null;
        memo.set(key, result);
        return result;
      }

      if (!grammar.nonTerminals.includes(symbol)) {
        memo.set(key, null);
        return null;
      }

      const productions = grammar.productions.filter((p) => p.left === symbol);

      for (const prod of productions) {
        if (prod.right === "ε" || prod.right === "") {
          if (str === "") {
            const result = {
              symbol,
              children: [{ symbol: "ε", children: [] }],
            };
            memo.set(key, result);
            return result;
          }
          continue;
        }

        const result = this.tryProduction(
          grammar,
          prod.right,
          str,
          depth + 1,
          memo
        );
        if (result) {
          const node = { symbol, children: result };
          memo.set(key, node);
          return node;
        }
      }

      memo.set(key, null);
      return null;
    };

    const result = parse(grammar.startSymbol, input, 0);

    return {
      accepted: result !== null,
      tree: result || undefined,
      message: result ? "Cadena aceptada" : "Cadena rechazada",
    };
  }

  private static tryProduction(
    grammar: Grammar,
    production: string,
    input: string,
    depth: number,
    memo: Map<string, ParseNode | null>
  ): ParseNode[] | null {
    if (depth > 100) return null;

    const symbols = production.split(" ").filter((s) => s);

    if (symbols.length === 0) {
      return input === "" ? [{ symbol: "ε", children: [] }] : null;
    }

    if (symbols.length === 1) {
      const sym = symbols[0];
      const key = `${sym}:${input}`;

      if (memo.has(key)) {
        const cached = memo.get(key);
        return cached ? [cached] : null;
      }

      if (grammar.terminals.includes(sym)) {
        return input === sym ? [{ symbol: sym, children: [] }] : null;
      } else if (grammar.nonTerminals.includes(sym)) {
        const node = this.parseRecursive(grammar, sym, input, depth + 1, memo);
        return node ? [node] : null;
      }
    }

    return this.tryPartitions(grammar, symbols, input, depth, memo);
  }

  private static tryPartitions(
    grammar: Grammar,
    symbols: string[],
    input: string,
    depth: number,
    memo: Map<string, ParseNode | null>
  ): ParseNode[] | null {
    if (symbols.length === 0) {
      return input === "" ? [] : null;
    }

    const first = symbols[0];
    const rest = symbols.slice(1);

    if (grammar.terminals.includes(first)) {
      if (input.startsWith(first)) {
        const restResult = this.tryPartitions(
          grammar,
          rest,
          input.slice(first.length),
          depth,
          memo
        );
        if (restResult !== null) {
          return [{ symbol: first, children: [] }, ...restResult];
        }
      }
      return null;
    }

    for (let i = 0; i <= input.length; i++) {
      const left = input.slice(0, i);
      const right = input.slice(i);

      const leftNode = this.parseRecursive(
        grammar,
        first,
        left,
        depth + 1,
        memo
      );
      if (leftNode) {
        const rightResult = this.tryPartitions(
          grammar,
          rest,
          right,
          depth,
          memo
        );
        if (rightResult !== null) {
          return [leftNode, ...rightResult];
        }
      }
    }

    return null;
  }

  private static parseRecursive(
    grammar: Grammar,
    symbol: string,
    str: string,
    depth: number,
    memo: Map<string, ParseNode | null>
  ): ParseNode | null {
    if (depth > 100) return null;

    const key = `${symbol}:${str}`;
    if (memo.has(key)) return memo.get(key)!;

    if (grammar.terminals.includes(symbol)) {
      const result = str === symbol ? { symbol, children: [] } : null;
      memo.set(key, result);
      return result;
    }

    const productions = grammar.productions.filter((p) => p.left === symbol);

    for (const prod of productions) {
      if (prod.right === "ε" || prod.right === "") {
        if (str === "") {
          const result = { symbol, children: [{ symbol: "ε", children: [] }] };
          memo.set(key, result);
          return result;
        }
        continue;
      }

      const result = this.tryProduction(
        grammar,
        prod.right,
        str,
        depth + 1,
        memo
      );
      if (result) {
        const node = { symbol, children: result };
        memo.set(key, node);
        return node;
      }
    }

    memo.set(key, null);
    return null;
  }

  static generateStrings(grammar: Grammar, limit: number = 10): string[] {
    const generated = new Set<string>();
    const queue: string[] = [grammar.startSymbol];
    const results: string[] = [];
    const visited = new Set<string>();

    while (queue.length > 0 && results.length < limit) {
      const current = queue.shift()!;

      if (visited.has(current)) continue;
      if (current.length > 50) continue;
      visited.add(current);

      if (this.isTerminalString(grammar, current)) {
        const cleaned = current.replace(/ε/g, "").replace(/\s+/g, "");
        if (!generated.has(cleaned)) {
          generated.add(cleaned);
          results.push(cleaned === "" ? "ε" : cleaned);
        }
        continue;
      }

      const nonTermIdx = this.findFirstNonTerminal(grammar, current);
      if (nonTermIdx === -1) continue;

      const before = current.slice(0, nonTermIdx);
      const nonTerm = current[nonTermIdx];
      const after = current.slice(nonTermIdx + 1);

      const productions = grammar.productions.filter((p) => p.left === nonTerm);

      const sortedProds = productions.sort((a, b) => {
        const aLen = a.right === "ε" || a.right === "" ? 0 : a.right.length;
        const bLen = b.right === "ε" || b.right === "" ? 0 : b.right.length;
        return aLen - bLen;
      });

      for (const prod of sortedProds) {
        const replacement =
          prod.right === "ε" || prod.right === "" ? "" : prod.right;
        const newStr = before + replacement + after;
        queue.push(newStr);
      }
    }

    return results.slice(0, limit);
  }

  private static isTerminalString(grammar: Grammar, str: string): boolean {
    for (const char of str) {
      if (char === "ε" || char === " ") continue;
      if (grammar.nonTerminals.includes(char)) return false;
    }
    return true;
  }

  private static findFirstNonTerminal(grammar: Grammar, str: string): number {
    for (let i = 0; i < str.length; i++) {
      if (grammar.nonTerminals.includes(str[i])) return i;
    }
    return -1;
  }

  static exportGrammar(grammar: Grammar): string {
    return JSON.stringify(grammar, null, 2);
  }

  static importGrammar(json: string): Grammar {
    return JSON.parse(json);
  }
}
