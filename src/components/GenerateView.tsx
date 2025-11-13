import { Sparkles } from "lucide-react";
import { GrammarModel } from "../model/GramarModel";
import type { Grammar } from "../interfaces";
import { useEffect, useState } from "react";

type GenerateViewProps = {
  setError: (error: string) => void;
  grammar: Grammar;
  cleanGeneratedStrings: boolean;
};

export function GenerateView({
  setError,
  grammar,
  cleanGeneratedStrings,
}: GenerateViewProps) {
  const [generatedStrings, setGeneratedStrings] = useState<string[]>([]);

  useEffect(() => {
    setGeneratedStrings([]);
  }, [cleanGeneratedStrings]);

  const generateStrings = () => {
    const validationError = GrammarModel.validateGrammar(grammar);
    if (validationError) {
      setError(validationError);
      setGeneratedStrings([]);
      return;
    }

    const strings = GrammarModel.generateStrings(grammar, 10);
    setGeneratedStrings(strings);
    setError("");
  };

  return (
    <div className="card">
      <h2>Generación de Cadenas</h2>

      <p
        style={{
          color: "#7d5a50",
          marginBottom: "20px",
          lineHeight: "1.6",
        }}
      >
        Genera las 10 cadenas más cortas del lenguaje definido por la gramática
        actual usando búsqueda en anchura (BFS).
      </p>

      <button className="button button-secondary" onClick={generateStrings}>
        <Sparkles size={18} />
        Generar Cadenas
      </button>

      {generatedStrings.length > 0 && (
        <div>
          <h3
            style={{
              marginTop: 25,
              marginBottom: 15,
              color: "#d97642",
              fontSize: "1.3em",
            }}
          >
            Cadenas Generadas ({generatedStrings.length}):
          </h3>
          <div className="strings-grid">
            {generatedStrings.map((str, idx) => (
              <div key={idx} className="string-item">
                {str}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
