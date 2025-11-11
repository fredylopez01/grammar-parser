import { useState } from "react";
import type { Grammar, ParseResult, Production } from "../interfaces";
import { GrammarModel } from "../model/GramarModel";

export const useGrammarPresenter = () => {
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

  const [inputString, setInputString] = useState("");
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [generatedStrings, setGeneratedStrings] = useState<string[]>([]);
  const [error, setError] = useState<string>("");

  const updateGrammar = (updates: Partial<Grammar>) => {
    setGrammar((prev) => ({ ...prev, ...updates }));
    setError("");
    setParseResult(null);
  };

  const addProduction = (prod: Production) => {
    setGrammar((prev) => ({
      ...prev,
      productions: [...prev.productions, prod],
    }));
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

  const loadGrammar = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = e.target?.result as string;
        const loadedGrammar = GrammarModel.importGrammar(json);
        setGrammar(loadedGrammar);
        setError("");
        setParseResult(null);
        setGeneratedStrings([]);
      } catch (err) {
        setError("Error al cargar el archivo");
      }
    };
    reader.readAsText(file);
  };

  return {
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
  };
};
