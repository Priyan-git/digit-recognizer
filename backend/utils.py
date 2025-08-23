# utils.py

import numpy as np
from PIL import Image
import io
import re
import base64

def preprocess_base64_image(image_base64):
    """
    Converts a base64 image string (from canvas) into a preprocessed numpy array
    suitable for MNIST model prediction.
    """
    # Remove header like "data:image/png;base64,"
    image_data = re.sub('^data:image/.+;base64,', '', image_base64)
    
    # Decode the image and convert to grayscale
    image_bytes = base64.b64decode(image_data)
    image = Image.open(io.BytesIO(image_bytes)).convert('L')

    # Resize to 28x28 (MNIST format) with Pillow compatibility
    try:
        resample = Image.Resampling.LANCZOS
    except AttributeError:
        resample = getattr(Image, 'LANCZOS', Image.BICUBIC)
    image = image.resize((28, 28), resample)

    # Invert: canvas has white digit on black bg, MNIST is black digit on white bg
    image_array = 255 - np.array(image)

    # Normalize pixel values
    image_array = image_array / 255.0

    # Reshape to (1, 28, 28, 1) for CNN model
    image_array = image_array.reshape(1, 28, 28, 1)

    return image_array
