
// Get HTML elements
const currentDisplay = document.getElementById("currentDisplay");
const previousDisplay = document.getElementById("previousDisplay");

// Calculator variables
let firstNumber = null;
let operator = null;
let waitingForSecondNumber = false;

// Show a number on the screen
function updateDisplay() {
    currentDisplay.textContent = currentDisplayValue;
}

let currentDisplayValue = "0";


// Add number to the display
function enterNumber(number) {

    // Start a new number after selecting an operator
    if (waitingForSecondNumber) {
        currentDisplayValue = number;
        waitingForSecondNumber = false;
    }

    // Handle decimal point
    else if (number === ".") {

        if (!currentDisplayValue.includes(".")) {
            currentDisplayValue += ".";
        }

    }

    // Add normal numbers
    else {

        if (currentDisplayValue === "0") {
            currentDisplayValue = number;
        } else {
            currentDisplayValue += number;
        }

    }

    updateDisplay();
}


// Perform calculation
function calculate(number1, number2, selectedOperator) {

    let result;

    switch (selectedOperator) {

        case "+":
            result = number1 + number2;
            break;

        case "-":
            result = number1 - number2;
            break;

        case "*":
            result = number1 * number2;
            break;

        case "/":

            if (number2 === 0) {
                return "Error: Cannot divide by zero";
            }

            result = number1 / number2;
            break;

        default:
            return number2;
    }

    // Avoid showing long decimal values
    return Number(result.toPrecision(10));
}


// Select an operator
function chooseOperator(selectedOperator) {

    const inputNumber = Number(currentDisplayValue);

    // If an operation is already waiting, calculate it first
    if (operator !== null && !waitingForSecondNumber) {

        const result = calculate(
            firstNumber,
            inputNumber,
            operator
        );

        // Check division by zero
        if (typeof result === "string") {
            showError(result);
            return;
        }

        currentDisplayValue = String(result);
        currentDisplay.textContent = currentDisplayValue;
        firstNumber = result;

    } else {

        firstNumber = inputNumber;

    }

    operator = selectedOperator;
    waitingForSecondNumber = true;

    // Show previous number and operator
    previousDisplay.textContent =
        firstNumber + " " + operator;
}


// Show error message
function showError(message) {

    currentDisplay.textContent = message;
    previousDisplay.textContent = "";

    firstNumber = null;
    operator = null;
    waitingForSecondNumber = true;
}


// Calculate final answer
function showResult() {

    if (operator === null || waitingForSecondNumber) {
        return;
    }

    const secondNumber = Number(currentDisplayValue);

    const result = calculate(
        firstNumber,
        secondNumber,
        operator
    );

    // Check error
    if (typeof result === "string") {
        showError(result);
        return;
    }

    previousDisplay.textContent =
        firstNumber + " " + operator + " " + secondNumber + " =";

    currentDisplayValue = String(result);
    currentDisplay.textContent = currentDisplayValue;

    // Reset operator for next calculation
    firstNumber = null;
    operator = null;
    waitingForSecondNumber = true;
}


// Clear calculator
function clearCalculator() {

    currentDisplayValue = "0";

    firstNumber = null;
    operator = null;
    waitingForSecondNumber = false;

    currentDisplay.textContent = "0";
    previousDisplay.textContent = "";
}


// Delete last character
function deleteNumber() {

    if (waitingForSecondNumber) {
        return;
    }

    if (currentDisplayValue.length > 1) {

        currentDisplayValue =
            currentDisplayValue.slice(0, -1);

    } else {

        currentDisplayValue = "0";

    }

    updateDisplay();
}


// Add click events to all buttons
const buttons = document.querySelectorAll("button");

buttons.forEach(function(button) {

    button.addEventListener("click", function() {

        // Number button
        if (button.dataset.number !== undefined) {

            enterNumber(button.dataset.number);

        }

        // Operator button
        else if (button.dataset.operator !== undefined) {

            chooseOperator(button.dataset.operator);

        }

        // Clear button
        else if (button.dataset.action === "clear") {

            clearCalculator();

        }

        // Delete button
        else if (button.dataset.action === "delete") {

            deleteNumber();

        }

        // Equals button
        else if (button.dataset.action === "equals") {

            showResult();

        }

    });

});
