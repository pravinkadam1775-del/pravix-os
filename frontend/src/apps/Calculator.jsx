
import { useState } from "react";
import "../styles/Calculator.css";

function Calculator() {
  const [display, setDisplay] = useState("0");
  const [previous, setPrevious] = useState(null);
  const [operator, setOperator] = useState(null);
  const [newNumber, setNewNumber] = useState(true);

  const buttons = [
    "AC", "⌫", "%", "÷",
    "7", "8", "9", "×",
    "4", "5", "6", "−",
    "1", "2", "3", "+",
    "+/−", "0", ".", "=",
  ];

  function formatResult(value) {
    if (!Number.isFinite(value)) {
      return "Error";
    }

    return String(Number(value.toPrecision(12)));
  }

  function calculate(a, b, operation) {
    switch (operation) {
      case "+":
        return a + b;

      case "−":
        return a - b;

      case "×":
        return a * b;

      case "÷":
        return b === 0 ? NaN : a / b;

      default:
        return b;
    }
  }

  function clearAll() {
    setDisplay("0");
    setPrevious(null);
    setOperator(null);
    setNewNumber(true);
  }

  function inputNumber(number) {
    const current =
      newNumber || display === "Error"
        ? "0"
        : display;

    if (number === ".") {
      if (current.includes(".")) return;

      setDisplay(current + ".");
    } else {
      if (current.length >= 15) return;

      setDisplay(
        current === "0"
          ? number
          : current + number
      );
    }

    setNewNumber(false);
  }

  function selectOperator(nextOperator) {
    if (display === "Error") return;

    let value = Number(display);

    if (
      previous !== null &&
      operator &&
      !newNumber
    ) {
      value = calculate(
        previous,
        value,
        operator
      );

      setDisplay(formatResult(value));

      if (!Number.isFinite(value)) {
        setPrevious(null);
        setOperator(null);
        setNewNumber(true);
        return;
      }
    }

    setPrevious(value);
    setOperator(nextOperator);
    setNewNumber(true);
  }

  function showResult() {
    if (
      previous === null ||
      !operator ||
      display === "Error"
    ) {
      return;
    }

    const result = calculate(
      previous,
      Number(display),
      operator
    );

    setDisplay(formatResult(result));
    setPrevious(null);
    setOperator(null);
    setNewNumber(true);
  }

  function handleButton(button) {
    if (button === "AC") {
      clearAll();
      return;
    }

    if (button === "⌫") {
      setDisplay(
        display === "Error" ||
        display.length <= 1
          ? "0"
          : display.slice(0, -1) === "-"
          ? "0"
          : display.slice(0, -1)
      );

      return;
    }

    if (button === "%") {
      if (display !== "Error") {
        setDisplay(
          formatResult(Number(display) / 100)
        );
      }
      return;
    }

    if (button === "+/−") {
      if (display !== "Error") {
        setDisplay(
          formatResult(-Number(display))
        );
      }
      return;
    }

    if (button === "=") {
      showResult();
      return;
    }

    if (["+", "−", "×", "÷"].includes(button)) {
      selectOperator(button);
      return;
    }

    inputNumber(button);
  }

  function handleKeyboard(event) {
    const key = event.key;

    const keyboardMap = {
      "*": "×",
      "/": "÷",
      "-": "−",
      "+": "+",
      Enter: "=",
      "=": "=",
      Escape: "AC",
      Delete: "AC",
      Backspace: "⌫",
      "%": "%",
      ".": ".",
    };

    if (/^[0-9]$/.test(key)) {
      event.preventDefault();
      handleButton(key);
    } else if (
      key === "Enter" &&
      event.target.tagName === "BUTTON"
    ) {
      return;
    } else if (keyboardMap[key]) {
      event.preventDefault();
      handleButton(keyboardMap[key]);
    }
  }

  return (
    <div
      className="calculator-app"
      tabIndex={0}
      onKeyDown={handleKeyboard}
      aria-label="PRAVIX Calculator"
    >
      <div className="calculator-header">
        <h2>PRAVIX Calculator</h2>
        <span>Standard Mode</span>
      </div>

      <div className="calculator-display">
        <div className="calculator-expression">
          {previous !== null && operator
            ? `${previous} ${operator}`
            : "\u00A0"}
        </div>

        <div
          className="calculator-result"
          aria-live="polite"
        >
          {display}
        </div>
      </div>

      <div className="calculator-buttons">
        {buttons.map((button) => (
          <button
            key={button}
            className={`calc-button
              ${
                ["+", "−", "×", "÷"].includes(button)
                  ? "calc-operator"
                  : ""
              }
              ${
                ["AC", "⌫", "%", "+/−"].includes(button)
                  ? "calc-function"
                  : ""
              }
              ${button === "=" ? "calc-equals" : ""}
            `}
            onClick={() => handleButton(button)}
          >
            {button}
          </button>
        ))}
      </div>

      <div className="calculator-footer">
        PRAVIX OS • Calculator v1.0
      </div>
    </div>
  );
}

export default Calculator;
