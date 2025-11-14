import { useState } from "react";
import type { Grammar } from "../interfaces";
import "./Analizer.css";
import {
  BookOpenCheck,
  ChevronRight,
  Lightbulb,
  Play,
  Sparkles,
} from "lucide-react";
import { ExamplesView } from "../components/ExamplesView";
import { CurrentGrammarView } from "../components/CurrentGrammarView";
import { GenerateView } from "../components/GenerateView";
import { ParseView } from "../components/ParseView";
import { DefinitionView } from "../components/DefinitionView";

export default function GrammarParser() {
  const [currentView, setCurrentView] = useState<
    "definition" | "parse" | "generate" | "currentGrammar" | "examples"
  >("definition");
  const [grammar, setGrammar] = useState<Grammar>({
    type: "tipo3",
    nonTerminals: ["S"],
    terminals: ["a", "b"],
    productions: [
      { left: "S", right: "aS" },
      { left: "S", right: "b" },
    ],
    startSymbol: "S",
  });

  const [isCleanParseResult, setIsCleanParseResult] = useState(true);
  const [isCleanGeneratedResult, setIsCleanGeneratedResult] = useState(true);
  const [error, setError] = useState<string>("");

  const handleGrammarCreated = () => {
    setIsCleanParseResult(!isCleanParseResult);
    setIsCleanGeneratedResult(!isCleanGeneratedResult);
  };

  return (
    <div className="app-container">
      <div className="header">
        <div>
          <h1>Analizador Sintáctico</h1>
          <p>Gramáticas Tipo 2 (Libres de Contexto) y Tipo 3 (Regulares)</p>
        </div>
        <div className="navigation">
          <button
            className={`nav-button ${
              currentView === "definition" ? "active" : ""
            }`}
            onClick={() => setCurrentView("definition")}
          >
            <ChevronRight size={18} />
            Definición
          </button>
          <button
            className={`nav-button ${currentView === "parse" ? "active" : ""}`}
            onClick={() => setCurrentView("parse")}
          >
            <Play size={18} />
            Evaluación
          </button>
          <button
            className={`nav-button ${
              currentView === "generate" ? "active" : ""
            }`}
            onClick={() => setCurrentView("generate")}
          >
            <Sparkles size={18} />
            Generación
          </button>
          <button
            className={`nav-button ${
              currentView === "currentGrammar" ? "active" : ""
            }`}
            onClick={() => setCurrentView("currentGrammar")}
          >
            <BookOpenCheck size={18} />
            Gramática actual
          </button>
          <button
            className={`nav-button ${
              currentView === "examples" ? "active" : ""
            }`}
            onClick={() => setCurrentView("examples")}
          >
            <Lightbulb size={18} />
            Ejemplos
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {currentView === "definition" && (
        <DefinitionView
          grammar={grammar}
          setGrammar={setGrammar}
          setError={setError}
          onGrammarCreated={handleGrammarCreated}
        />
      )}

      {currentView === "parse" && (
        <ParseView
          setError={setError}
          grammar={grammar}
          cleanResult={isCleanParseResult}
        />
      )}

      {currentView === "generate" && (
        <GenerateView
          setError={setError}
          grammar={grammar}
          cleanGeneratedStrings={isCleanGeneratedResult}
        />
      )}

      {currentView === "currentGrammar" && (
        <CurrentGrammarView grammar={grammar} />
      )}

      {currentView === "examples" && <ExamplesView />}
    </div>
  );
}
