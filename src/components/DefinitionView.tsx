import React, { useState, useEffect, useRef } from "react";
import type { Grammar } from "../interfaces";
import { BrushCleaning, ClipboardPlus, Download, Upload } from "lucide-react";
import { GrammarModel } from "../model/GramarModel";

interface DefinitionViewProps {
  grammar: Grammar;
  setGrammar: (grammar: Grammar) => void;
  setError: (error: string) => void;
  onGrammarCreated: () => void;
}

export const DefinitionView: React.FC<DefinitionViewProps> = ({
  grammar,
  setGrammar,
  setError,
  onGrammarCreated,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [nonTerminalsInput, setNonTerminalsInput] = useState("");
  const [terminalsInput, setTerminalsInput] = useState("");
  const [startSymbolInput, setStartSymbolInput] = useState("");
  const [newProdLeft, setNewProdLeft] = useState("");
  const [newProdRight, setNewProdRight] = useState("");
  const [grammarType, setGrammarType] = useState<"tipo2" | "tipo3">("tipo3");
  const [productions, setProductions] = useState<
    { left: string; right: string }[]
  >([]);

  const [successMessage, setSuccessMessage] = useState("");
  const [isGrammarLoaded, setIsGrammarLoaded] = useState(false);

  const [validations, setValidations] = useState({
    nonTerminals: true,
    terminals: true,
    startSymbol: true,
    productions: true,
  });

  // Cargar gramática actual si existe
  useEffect(() => {
    if (grammar.productions.length > 0) {
      setGrammarType(grammar.type);
      setNonTerminalsInput(grammar.nonTerminals.join(","));
      setTerminalsInput(grammar.terminals.join(","));
      setStartSymbolInput(grammar.startSymbol);
      setProductions(grammar.productions);
      setIsGrammarLoaded(true);
    }
  }, []);

  // Validar no terminales
  const validateNonTerminals = (input: string): boolean => {
    if (!input.trim()) return false;
    const symbols = input
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return symbols.length > 0 && symbols.every((s) => s.length > 0);
  };

  // Validar terminales
  const validateTerminals = (input: string): boolean => {
    if (!input.trim()) return false;
    const symbols = input
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return symbols.length > 0 && symbols.every((s) => s.length > 0);
  };

  // Validar símbolo inicial
  const validateStartSymbol = (
    symbol: string,
    nonTerminals: string[]
  ): boolean => {
    return symbol.trim() !== "" && nonTerminals.includes(symbol.trim());
  };

  // Validar que los símbolos de la producción existan en terminales o no terminales
  const validateProductionSymbols = (
    right: string,
    terminals: string[],
    nonTerminals: string[]
  ): string | null => {
    if (right === "ε" || right === "") return null;

    const symbols = right.split("").filter((s) => s);
    for (const symbol of symbols) {
      if (!terminals.includes(symbol) && !nonTerminals.includes(symbol)) {
        return `El símbolo '${symbol}' no está en terminales ni en no terminales`;
      }
    }
    return null;
  };

  // Validar producción individual
  const validateProduction = (
    left: string,
    right: string,
    nonTerminals: string[],
    terminals: string[],
    type: "tipo2" | "tipo3"
  ): string | null => {
    if (!left.trim()) return "El lado izquierdo no puede estar vacío";
    if (!nonTerminals.includes(left.trim())) {
      return "El lado izquierdo debe ser un no terminal";
    }

    // Validar que los símbolos existan
    const symbolError = validateProductionSymbols(
      right,
      terminals,
      nonTerminals
    );
    if (symbolError) return symbolError;

    if (type === "tipo3" && right !== "ε" && right !== "") {
      // Para tipo 3: debe ser 'a' o 'aA' (terminal o terminal+noTerminal)
      const symbols = right.split("").filter((s) => s);
      if (symbols.length > 2) {
        return "Tipo 3 permite máximo 2 símbolos (terminal o terminal+noTerminal)";
      }
    }

    return null;
  };

  // Manejar cambio de no terminales
  const handleNonTerminalsChange = (value: string) => {
    setNonTerminalsInput(value);
    setValidations((prev) => ({
      ...prev,
      nonTerminals: validateNonTerminals(value),
    }));
    setSuccessMessage("");
  };

  // Manejar cambio de terminales
  const handleTerminalsChange = (value: string) => {
    setTerminalsInput(value);
    setValidations((prev) => ({
      ...prev,
      terminals: validateTerminals(value),
    }));
    setSuccessMessage("");
  };

  // Manejar cambio de símbolo inicial
  const handleStartSymbolChange = (value: string) => {
    setStartSymbolInput(value);
    const nonTerminals = nonTerminalsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setValidations((prev) => ({
      ...prev,
      startSymbol: validateStartSymbol(value, nonTerminals),
    }));
    setSuccessMessage("");
  };

  // Agregar producción
  const addProduction = () => {
    const nonTerminals = nonTerminalsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const terminals = terminalsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const right = newProdRight.trim() === "" ? "ε" : newProdRight.trim();

    const error = validateProduction(
      newProdLeft,
      right,
      nonTerminals,
      terminals,
      grammarType
    );

    if (error) {
      setError(error);
      return;
    }

    setProductions((prev) => [...prev, { left: newProdLeft.trim(), right }]);
    setNewProdRight("");
    setError("");
    setSuccessMessage("");
    setValidations((prev) => ({ ...prev, productions: true }));
  };

  // Eliminar producción
  const removeProduction = (index: number) => {
    setProductions((prev) => prev.filter((_, i) => i !== index));
    setSuccessMessage("");
  };

  // Crear gramática
  const createGrammar = () => {
    // Validar que todo esté correcto
    if (!validations.nonTerminals) {
      setError("Los no terminales no son válidos");
      return;
    }
    if (!validations.terminals) {
      setError("Los terminales no son válidos");
      return;
    }
    if (!validations.startSymbol) {
      setError("El símbolo inicial no es válido");
      return;
    }
    if (productions.length === 0) {
      setError("Debe haber al menos una producción");
      return;
    }

    const newGrammar: Grammar = {
      type: grammarType,
      nonTerminals: nonTerminalsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      terminals: terminalsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      productions: productions,
      startSymbol: startSymbolInput.trim(),
    };

    // Validación final con el modelo
    const validationError = GrammarModel.validateGrammar(newGrammar);
    if (validationError) {
      setError(validationError);
      return;
    }

    setGrammar(newGrammar);
    setError("");
    setSuccessMessage("✓ Gramática creada correctamente");
    setIsGrammarLoaded(true);
    onGrammarCreated();
  };

  // Limpiar formulario
  const clearForm = () => {
    setNonTerminalsInput("");
    setTerminalsInput("");
    setStartSymbolInput("");
    setNewProdLeft("");
    setNewProdRight("");
    setProductions([]);
    setGrammarType("tipo3");
    setError("");
    setSuccessMessage("");
    setIsGrammarLoaded(false);
    setValidations({
      nonTerminals: true,
      terminals: true,
      startSymbol: true,
      productions: true,
    });
  };

  // Descargar gramática
  const downloadGrammar = () => {
    if (!isGrammarLoaded) {
      setError("Primero debe crear una gramática");
      return;
    }
    const json = GrammarModel.exportGrammar(grammar);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gramatica.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Cargar gramática desde archivo
  const loadGrammar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = event.target?.result as string;
        const loadedGrammar = GrammarModel.importGrammar(json);

        // Validar gramática cargada
        const validationError = GrammarModel.validateGrammar(loadedGrammar);
        if (validationError) {
          setError("Gramática inválida: " + validationError);
          return;
        }

        setGrammar(loadedGrammar);
        setGrammarType(loadedGrammar.type);
        setNonTerminalsInput(loadedGrammar.nonTerminals.join(","));
        setTerminalsInput(loadedGrammar.terminals.join(","));
        setStartSymbolInput(loadedGrammar.startSymbol);
        setProductions(loadedGrammar.productions);
        setError("");
        setSuccessMessage("✓ Gramática cargada correctamente");
        setIsGrammarLoaded(true);
        onGrammarCreated();
      } catch (err) {
        setError("Error al cargar el archivo. Formato JSON inválido.");
      }
    };
    reader.readAsText(file);

    // Limpiar el input para permitir cargar el mismo archivo nuevamente
    e.target.value = "";
  };

  return (
    <div className="card">
      <h2>Definición de Gramática</h2>
      <div className="definition">
        <div>
          <div className="form-group">
            <label>Tipo de Gramática</label>
            <select
              value={grammarType}
              onChange={(e) => {
                setGrammarType(e.target.value as "tipo2" | "tipo3");
                setSuccessMessage("");
              }}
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
                placeholder="S,A,B"
                style={{
                  borderColor: validations.nonTerminals ? undefined : "#e74c3c",
                }}
              />
              <small
                style={{
                  color: validations.nonTerminals ? "#7d5a50" : "#e74c3c",
                  fontSize: "0.85em",
                  display: "block",
                  marginTop: "4px",
                }}
              >
                {validations.nonTerminals
                  ? "Separar por comas (sin espacios)"
                  : "Debe tener al menos un no terminal"}
              </small>
            </div>

            <div className="form-group">
              <label>Terminales (T)</label>
              <input
                type="text"
                value={terminalsInput}
                onChange={(e) => handleTerminalsChange(e.target.value)}
                placeholder="a,b,0,1"
                style={{
                  borderColor: validations.terminals ? undefined : "#e74c3c",
                }}
              />
              <small
                style={{
                  color: validations.terminals ? "#7d5a50" : "#e74c3c",
                  fontSize: "0.85em",
                  display: "block",
                  marginTop: "4px",
                }}
              >
                {validations.terminals
                  ? "Separar por comas (sin espacios)"
                  : "Debe tener al menos un terminal"}
              </small>
            </div>
          </div>

          <div className="form-group">
            <label>Símbolo Inicial (S)</label>
            <input
              type="text"
              value={startSymbolInput}
              onChange={(e) => handleStartSymbolChange(e.target.value)}
              placeholder="S"
              style={{
                borderColor: validations.startSymbol ? undefined : "#e74c3c",
              }}
            />
            <small
              style={{
                color: validations.startSymbol ? "#7d5a50" : "#e74c3c",
                fontSize: "0.85em",
                display: "block",
                marginTop: "4px",
              }}
            >
              {validations.startSymbol
                ? "Debe ser un no terminal"
                : "El símbolo inicial debe estar en los no terminales"}
            </small>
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
                  onChange={(e) => {
                    setNewProdLeft(e.target.value);
                    setSuccessMessage("");
                  }}
                  placeholder="S"
                />
              </div>
              <div className="form-group">
                <label>Derecha (vacío = ε)</label>
                <input
                  type="text"
                  value={newProdRight}
                  onChange={(e) => {
                    setNewProdRight(e.target.value);
                    setSuccessMessage("");
                  }}
                  placeholder="aS"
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
              Sin espacios. Ejemplo: "aS" o "a" o vacío para ε
            </small>
          </div>

          {productions.length > 0 && (
            <div className="productions-list">
              {productions.map((prod, idx) => (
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
        <button
          className="button button-primary"
          onClick={createGrammar}
          style={{ fontWeight: "bold" }}
        >
          <ClipboardPlus size={20} /> Crear Gramática
        </button>
        <button className="button button-primary" onClick={downloadGrammar}>
          <Download size={20} />
          Descargar
        </button>
        <>
          <button
            className="button button-primary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={20} />
            Cargar
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={loadGrammar}
            style={{ display: "none" }}
          />
        </>
        <button
          className="button button-danger"
          onClick={clearForm}
          title="Limpiar formulario"
        >
          <BrushCleaning size={20} />
          Limpiar
        </button>
      </div>

      {successMessage && (
        <div
          style={{
            marginTop: "16px",
            padding: "12px",
            backgroundColor: "#d4edda",
            color: "#155724",
            borderRadius: "4px",
            border: "1px solid #c3e6cb",
            textAlign: "center",
            fontWeight: "500",
          }}
        >
          {successMessage}
        </div>
      )}
    </div>
  );
};
