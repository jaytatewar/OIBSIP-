
const temperatureInput = document.getElementById("temperature");
const unitSelect = document.getElementById("unit");

const convertBtn = document.getElementById("convertBtn");
const clearBtn = document.getElementById("clearBtn");

const error = document.getElementById("error");

const celsiusOutput = document.getElementById("celsius");
const fahrenheitOutput = document.getElementById("fahrenheit");
const kelvinOutput = document.getElementById("kelvin");

function showError(message) {
    error.textContent = message;

    celsiusOutput.textContent = "--";
    fahrenheitOutput.textContent = "--";
    kelvinOutput.textContent = "--";
}

function convertTemperature() {

    const inputValue = temperatureInput.value.trim();
    const selectedUnit = unitSelect.value;

    // Check empty input
    if (inputValue === "") {
        showError("⚠ Please enter a temperature value.");
        return;
    }

    // Validate numeric input
    const temperature = Number(inputValue);

    if (!Number.isFinite(temperature)) {
        showError("⚠ Please enter a valid numeric value.");
        return;
    }

    let celsius;

    // Convert input to Celsius
    if (selectedUnit === "C") {
        celsius = temperature;
    }
    else if (selectedUnit === "F") {
        celsius = (temperature - 32) * 5 / 9;
    }
    else if (selectedUnit === "K") {
        celsius = temperature - 273.15;
    }

    // Check absolute zero
    if (celsius < -273.15) {
        showError(
            "⚠ Temperature cannot be below absolute zero (-273.15°C)."
        );
        return;
    }

    // Convert Celsius to other units
    const fahrenheit = (celsius * 9 / 5) + 32;
    const kelvin = celsius + 273.15;

    // Display results
    error.textContent = "";

    celsiusOutput.textContent = celsius.toFixed(2);
    fahrenheitOutput.textContent = fahrenheit.toFixed(2);
    kelvinOutput.textContent = kelvin.toFixed(2);
}

// Convert button
convertBtn.addEventListener("click", convertTemperature);

// Enter key support
temperatureInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        convertTemperature();
    }
});

// Clear button
clearBtn.addEventListener("click", function() {

    temperatureInput.value = "";
    unitSelect.value = "C";

    error.textContent = "";

    celsiusOutput.textContent = "--";
    fahrenheitOutput.textContent = "--";
    kelvinOutput.textContent = "--";

    temperatureInput.focus();
});

// Quick example buttons
const quickButtons = document.querySelectorAll(".quick-btn");

quickButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        temperatureInput.value = button.dataset.value;

        convertTemperature();
    });

});
