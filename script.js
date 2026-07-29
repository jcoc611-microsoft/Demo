const expressionElement = document.querySelector("#expression");
const resultElement = document.querySelector("#result");
const keys = document.querySelector(".keys");

let expression = "";
let justCalculated = false;

const operators = ["+", "-", "*", "/"];

function formatExpression(value) {
  return value
    .replaceAll("*", " × ")
    .replaceAll("/", " ÷ ")
    .replaceAll("+", " + ")
    .replaceAll("-", " − ")
    .trim();
}

function formatNumber(value) {
  if (!Number.isFinite(value)) {
    return "Error";
  }

  return Number.parseFloat(value.toFixed(10)).toLocaleString("en-US", {
    maximumFractionDigits: 10,
  });
}

function calculate(value) {
  if (!value || operators.includes(value.at(-1))) {
    return null;
  }

  const safeExpression = value.replace(/%/g, "/100");

  if (!/^[\d+\-*/.()\s]+$/.test(safeExpression)) {
    return null;
  }

  return Function(`"use strict"; return (${safeExpression})`)();
}

function updateDisplay() {
  expressionElement.textContent = expression ? formatExpression(expression) : "0";

  const preview = calculate(expression);
  resultElement.textContent = preview === null ? "0" : formatNumber(preview);
}

function appendValue(value) {
  const lastCharacter = expression.at(-1);

  if (justCalculated && !operators.includes(value)) {
    expression = "";
  }

  justCalculated = false;

  if (operators.includes(value)) {
    if (!expression && value !== "-") {
      return;
    }

    if (operators.includes(lastCharacter)) {
      expression = expression.slice(0, -1) + value;
      updateDisplay();
      return;
    }
  }

  if (value === ".") {
    const currentNumber = expression.split(/[+\-*/]/).pop();
    if (currentNumber.includes(".")) {
      return;
    }
  }

  expression += value;
  updateDisplay();
}

function clear() {
  expression = "";
  justCalculated = false;
  updateDisplay();
}

function deleteLast() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  updateDisplay();
}

function applyPercent() {
  if (!expression || operators.includes(expression.at(-1))) {
    return;
  }

  expression += "%";
  justCalculated = false;
  updateDisplay();
}

function finalizeCalculation() {
  const total = calculate(expression);
  if (total === null) {
    return;
  }

  expression = Number.parseFloat(total.toFixed(10)).toString();
  justCalculated = true;
  updateDisplay();
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  const { value, action } = button.dataset;

  if (value) {
    appendValue(value);
  }

  if (action === "clear") {
    clear();
  }
  if (action === "delete") {
    deleteLast();
  }
  if (action === "percent") {
    applyPercent();
  }
  if (action === "calculate") {
    finalizeCalculation();
  }
});

document.addEventListener("keydown", (event) => {
  const keyMap = {
    Enter: "calculate",
    "=": "calculate",
    Backspace: "delete",
    Escape: "clear",
    "%": "percent",
  };

  if (/^[0-9.+\-*/]$/.test(event.key)) {
    appendValue(event.key);
    return;
  }

  const action = keyMap[event.key];
  if (action === "calculate") {
    finalizeCalculation();
  }
  if (action === "delete") {
    deleteLast();
  }
  if (action === "clear") {
    clear();
  }
  if (action === "percent") {
    applyPercent();
  }
});

updateDisplay();
