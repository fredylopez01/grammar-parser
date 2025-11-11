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
        if (prod.right !== "ε") {
          const valid =
            /^[a-z0-9+\-*/()]+[A-Z]?$/.test(prod.right) ||
            grammar.terminals.some((t) => prod.right === t);
          if (!valid && prod.right.length > 2) {
            return `Producción '${prod.left} -> ${prod.right}' no es válida para Tipo 3`;
          }
        }
      }
    }

    return null;
  }

  static parseString(grammar: Grammar, input: string): ParseResult {
    if (grammar.type === "tipo3") {
      return this.parseType3(grammar, input);
    } else {
      return this.parseType2(grammar, input);
    }
  }

  private static parseType3(grammar: Grammar, input: string): ParseResult {
    const visited = new Set<string>();

    const dfs = (
      current: string,
      remaining: string,
      node: ParseNode
    ): boolean => {
      const state = `${current}:${remaining}`;
      if (visited.has(state)) return false;
      visited.add(state);

      if (remaining === "") {
        const epsilonProd = grammar.productions.find(
          (p) => p.left === current && p.right === "ε"
        );
        if (epsilonProd) {
          node.children.push({ symbol: "ε", children: [] });
          return true;
        }
        return false;
      }

      for (const prod of grammar.productions) {
        if (prod.left !== current) continue;

        if (prod.right === "ε") continue;

        const terminal = prod.right[0];
        const nextNonTerminal =
          prod.right.length > 1 ? prod.right.slice(1) : null;

        if (remaining.startsWith(terminal)) {
          const newNode: ParseNode = { symbol: prod.left, children: [] };
          newNode.children.push({ symbol: terminal, children: [] });

          if (nextNonTerminal) {
            const childNode: ParseNode = {
              symbol: nextNonTerminal,
              children: [],
            };
            if (
              dfs(nextNonTerminal, remaining.slice(terminal.length), childNode)
            ) {
              newNode.children.push(childNode);
              Object.assign(node, newNode);
              return true;
            }
          } else {
            if (remaining.slice(terminal.length) === "") {
              Object.assign(node, newNode);
              return true;
            }
          }
        }
      }

      return false;
    };

    const tree: ParseNode = { symbol: grammar.startSymbol, children: [] };
    const accepted = dfs(grammar.startSymbol, input, tree);

    return {
      accepted,
      tree: accepted ? tree : undefined,
      message: accepted ? "Cadena aceptada" : "Cadena rechazada",
    };
  }

  private static parseType2(grammar: Grammar, input: string): ParseResult {
    const n = input.length;

    if (n === 0) {
      const hasEpsilon = grammar.productions.some(
        (p) => p.left === grammar.startSymbol && p.right === "ε"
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

    const parse = (
      symbol: string,
      str: string,
      depth: number
    ): ParseNode | null => {
      if (depth > 50) return null;

      if (grammar.terminals.includes(symbol)) {
        if (str === symbol) {
          return { symbol, children: [] };
        }
        return null;
      }

      if (!grammar.nonTerminals.includes(symbol)) return null;

      const productions = grammar.productions.filter((p) => p.left === symbol);

      for (const prod of productions) {
        if (prod.right === "ε") {
          if (str === "") {
            return { symbol, children: [{ symbol: "ε", children: [] }] };
          }
          continue;
        }

        const result = this.tryProduction(grammar, prod.right, str, depth + 1);
        if (result) {
          return { symbol, children: result };
        }
      }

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
    depth: number
  ): ParseNode[] | null {
    if (depth > 50) return null;

    const symbols = this.splitProduction(production);

    if (symbols.length === 0 || (symbols.length === 1 && symbols[0] === "ε")) {
      return input === "" ? [{ symbol: "ε", children: [] }] : null;
    }

    if (symbols.length === 1) {
      const sym = symbols[0];
      if (grammar.terminals.includes(sym)) {
        return input === sym ? [{ symbol: sym, children: [] }] : null;
      } else if (grammar.nonTerminals.includes(sym)) {
        const node = this.parseRecursive(grammar, sym, input, depth + 1);
        return node ? [node] : null;
      }
    }

    return this.tryPartitions(grammar, symbols, input, depth);
  }

  private static tryPartitions(
    grammar: Grammar,
    symbols: string[],
    input: string,
    depth: number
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
          depth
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

      const leftNode = this.parseRecursive(grammar, first, left, depth + 1);
      if (leftNode) {
        const rightResult = this.tryPartitions(grammar, rest, right, depth);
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
    depth: number
  ): ParseNode | null {
    if (depth > 50) return null;

    if (grammar.terminals.includes(symbol)) {
      return str === symbol ? { symbol, children: [] } : null;
    }

    const productions = grammar.productions.filter((p) => p.left === symbol);

    for (const prod of productions) {
      if (prod.right === "ε") {
        if (str === "") {
          return { symbol, children: [{ symbol: "ε", children: [] }] };
        }
        continue;
      }

      const result = this.tryProduction(grammar, prod.right, str, depth + 1);
      if (result) {
        return { symbol, children: result };
      }
    }

    return null;
  }

  private static splitProduction(production: string): string[] {
    const symbols: string[] = [];
    let current = "";

    for (let i = 0; i < production.length; i++) {
      const char = production[i];

      if (char === " ") {
        if (current) {
          symbols.push(current);
          current = "";
        }
      } else if (/[A-Z]/.test(char)) {
        if (current) symbols.push(current);
        symbols.push(char);
        current = "";
      } else {
        current += char;
      }
    }

    if (current) symbols.push(current);
    return symbols;
  }

  static generateStrings(grammar: Grammar, limit: number = 10): string[] {
    const generated = new Set<string>();
    const queue: Array<{ current: string; derivation: string }> = [
      { current: grammar.startSymbol, derivation: grammar.startSymbol },
    ];
    const results: string[] = [];

    while (queue.length > 0 && results.length < limit) {
      const { current } = queue.shift()!;

      if (this.isTerminalString(grammar, current)) {
        const cleaned = current.replace(/ε/g, "");
        if (!generated.has(cleaned)) {
          generated.add(cleaned);
          results.push(cleaned === "" ? "ε" : cleaned);
        }
        continue;
      }

      const nonTermIdx = this.findFirstNonTerminal(grammar, current);
      if (nonTermIdx === -1) continue;

      const nonTerm = current[nonTermIdx];
      const productions = grammar.productions.filter((p) => p.left === nonTerm);

      for (const prod of productions) {
        const newStr =
          current.slice(0, nonTermIdx) +
          prod.right +
          current.slice(nonTermIdx + 1);

        if (newStr.length <= 20) {
          queue.push({ current: newStr, derivation: newStr });
        }
      }
    }

    return results.slice(0, limit);
  }

  private static isTerminalString(grammar: Grammar, str: string): boolean {
    for (const char of str) {
      if (char === "ε") continue;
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
