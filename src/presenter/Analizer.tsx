import React, { useState } from "react";
import type { Grammar } from "../interfaces";
import "./Analizer.css";
import { GrammarModel } from "../model/GramarModel";
import {
  BookOpenCheck,
  ChevronRight,
  FileDown,
  FileUp,
  Lightbulb,
  Play,
  Sparkles,
} from "lucide-react";
import { ExamplesView } from "../components/ExamplesView";
import { CurrentGrammarView } from "../components/CurrentGrammarView";
import { GenerateView } from "../components/GenerateView";
import { ParseView } from "../components/ParseView";

export default function GrammarParser() {
  const [currentView, setCurrentView] = useState<
    "definition" | "parse" | "generate" | "currentGrammar" | "examples"
  >("definition");
  const [grammar, setGrammar] = useState<Grammar>({
    type: "tipo3",
    nonTerminals: ["S"],
    terminals: ["a", "b"],
    productions: [
      { left: "S", right: "a S" },
      { left: "S", right: "b" },
    ],
    startSymbol: "S",
  });

  const [nonTerminalsInput, setNonTerminalsInput] = useState("S");
  const [terminalsInput, setTerminalsInput] = useState("a, b");
  const [newProdLeft, setNewProdLeft] = useState("S");
  const [newProdRight, setNewProdRight] = useState("");
  const [isCleanParseResult, setIsCleanParseResult] = useState(true);
  const [isCleanGeneratedResult, setIsCleanGeneratedResult] = useState(true);
  const [error, setError] = useState<string>("");

  const updateGrammar = (updates: Partial<Grammar>) => {
    setGrammar((prev) => ({ ...prev, ...updates }));
    setError("");
  };

  const handleNonTerminalsChange = (value: string) => {
    setNonTerminalsInput(value);
    const parsed = value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    updateGrammar({ nonTerminals: parsed });
  };

  const handleTerminalsChange = (value: string) => {
    setTerminalsInput(value);
    const parsed = value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    updateGrammar({ terminals: parsed });
  };

  const addProduction = () => {
    if (!newProdLeft.trim()) {
      setError("El lado izquierdo no puede estar vacío");
      return;
    }

    const right = newProdRight.trim() === "" ? "ε" : newProdRight.trim();
    setGrammar((prev) => ({
      ...prev,
      productions: [...prev.productions, { left: newProdLeft.trim(), right }],
    }));
    setNewProdRight("");
    setError("");
  };

  const removeProduction = (index: number) => {
    setGrammar((prev) => ({
      ...prev,
      productions: prev.productions.filter((_, i) => i !== index),
    }));
  };

  const saveGrammar = () => {
    const json = GrammarModel.exportGrammar(grammar);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gramatica.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadGrammar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = event.target?.result as string;
        const loadedGrammar = GrammarModel.importGrammar(json);
        setGrammar(loadedGrammar);
        setNonTerminalsInput(loadedGrammar.nonTerminals.join(", "));
        setTerminalsInput(loadedGrammar.terminals.join(", "));
        setError("");
        setIsCleanParseResult(!isCleanParseResult);
        setIsCleanGeneratedResult(!isCleanGeneratedResult);
      } catch {
        setError("Error al cargar el archivo");
      }
    };
    reader.readAsText(file);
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
        <div className="card">
          <h2>Definición de Gramática</h2>
          <div className="definition">
            <div>
              <div className="form-group">
                <label>Tipo de Gramática</label>
                <select
                  value={grammar.type}
                  onChange={(e) =>
                    updateGrammar({ type: e.target.value as "tipo2" | "tipo3" })
                  }
                >
                  <option value="tipo3">Tipo 3 - Regular</option>
                  <option value="tipo2">Tipo 2 - Libre de Contexto</option>
                </select>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label>No Terminales (N)</label>
                  <input
                    type="text"
                    value={nonTerminalsInput}
                    onChange={(e) => handleNonTerminalsChange(e.target.value)}
                    placeholder="S, A, B"
                  />
                  <small
                    style={{
                      color: "#7d5a50",
                      fontSize: "0.85em",
                      display: "block",
                      marginTop: "4px",
                    }}
                  >
                    Separar por comas
                  </small>
                </div>

                <div className="form-group">
                  <label>Terminales (T)</label>
                  <input
                    type="text"
                    value={terminalsInput}
                    onChange={(e) => handleTerminalsChange(e.target.value)}
                    placeholder="a, b, 0, 1"
                  />
                  <small
                    style={{
                      color: "#7d5a50",
                      fontSize: "0.85em",
                      display: "block",
                      marginTop: "4px",
                    }}
                  >
                    Separar por comas
                  </small>
                </div>
              </div>

              <div className="form-group">
                <label>Símbolo Inicial (S)</label>
                <input
                  type="text"
                  value={grammar.startSymbol}
                  onChange={(e) =>
                    updateGrammar({ startSymbol: e.target.value })
                  }
                  placeholder="S"
                />
              </div>
            </div>

            <div className="prductions">
              <div className="form-group">
                <label>Producciones (P)</label>
                <div className="inline-form">
                  <div className="form-group">
                    <label>Izquierda</label>
                    <input
                      type="text"
                      value={newProdLeft}
                      onChange={(e) => setNewProdLeft(e.target.value)}
                      placeholder="S"
                    />
                  </div>
                  <div className="form-group">
                    <label>Derecha (vacío = ε)</label>
                    <input
                      type="text"
                      value={newProdRight}
                      onChange={(e) => setNewProdRight(e.target.value)}
                      placeholder="a S"
                    />
                  </div>
                  <button
                    className="button button-secondary"
                    onClick={addProduction}
                  >
                    Agregar
                  </button>
                </div>
                <small
                  style={{
                    color: "#7d5a50",
                    fontSize: "0.85em",
                    display: "block",
                    marginTop: "8px",
                  }}
                >
                  Separar símbolos con espacios. Ejemplo: "a S" o "a" o dejar
                  vacío para ε
                </small>
              </div>

              {grammar.productions.length > 0 && (
                <div className="productions-list">
                  {grammar.productions.map((prod, idx) => (
                    <div key={idx} className="production-item">
                      <span className="production-text">
                        {prod.left} → {prod.right}
                      </span>
                      <button
                        className="button button-danger"
                        onClick={() => removeProduction(idx)}
                      >
                        Eliminar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="button-group">
            <button className="button button-primary" onClick={saveGrammar}>
              <FileDown size={18} />
              Guardar
            </button>
            <label className="file-input-wrapper">
              <button className="button button-primary">
                <FileUp size={18} />
                Cargar
              </button>
              <input type="file" accept=".json" onChange={loadGrammar} />
            </label>
          </div>
        </div>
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
