import os
from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import numpy as np
import tensorflow as tf
from utils import preprocess_base64_image

app = Flask(__name__)
CORS(app)

# Lazy-load the model on first use to speed startup
MODEL_PATH = os.getenv("MODEL_PATH", os.path.join("model", "digit_model.h5"))
model = None

def get_model():
    global model
    if model is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")
        # Load once and reuse
        app.logger.info(f"Loading model from: {MODEL_PATH}")
        loaded = tf.keras.models.load_model(MODEL_PATH)
        model = loaded
    return model

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/health', methods=['GET'])
def health():
    try:
        # Check model presence without fully loading twice
        exists = os.path.exists(MODEL_PATH)
        return jsonify({
            'status': 'ok',
            'model_path': MODEL_PATH,
            'model_exists': exists
        }), 200
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json(silent=True) or {}
        image_data = data.get('image')
        if not image_data:
            return jsonify({'error': 'Missing image field'}), 400

        processed_image = preprocess_base64_image(image_data)
        app.logger.debug(f"Processed image shape: {processed_image.shape}")

        mdl = get_model()
        prediction = mdl.predict(processed_image)
        predicted_digit = int(np.argmax(prediction))

        return jsonify({'prediction': predicted_digit}), 200
    except FileNotFoundError as e:
        app.logger.exception("Model not found")
        return jsonify({'error': str(e)}), 500
    except Exception as e:
        app.logger.exception("Prediction Error")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Host/port configurable via env, default to local dev
    host = os.getenv('FLASK_HOST', '127.0.0.1')
    port = int(os.getenv('FLASK_PORT', '5000'))
    debug = os.getenv('FLASK_DEBUG', 'true').lower() in ('1', 'true', 'yes')
    app.run(host=host, port=port, debug=debug)
