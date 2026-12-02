
// GET HTML ELEMENTS

const resultDisplay = document.getElementById("result");
const historyDisplay = document.getElementById("history");

const buttons = document.querySelectorAll(".buttons button");

// CALCULATOR STATE

let expression = "";
let justCalculated = false;
let lastAnswer = 0;


// --------------------------------
// UPDATE DISPLAY
// --------------------------------

function updateDisplay() {

    resultDisplay.textContent = expression || "0";

}


// --------------------------------
// ADD INPUT
// --------------------------------

function appendValue(value) {

    if (justCalculated) {

        // Start a new calculation for a number
        if (/^[0-9.]$/.test(value) || value === "(") {

            expression = "";

        }

        // Continue the previous answer with an operator
        justCalculated = false;

    }

    // Prevent multiple decimal points in one number
    if (value === ".") {

        const currentNumber = expression.split(/[+\-*/()%()]/).pop();

        if (currentNumber.includes(".")) {
            return;
        }

        if (currentNumber === "") {
            expression += "0";
            value = ".";
        }

    }

    expression += value;

    updateDisplay();

}


// --------------------------------
// CLEAR CALCULATOR
// --------------------------------

function clearCalculator() {

    expression = "";
    historyDisplay.textContent = "";

    justCalculated = false;

    updateDisplay();

}


// --------------------------------
// DELETE LAST CHARACTER
// --------------------------------

function deleteLast() {

    if (justCalculated) {

        expression = "";
        justCalculated = false;

    } else {

        expression = expression.slice(0, -1);

    }

    updateDisplay();

}


// --------------------------------
// TOKENIZE MATHEMATICAL EXPRESSION
// --------------------------------

function tokenize(input) {

    const tokens = [];

    let position = 0;

    while (position < input.length) {

        if (/\s/.test(input[position])) {

            position++;
            continue;

        }

        const remaining = input.slice(position);

        // Read numbers
        const numberMatch = remaining.match(
            /^(?:\d+(?:\.\d*)?|\.\d+)/
        );

        if (numberMatch) {

            tokens.push({
                type: "number",
                value: Number(numberMatch[0])
            });

            position += numberMatch[0].length;

            continue;

        }

        // Read mathematical operators
        const character = input[position];

        if ("+-*/()%".includes(character)) {

            tokens.push({
                type: "operator",
                value: character
            });

            position++;

            continue;

        }

        throw new Error("Invalid expression");

    }

    return tokens;

}


// --------------------------------
// MATHEMATICAL PARSER
// --------------------------------

function evaluate(input) {

    const tokens = tokenize(input);

    let index = 0;

    function peek() {

        return tokens[index];

    }

    // ADDITION AND SUBTRACTION

    function parseExpression() {

        let value = parseTerm();

        while (
            peek() &&
            (peek().value === "+" || peek().value === "-")
        ) {

            const operator = tokens[index++].value;

            const right = parseTerm();

            if (operator === "+") {

                value += right;

            } else {

                value -= right;

            }

        }

        return value;

    }


    // MULTIPLICATION AND DIVISION

    function parseTerm() {

        let value = parseUnary();

        while (
            peek() &&
            (peek().value === "*" || peek().value === "/")
        ) {

            const operator = tokens[index++].value;

            const right = parseUnary();

            if (operator === "*") {

                value *= right;

            } else {

                if (right === 0) {

                    throw new Error("Cannot divide by zero");

                }

                value /= right;

            }

        }

        return value;

    }


    // POSITIVE AND NEGATIVE NUMBERS

    function parseUnary() {

        if (peek()?.value === "+") {

            index++;

            return parseUnary();

        }

        if (peek()?.value === "-") {

            index++;

            return -parseUnary();

        }

        return parsePostfix();

    }


    // PERCENTAGE

    function parsePostfix() {

        let value = parsePrimary();

        while (peek()?.value === "%") {

            index++;

            value /= 100;

        }

        return value;

    }


    // NUMBERS AND BRACKETS

    function parsePrimary() {

        const token = peek();

        if (!token) {

            throw new Error("Incomplete expression");

        }

        if (token.type === "number") {

            index++;

            return token.value;

        }

        if (token.value === "(") {

            index++;

            const value = parseExpression();

            if (peek()?.value !== ")") {

                throw new Error("Missing closing bracket");

            }

            index++;

            return value;

        }

        throw new Error("Invalid expression");

    }


    const result = parseExpression();

    if (index !== tokens.length) {

        throw new Error("Invalid expression");

    }

    if (!Number.isFinite(result)) {

        throw new Error("Math error");

    }

    return result;

}


// --------------------------------
// CALCULATE RESULT
// --------------------------------

function calculate() {

    if (!expression.trim()) {

        return;

    }

    try {

        const originalExpression = expression;

        const answer = evaluate(expression);

        lastAnswer = answer;

        historyDisplay.textContent =
            originalExpression + " =";

        // Format result
        expression = String(
            Number(answer.toPrecision(12))
        );

        justCalculated = true;

        updateDisplay();

    }

    catch (error) {

        resultDisplay.textContent = "Error";

        historyDisplay.textContent = error.message;

        expression = "";

        justCalculated = false;

    }

}


// --------------------------------
// BUTTON CLICK EVENTS
// --------------------------------

buttons.forEach(button => {

    button.addEventListener("click", function () {

        const value = this.dataset.value;

        const action = this.dataset.action;

        if (action === "clear") {

            clearCalculator();

        }

        else if (action === "delete") {

            deleteLast();

        }

        else if (action === "calculate") {

            calculate();

        }

        else if (value !== undefined) {

            appendValue(value);

        }

    });

});


// --------------------------------
// KEYBOARD SUPPORT
// --------------------------------

document.addEventListener("keydown", function (event) {

    const key = event.key;

    // Numbers and operators
    if (/^[0-9.+\-*/()%]$/.test(key)) {

        appendValue(key);

    }

    // Enter or equals
    else if (key === "Enter" || key === "=") {

        event.preventDefault();

        calculate();

    }

    // Backspace
    else if (key === "Backspace") {

        deleteLast();

    }

    // Escape
    else if (key === "Escape") {

        clearCalculator();

    }

});


// --------------------------------
// INITIALIZE CALCULATOR
// --------------------------------

updateDisplay();
