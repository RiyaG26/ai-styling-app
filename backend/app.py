from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from werkzeug.utils import secure_filename
from PIL import Image
import torch
import clip
import torchvision.transforms as transforms

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

device = "cuda" if torch.cuda.is_available() else "cpu"
model, preprocess = clip.load("ViT-B/32", device=device)

FASHION_LABELS = ["shirt", "jeans", "dress", "jacket", "coat", "skirt", "shorts", "t-shirt", "blazer", "sweater"]
text_tokens = clip.tokenize(FASHION_LABELS).to(device)

@app.route('/suggest-outfit', methods=['POST'])
def suggest_outfit():
    images = request.files.getlist("images")
    inputs = request.form.to_dict()

    saved_images = []
    identified_items = []

    for img in images:
        filename = secure_filename(img.filename)
        path = os.path.join(UPLOAD_FOLDER, filename)
        img.save(path)
        saved_images.append(path)

        image = preprocess(Image.open(path).convert("RGB")).unsqueeze(0).to(device)
        with torch.no_grad():
            image_features = model.encode_image(image)
            text_features = model.encode_text(text_tokens)

            logits_per_image, _ = model(image, text_tokens)
            probs = logits_per_image.softmax(dim=-1).cpu().numpy()[0]

        best_index = probs.argmax()
        identified_items.append(FASHION_LABELS[best_index])

    mood = inputs.get("mood", "")
    occasion = inputs.get("occasion", "")
    venue = inputs.get("venue", "")
    weather = inputs.get("weather", "")

    outfit = f"Based on your wardrobe: {', '.join(identified_items)}. Recommended for a {mood} {occasion} at a {venue} on a {weather} day."

    return jsonify({"outfit": outfit})

if __name__ == '__main__':
    app.run(debug=True)
