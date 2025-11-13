import type { Grammar } from "../interfaces";

type CurrentGrammarViewProps = {
  grammar: Grammar;
};

export function CurrentGrammarView({ grammar }: CurrentGrammarViewProps) {
  return (
    <div className="examples-box" style={{ marginTop: 30 }}>
      <h3 style={{ color: "#d97642", marginBottom: "12px" }}>
        Gramática Actual:
      </h3>
      <div className="example-content">
        Tipo: {grammar.type === "tipo2" ? "Libre de Contexto" : "Regular"}
        <br />
        No Terminales: {grammar.nonTerminals.join(", ")}
        <br />
        Terminales: {grammar.terminals.join(", ")}
        <br />
        Símbolo Inicial: {grammar.startSymbol}
      </div>
      <div style={{ marginTop: 15 }}>
        <strong style={{ color: "#d97642" }}>Producciones:</strong>
        {grammar.productions.map((prod, idx) => (
          <div key={idx} style={{ marginLeft: "15px", marginTop: "5px" }}>
            {prod.left} → {prod.right}
          </div>
        ))}
      </div>
    </div>
  );
}
