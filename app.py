import os
import base64
import cv2
import numpy as np
import torch
import torch.nn.functional as F
from torchvision import transforms
from PIL import Image
from flask import Flask, render_template, request, jsonify

from model_loader import get_model

app = Flask(__name__)

# Load Model once at startup
model, device = get_model()

idx_to_class = {
    0: "0", 1: "1", 2: "2", 3: "3", 4: "4",
    5: "5", 6: "6", 7: "7", 8: "8", 9: "9"
}

transform = transforms.Compose([
    transforms.Resize((28, 28)),
    transforms.ToTensor(),
    transforms.Normalize((0.5,), (0.5,))
])

def prepare_image(img_pil):
    # Force Grayscale for 1-Channel Model
    img_pil = img_pil.convert('L')
    img_tensor = transform(img_pil)
    # Add batch dimension
    img_tensor = img_tensor.unsqueeze(0)
    return img_tensor.to(device)

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    image_data = data.get('image')

    if not image_data:
        return jsonify({'error': 'No image provided'}), 400

    # 1. Decode Image
    img_bytes = base64.b64decode(image_data.split(',')[1])
    nparr = np.frombuffer(img_bytes, np.uint8)
    img_cv = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    # 2. Preprocessing
    gray = cv2.cvtColor(img_cv, cv2.COLOR_BGR2GRAY)
    _, thresh = cv2.threshold(gray, 127, 255, cv2.THRESH_BINARY)

    # 3. Find Contours
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    char_rois = []
    for cnt in contours:
        x, y, w, h = cv2.boundingRect(cnt)
        if w > 5 and h > 10:
            char_rois.append((x, y, w, h))

    char_rois.sort(key=lambda x: x[0])

    predicted_digits = ""

    with torch.no_grad():
        for (x, y, w, h) in char_rois:
            # Crop and Pad
            pad = 4
            x1 = max(0, x - pad)
            y1 = max(0, y - pad)
            x2 = min(gray.shape[1], x + w + pad)
            y2 = min(gray.shape[0], y + h + pad)

            digit_crop = gray[y1:y2, x1:x2]
            h_crop, w_crop = digit_crop.shape
            size = max(h_crop, w_crop)
            
            if size == 0: continue

            canvas = np.zeros((size, size), dtype=np.uint8)
            x_offset = (size - w_crop) // 2
            y_offset = (size - h_crop) // 2
            canvas[y_offset:y_offset+h_crop, x_offset:x_offset+w_crop] = digit_crop

            # Predict
            pil_img = Image.fromarray(canvas)
            input_tensor = prepare_image(pil_img)
            
            outputs = model(input_tensor)
            probs = F.softmax(outputs, dim=1)
            confidence, pred = torch.max(probs, dim=1)
            
            digit_class = pred.item()
            if confidence.item() > 0.1:
                predicted_digits += str(digit_class)

    # --- Return Data matching your JS Expectations ---
    # The JS expects: data.result, data.input, data.raw
    if not predicted_digits:
        return jsonify({
            'result': '?',
            'input': 'No Digit Found',
            'raw': ''
        })

    # For MNIST, input and result are the same (e.g., "4")
    return jsonify({
        'result': predicted_digits,  # The final number (e.g. "42")
        'input': predicted_digits,   # Shows under "Recognized Input"
        'raw': ''                    # Empty for MNIST (no text classes like "four")
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)