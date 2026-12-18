
from flask import Flask, render_template, request, jsonify
from PIL import Image
import tensorflow as tf
import numpy as np
import json
import os

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

# Load the trained AI model
model = tf.keras.models.load_model("plantcare_model.keras")

# Load disease class names
with open("class_names.json", "r") as file:
    class_names = json.load(file)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/analyze", methods=["POST"])
def analyze():

    if "plant_image" not in request.files:
        return jsonify({"error": "Please upload a plant image."}), 400

    try:
        image = Image.open(
            request.files["plant_image"].stream
        ).convert("RGB")

        image = image.resize((160, 160))

        img_array = np.array(image, dtype=np.float32)
        img_array = np.expand_dims(img_array, axis=0)

        predictions = model.predict(img_array, verbose=0)

        index = int(np.argmax(predictions[0]))

        return jsonify({
            "prediction": class_names[index],
            "confidence": round(
                float(predictions[0][index]) * 100, 2
            )
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
