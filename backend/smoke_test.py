import base64
import io
import numpy as np
from PIL import Image

from app import app  # uses lazy-loaded model and routes


def make_test_digit():
    # Create a simple synthetic '7'-like digit in 28x28
    img = Image.new('L', (28, 28), color=255)
    arr = np.array(img)
    # draw a horizontal line at top and a diagonal
    arr[4, 6:22] = 0
    for i in range(6, 22):
        r = i
        c = min(27, i + 2)
        if r < 28 and c < 28:
            arr[r, c] = 0
    img = Image.fromarray(arr)
    # Convert to PNG base64 (as canvas would send, white bg black stroke)
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    b64 = base64.b64encode(buf.getvalue()).decode('ascii')
    return f"data:image/png;base64,{b64}"


def main():
    client = app.test_client()
    # health
    h = client.get('/health')
    print('HEALTH', h.status_code, h.json)
    # predict
    payload = {'image': make_test_digit()}
    p = client.post('/predict', json=payload)
    print('PREDICT', p.status_code, p.json)


if __name__ == '__main__':
    main()

