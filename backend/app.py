from flask import Flask, render_template, request, jsonify
from flask_cors import CORS  # ✅ IMPORT CORS
import tensorflow as tf
import numpy as np
from utils import preprocess_base64_image

app = Flask(__name__)
CORS(app)  # ✅ ENABLE CORS

model = tf.keras.models.load_model('model/digit_model.h5')

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        image_data = data['image']

        processed_image = preprocess_base64_image(image_data)
        print(f"Processed image shape: {processed_image.shape}")

        prediction = model.predict(processed_image)
        predicted_digit = int(np.argmax(prediction))

        return jsonify({'prediction': predicted_digit})
    except Exception as e:
        print(f"Prediction Error: {e}")  # DEBUG LOG
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)