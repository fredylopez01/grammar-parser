import { useEffect, useState } from "react";
import type { Grammar, ParseNode, ParseResult } from "../interfaces";
import { GrammarModel } from "../model/GramarModel";
import { Play } from "lucide-react";

type ParseViewProps = {
  setError: (error: string) => void;
  grammar: Grammar;
  cleanResult: boolean;
};

export function ParseView({ setError, grammar, cleanResult }: ParseViewProps) {
  const [inputString, setInputString] = useState("");
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);

  useEffect(() => {
    setParseResult(null);
  }, [cleanResult]);

  const parseInput = () => {
    const validationError = GrammarModel.validateGrammar(grammar);
    if (validationError) {
      setError(validationError);
      setParseResult(null);
      return;
    }

    const result = GrammarModel.parseString(grammar, inputString);
    setParseResult(result);
    setError("");
  };

  const renderTree = (node: ParseNode, level: number = 0): React.ReactNode => {
    const indent = "  ".repeat(level);
    return (
      <div
        key={`${node.symbol}-${level}-${Math.random()}`}
        style={{ marginLeft: level + 25 }}
      >
        <div className="tree-node">
          {indent}└─ <strong>{node.symbol}</strong>
        </div>
        {node.children.map((child) => renderTree(child, level + 1))}
      </div>
    );
  };

  return (
    <div className="card">
      <h2>Evaluación de Cadenas</h2>

      <div className="form-group">
        <label>Cadena de Entrada</label>
        <input
          type="text"
          value={inputString}
          onChange={(e) => setInputString(e.target.value)}
          placeholder="Ingrese la cadena a evaluar (vacío = ε)"
        />
        <small
          style={{
            color: "#7d5a50",
            fontSize: "0.85em",
            display: "block",
            marginTop: "4px",
          }}
        >
          Dejar vacío para evaluar la cadena vacía (ε)
        </small>
      </div>

      <button className="button button-primary" onClick={parseInput}>
        <Play size={18} />
        Analizar
      </button>

      {parseResult && (
        <div style={{ marginTop: 25 }}>
          {parseResult.accepted ? (
            <div className="success-message">✓ {parseResult.message}</div>
          ) : (
            <div className="reject-message">✗ {parseResult.message}</div>
          )}

          {parseResult.tree && (
            <div>
              <h3
                style={{
                  marginTop: 25,
                  marginBottom: 15,
                  color: "#d97642",
                  fontSize: "1.3em",
                }}
              >
                Árbol de Derivación:
              </h3>
              <div className="tree-container">
                {renderTree(parseResult.tree)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
