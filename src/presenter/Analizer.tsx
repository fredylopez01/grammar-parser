import React, { useState } from "react";
import type { Grammar, ParseNode, ParseResult } from "../interfaces";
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
  const [inputString, setInputString] = useState("");
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [generatedStrings, setGeneratedStrings] = useState<string[]>([]);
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
        setParseResult(null);
        setGeneratedStrings([]);
      } catch {
        setError("Error al cargar el archivo");
      }
    };
    reader.readAsText(file);
  };

  const renderTree = (node: ParseNode, level: number = 0): React.ReactNode => {
    const indent = "  ".repeat(level);
    return (
      <div
        key={`${node.symbol}-${level}-${Math.random()}`}
        style={{ marginLeft: level * 20 }}
      >
        <div className="tree-node">
          {indent}└─ <strong>{node.symbol}</strong>
        </div>
        {node.children.map((child) => renderTree(child, level + 1))}
      </div>
    );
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
        <div className="card definition">
          <div>
            <h2>Definición de Gramática</h2>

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
                onChange={(e) => updateGrammar({ startSymbol: e.target.value })}
                placeholder="S"
              />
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

          <div>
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
      )}

      {currentView === "parse" && (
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
      )}

      {currentView === "generate" && (
        <div className="card">
          <h2>Generación de Cadenas</h2>

          <p
            style={{
              color: "#7d5a50",
              marginBottom: "20px",
              lineHeight: "1.6",
            }}
          >
            Genera las 10 cadenas más cortas del lenguaje definido por la
            gramática actual usando búsqueda en anchura (BFS).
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
      )}

      {currentView === "currentGrammar" && (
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
      )}

      {currentView === "examples" && (
        <div className="examples-box">
          <h3 style={{ color: "#d97642", marginBottom: "15px" }}>
            Ejemplos de Gramáticas
          </h3>

          <div className="example-item">
            <div className="example-title">Tipo 3 - Lenguaje a*b:</div>
            <div className="example-content">
              N: S<br />
              T: a, b<br />
              P: S → a S | b<br />
              Inicial: S
            </div>
          </div>

          <div className="example-item">
            <div className="example-title">Tipo 2 - Palíndromos:</div>
            <div className="example-content">
              N: S<br />
              T: a, b<br />
              P: S → a S a | b S b | a | b | ε<br />
              Inicial: S
            </div>
          </div>

          <div className="example-item">
            <div className="example-title">
              Tipo 2 - Expresiones aritméticas:
            </div>
            <div className="example-content">
              N: E, T, F<br />
              T: +, *, (, ), id
              <br />
              P: E → E + T | T, T → T * F | F, F → ( E ) | id
              <br />
              Inicial: E
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
