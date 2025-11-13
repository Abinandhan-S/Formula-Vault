"use client";

import { useState, useEffect, type ReactNode, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Plus,
  Minus,
  X,
  Divide,
  Trash2,
  Save,
  Delete,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";

type ButtonConfig = {
  value: string;
  label: string | ReactNode;
  className?: string;
  colSpan?: "1" | "2";
};

export function FormulaVault() {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const { toast } = useToast();
  const [cursorPosition, setCursorPosition] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsMounted(true);
    try {
      const storedHistory = localStorage.getItem("formula-vault-history");
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (error) {
      console.error("Failed to load history from local storage", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not load saved formulas.",
      });
    }
  }, [toast]);

  useEffect(() => {
    if (isMounted) {
      try {
        localStorage.setItem("formula-vault-history", JSON.stringify(history));
      } catch (error) {
        console.error("Failed to save history to local storage", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Could not save formula.",
        });
      }
    }
  }, [history, isMounted, toast]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.setSelectionRange(cursorPosition, cursorPosition);
      inputRef.current.focus();
    }
  }, [expression, cursorPosition]);

  const handlePress = (value: string) => {
    if (value === "C") {
      setExpression("");
      setResult("");
      setCursorPosition(0);
    } else if (value === "DEL") {
      if (expression.length > 0 && cursorPosition > 0) {
        const newExpression =
          expression.slice(0, cursorPosition - 1) +
          expression.slice(cursorPosition);
        setExpression(newExpression);
        setCursorPosition(cursorPosition - 1);
      }
    } else if (value === "=") {
      calculate();
    } else if (value === "LEFT") {
        setCursorPosition((prev) => Math.max(0, prev - 1));
    } else if (value === "RIGHT") {
        setCursorPosition((prev) => Math.min(expression.length, prev + 1));
    } else {
      const newExpression =
        expression.slice(0, cursorPosition) +
        value +
        expression.slice(cursorPosition);
      setExpression(newExpression);
      setCursorPosition(cursorPosition + value.length);
    }
  };

  const calculate = () => {
    if (expression.trim() === "") {
      setResult("");
      return;
    }

    try {
      // Basic validation to prevent obvious malicious code.
      if (/[^-()\d/*+.]/.test(expression)) {
        throw new Error("Invalid characters in expression");
      }
      // eslint-disable-next-line no-eval
      const evalResult = eval(expression.replace(/--/g, '+'));
      if (typeof evalResult !== "number" || !isFinite(evalResult)) {
        throw new Error("Invalid calculation");
      }
      setResult(String(Number(evalResult.toFixed(10))));
    } catch (error) {
      setResult("Error");
      toast({
        variant: "destructive",
        title: "Calculation Error",
        description: "The formula is invalid.",
      });
    }
  };

  const saveFormula = () => {
    if (expression.trim() && !history.includes(expression)) {
      setHistory((prev) => [expression, ...prev]);
      toast({
        title: "Formula Saved",
        description: `"${expression}" has been saved.`,
      });
    } else if (history.includes(expression)) {
      toast({
        variant: "destructive",
        title: "Already Saved",
        description: "This formula is already in your list.",
      });
    }
  };

  const deleteFormula = (index: number) => {
    const formulaToDelete = history[index];
    setHistory((prev) => prev.filter((_, i) => i !== index));
    toast({
      title: "Formula Deleted",
      description: `"${formulaToDelete}" has been removed.`,
    });
  };

  const recallFormula = (formula: string) => {
    setExpression(formula);
    setCursorPosition(formula.length);
    setResult("");
  };

  const buttonConfig: ButtonConfig[] = [
    { value: "C", label: "C", className: "bg-muted hover:bg-muted/80 text-destructive" },
    { value: "(", label: "(", className: "bg-muted hover:bg-muted/80 text-foreground" },
    { value: ")", label: ")", className: "bg-muted hover:bg-muted/80 text-foreground" },
    { value: "/", label: <Divide />, className: "bg-primary text-primary-foreground hover:bg-primary/90" },
    { value: "7", label: "7" },
    { value: "8", label: "8" },
    { value: "9", label: "9" },
    { value: "*", label: <X />, className: "bg-primary text-primary-foreground hover:bg-primary/90" },
    { value: "4", label: "4" },
    { value: "5", label: "5" },
    { value: "6", label: "6" },
    { value: "-", label: <Minus />, className: "bg-primary text-primary-foreground hover:bg-primary/90" },
    { value: "1", label: "1" },
    { value: "2", label: "2" },
    { value: "3", label: "3" },
    { value: "+", label: <Plus />, className: "bg-primary text-primary-foreground hover:bg-primary/90" },
    { value: "DEL", label: <Delete />, className: "bg-muted hover:bg-muted/80 text-foreground" },
    { value: "0", label: "0" },
    { value: ".", label: "." },
    { value: "=", label: "=", className: "bg-accent text-accent-foreground hover:bg-accent/90" },
  ];

  const navigationButtons: ButtonConfig[] = [
    { value: "LEFT", label: <ChevronLeft />, className: "bg-muted hover:bg-muted/80 text-foreground" },
    { value: "RIGHT", label: <ChevronRight />, className: "bg-muted hover:bg-muted/80 text-foreground" },
  ]

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col gap-4">
      <Card className="rounded-xl shadow-2xl border-2">
        <CardHeader>
             <CardTitle className="text-2xl font-bold tracking-tighter text-center">FormulaVault</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="bg-muted rounded-lg p-4 mb-4 text-right space-y-1 overflow-hidden">
            <Input
              ref={inputRef}
              value={expression || "0"}
              onChange={(e) => {
                const newExpression = e.target.value === '0' && expression === '' ? '' : e.target.value;
                setExpression(newExpression);
              }}
              onFocus={(e) => {
                if(e.target.value === '0') {
                  setExpression('');
                  setCursorPosition(0);
                } else {
                  setCursorPosition(e.target.selectionStart || 0);
                }
              }}
              onSelect={(e) => setCursorPosition((e.target as HTMLInputElement).selectionStart || 0)}
              className="text-muted-foreground text-xl h-7 overflow-x-auto text-right bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 p-0"
              dir="ltr"
            />
            <div className="text-foreground text-4xl font-bold h-12 overflow-x-auto text-right" dir="ltr">{result}</div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {buttonConfig.map((btn) => (
              <Button
                key={btn.value}
                onClick={() => handlePress(btn.value)}
                className={cn(
                  "h-16 text-2xl font-semibold rounded-lg shadow-md active:scale-95 transition-transform",
                  !btn.className && "bg-secondary hover:bg-secondary/80 text-secondary-foreground",
                  btn.className
                )}
                aria-label={typeof btn.label === 'string' ? btn.label : btn.value}
              >
                {btn.label}
              </Button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
             {navigationButtons.map((btn) => (
              <Button
                key={btn.value}
                onClick={() => handlePress(btn.value)}
                className={cn(
                  "h-12 text-2xl font-semibold rounded-lg shadow-md active:scale-95 transition-transform",
                  btn.className
                )}
                aria-label={typeof btn.label === 'string' ? btn.label : btn.value}
              >
                {btn.label}
              </Button>
            ))}
          </div>
          <Button className="w-full mt-4 h-14 text-lg" onClick={saveFormula}>
            <Save className="mr-2 h-5 w-5" /> Save Formula
          </Button>
        </CardContent>
      </Card>

      <Card className="rounded-xl shadow-lg border-2">
        <CardHeader>
          <CardTitle>Saved Formulas</CardTitle>
        </CardHeader>
        <CardContent>
          {isMounted && history.length > 0 ? (
            <ScrollArea className="h-48">
              <div className="space-y-2 pr-4">
                {history.map((formula, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted hover:bg-muted/90 cursor-pointer transition-colors"
                    onClick={() => recallFormula(formula)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && recallFormula(formula)}
                  >
                    <code className="text-sm font-medium text-foreground truncate">{formula}</code>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive shrink-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteFormula(index);
                      }}
                      aria-label={`Delete formula ${formula}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          ) : (
            <div className="text-center text-muted-foreground py-8">
              {isMounted ? "No saved formulas yet." : "Loading formulas..."}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
