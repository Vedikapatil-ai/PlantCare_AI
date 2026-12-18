
const form = document.getElementById("uploadForm");
const imageInput = document.getElementById("plantImage");
const preview = document.getElementById("preview");
const result = document.getElementById("result");
const button = document.getElementById("analyzeButton");

// Preview uploaded plant image
imageInput.addEventListener("change", function () {
    const file = this.files[0];

    preview.innerHTML = "";
    result.innerHTML = "";

    if (file && file.type.startsWith("image/")) {
        const img = document.createElement("img");
        img.src = URL.createObjectURL(file);
        img.alt = "Uploaded plant image";
        preview.appendChild(img);
    }
});

// Send image to local Flask server
form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const file = imageInput.files[0];

    if (!file || !file.type.startsWith("image/")) {
        result.textContent = "Please select a valid plant image.";
        return;
    }

    const formData = new FormData();
    formData.append("plant_image", file);

    result.textContent = "🌿 Analyzing your plant...";

    button.disabled = true;
    button.textContent = "Analyzing...";

    try {
        const response = await fetch("/analyze", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Analysis failed.");
        }

        result.innerHTML = `
            <h3>🌿 Analysis Complete!</h3>
            <p><strong>Predicted Disease:</strong> ${data.prediction}</p>
            <p><strong>Model Confidence:</strong> ${data.confidence}%</p>
            <p>Note: This is an AI-generated suggestion, not a confirmed diagnosis.</p>
        `;

    } catch (error) {
        result.textContent = "Error: " + error.message;
        console.error(error);

    } finally {
        button.disabled = false;
        button.textContent = "Analyze Plant";
    }
});
