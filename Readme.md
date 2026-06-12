## Num Predictor
NumPredictor is a machine learning project that recognizes handwritten digits drawn by users on a digital canvas. The application uses a Convolutional Neural Network (CNN) trained on the MNIST dataset to classify digits from 0 to 9 with high accuracy.

## Features 
1. Interactive drawing canvas for digit input
2. Real-time handwritten digit prediction
3. CNN-based deep learning model
4. Image preprocessing and normalization
5. Trained on the MNIST dataset
6. Simple and user-friendly interface

## Tech Stack
- Python
- Pytorch
- NumPy
- OpenCV
- Flask 
- HTML, Taiwind CSS, JavaScript 

## How it works
- Draw a digit on the canvas.
- The image is resized and preprocessed to match the MNIST format.
- The CNN model analyzes the image.
- The predicted digit is displayed to the user.

## Model Description
* The model uses a Convolutional Neural Network (CNN) consisting of:
    1. Convolutional Layers (3 layers with ReLU AF)
    2. Max Pooling Layers
    3. Fully Connected Layers (256 inputs to 10 outputs)
    4. Softmax Output Layer
* Accuracy
    1. Train accuracy - 99.80% (42617/42749)
    2. Test accuracy - 99.20% (5308/5356)
* Transformer
    1. Resize image to 28x28
    2. Convert image to tensor
    3. Normalize image with mean = 0.5, std = 0.5 
* Optimizer - torch.optim.Adam(model.parameters(), lr=0.001)
* Loss function - torch.nn.CrossEntropyLoss()
* Batch size = 64, Epochs = 20

## Project Setup
Clone the repository
```bash
git clone https://github.com/Tanmeiii/Handwritten-digit-recognizer.git
```
Move into the project directory
```bash
cd Handwritten-digit-recognizer
```
Install Dependencies
```bash
pip install -r requirements.txt
```
Run the application
```bash
python app.py
```

## Folder Structure
```bash
NUMPREDICTOR/
├── assets/
│   └── data/                       # Dataset
│   └── custom.png                  # Custom image for testing
│   └── numPredictor_CNN.ipynb      # Actual model notebook
|          
├── static/
│   └── script.js 
|
├── templates/
│   └── index.html                  # Frontend
│
├── app.py                          # Backend
├── model_loader.py                 # CNN model with same architecture as notebook
├── model.pth                       # Weights taken from model with best training results
├── requirements.txt                 
│
└── README.md                 
```

## Author
GitHub: https://github.com/Tanmeiii



