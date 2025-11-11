import React, { useState, type JSX } from "react";
import type { ParseNode } from "../interfaces";
import { useGrammarPresenter } from "./useGrammarPresenter";
import "./Analizer.css";

const GrammarParser: React.FC = () => {
  const {
    grammar,
    inputString,
    parseResult,
    generatedStrings,
    error,
    setInputString,
    updateGrammar,
    addProduction,
    removeProduction,
    parseInput,
    generateStrings,
    saveGrammar,
    loadGrammar,
  } = useGrammarPresenter();

  const [newProdLeft, setNewProdLeft] = useState("S");
  const [newProdRight, setNewProdRight] = useState("");

  const renderTree = (node: ParseNode, level: number = 0): JSX.Element => {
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
        <h1>Analizador Sintáctico</h1>
        <p>Gramáticas Tipo 2 (Libres de Contexto) y Tipo 3 (Regulares)</p>
      </div>

      {error && <div className="error-message">⚠️ {error}</div>}

      <div className="card">
        <h2>📝 Definición de Gramática</h2>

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
            <label>No Terminales (N) - separados por coma</label>
            <input
              type="text"
              value={grammar.nonTerminals.join(", ")}
              onChange={(e) =>
                updateGrammar({
                  nonTerminals: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              placeholder="S, A, B"
            />
          </div>

          <div className="form-group">
            <label>Terminales (T) - separados por coma</label>
            <input
              type="text"
              value={grammar.terminals.join(", ")}
              onChange={(e) =>
                updateGrammar({
                  terminals: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              placeholder="a, b, 0, 1"
            />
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

        <div className="form-group">
          <label>Producciones (P)</label>
          <div className="inline-form">
            <div className="form-group">
              <label>Lado Izquierdo</label>
              <input
                type="text"
                value={newProdLeft}
                onChange={(e) => setNewProdLeft(e.target.value)}
                placeholder="S"
              />
            </div>
            <div className="form-group">
              <label>Lado Derecho (use ε para épsilon)</label>
              <input
                type="text"
                value={newProdRight}
                onChange={(e) => setNewProdRight(e.target.value)}
                placeholder="aS | b | ε"
              />
            </div>
            <button
              className="button button-secondary"
              onClick={() => {
                if (newProdLeft && newProdRight) {
                  addProduction({ left: newProdLeft, right: newProdRight });
                  setNewProdRight("");
                }
              }}
            >
              ➕ Agregar
            </button>
          </div>
        </div>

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
                🗑️
              </button>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 20 }}>
          <button className="button button-primary" onClick={saveGrammar}>
            💾 Guardar Gramática
          </button>
          <label className="file-input-wrapper">
            <button className="button button-primary">
              📁 Cargar Gramática
            </button>
            <input
              type="file"
              accept=".json"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) loadGrammar(file);
              }}
            />
          </label>
        </div>
      </div>

      <div className="card">
        <h2>🔍 Evaluación de Cadenas</h2>

        <div className="form-group">
          <label>Cadena de Entrada</label>
          <input
            type="text"
            value={inputString}
            onChange={(e) => setInputString(e.target.value)}
            placeholder="Ingrese la cadena a evaluar"
          />
        </div>

        <button className="button button-primary" onClick={parseInput}>
          ▶️ Analizar Cadena
        </button>

        {parseResult && (
          <div style={{ marginTop: 20 }}>
            {parseResult.accepted ? (
              <div className="success-message">✅ {parseResult.message}</div>
            ) : (
              <div className="reject-message">❌ {parseResult.message}</div>
            )}

            {parseResult.tree && (
              <div>
                <h3
                  style={{ marginTop: 20, marginBottom: 10, color: "#667eea" }}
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

      <div className="card">
        <h2>🎲 Generación de Cadenas</h2>

        <button className="button button-secondary" onClick={generateStrings}>
          🚀 Generar 10 Cadenas Más Cortas
        </button>

        {generatedStrings.length > 0 && (
          <div>
            <h3 style={{ marginTop: 20, marginBottom: 10, color: "#667eea" }}>
              Cadenas Generadas:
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

      <div
        className="card"
        style={{ background: "#f7fafc", borderLeft: "4px solid #667eea" }}
      >
        <h2>📚 Ejemplos de Gramáticas</h2>

        <div style={{ marginBottom: 15 }}>
          <strong>Tipo 3 - Lenguaje a*b:</strong>
          <div
            style={{ fontFamily: "monospace", marginTop: 5, marginLeft: 20 }}
          >
            N: S<br />
            T: a, b<br />
            P: S → aS | b<br />
            Inicial: S
          </div>
        </div>

        <div style={{ marginBottom: 15 }}>
          <strong>Tipo 2 - Palíndromos:</strong>
          <div
            style={{ fontFamily: "monospace", marginTop: 5, marginLeft: 20 }}
          >
            N: S<br />
            T: a, b<br />
            P: S → aSa | bSb | a | b | ε<br />
            Inicial: S
          </div>
        </div>

        <div>
          <strong>Tipo 2 - Expresiones aritméticas:</strong>
          <div
            style={{ fontFamily: "monospace", marginTop: 5, marginLeft: 20 }}
          >
            N: E, T, F<br />
            T: +, *, (, ), id
            <br />
            P: E → E+T | T, T → T*F | F, F → (E) | id
            <br />
            Inicial: E
          </div>
        </div>
      </div>
    </div>
  );
};

export default GrammarParser;
