import os
import numpy as np
from tensorflow.keras.models import model_from_json, load_model
from tensorflow.keras.initializers import Orthogonal
from tensorflow.keras.losses import MeanSquaredError
from flask import Flask, request, render_template, jsonify
from PIL import Image, ImageOps, ImageDraw
import pandas as pd
import matplotlib
from mpl_toolkits.mplot3d import Axes3D
matplotlib.use('Agg')
import h5py
from werkzeug.utils import secure_filename
import tensorflow as tf
from tensorflow.keras.utils import get_custom_objects
import re
import matplotlib.pyplot as plt
import io
from scipy.signal import savgol_filter
import base64
from flask_cors import CORS
import logging

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'static/uploads'
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

logging.basicConfig(level=logging.DEBUG)

print(tf.__version__)

def register_custom_objects():
    class CustomFunctional(tf.keras.Model):
        pass

    get_custom_objects().update({"Functional": CustomFunctional})

def custom_load_model(model_path, custom_objects=None):
    register_custom_objects()

    with h5py.File(model_path, 'r') as f:
        model_config = f.attrs.get('model_config')
        if model_config is None:
            raise ValueError('No model found in config.')

        model_config = model_config.decode('utf-8') if isinstance(model_config, bytes) else model_config
        
        
        model_config = re.sub(r'\"time_major\":\s?false,?\s?', '', model_config)
        model_config = re.sub(r'\"implementation\":\s?2,?\s?', '', model_config)

        model = model_from_json(model_config, custom_objects=custom_objects)

        for layer in model.layers:
            if hasattr(layer, 'cell') and hasattr(layer.cell, 'config'):
                layer.cell.config.pop('time_major', None)
                layer.cell.config.pop('implementation', None)

        model.load_weights(model_path)
    return model

autoencoder_path = r'C:\Users\Abdul Wahab\Downloads\Janeddition_solarmodelnw.hdf5'
custom_objects = {'Orthogonal': Orthogonal}

try:
    autoencoder = custom_load_model(autoencoder_path, custom_objects=custom_objects)
except RuntimeError as e:
    print(e)
    autoencoder = None


model_trans_path = 'C:/Users/Abdul Wahab/Downloads/24march_amplitude_forwardmodel_2.hdf5'
model_trans_custom_objects = {'mse': MeanSquaredError()}

try:
    model_trans = load_model(model_trans_path, custom_objects=model_trans_custom_objects)
except RuntimeError as e:
    print(e)
    model_trans = None


inverse_model_path = 'C:/Users/Abdul Wahab/Downloads/inverse_model.keras' 
try:
    inverse_model = load_model(inverse_model_path, custom_objects=custom_objects)
except RuntimeError as e:
    print(f"Error loading inverse model: {e}")
    inverse_model = None

def process_image(image):
    try:
        image = ImageOps.grayscale(image)
        is_binary = np.all(np.isin(np.array(image), [0, 255]))
        image = image.convert('RGB')
        image = image.resize((100, 100))
        image_array = np.array(image) / 255.0
        image_array = np.expand_dims(image_array, axis=0)

        return image_array, bool(is_binary)  
    except Exception as e:
        raise RuntimeError(f"Error processing image: {e}")

def create_graph(prediction):
    smoothed_prediction = savgol_filter(prediction, window_length=51, polyorder=3)
    
    fig = plt.figure(figsize=(12, 8), dpi=150)
    ax = fig.add_subplot(111, projection='3d')
    
    x = np.arange(len(smoothed_prediction))
    y = smoothed_prediction
    z = np.zeros_like(x)
    
    ax.plot(x, y, zs=z, zdir='y', c='r', alpha=0.8)
    ax.bar(x, y, zs=z, zdir='y', color='b', alpha=0.5)
    
    ax.set_xlabel('Wavelength', fontsize=12)
    # ax.set_ylabel('Absorption', fontsize=12)
    ax.set_zlabel('Intensity', fontsize=12)
    # ax.set_title('3D Prediction Result', fontsize=16)
    
    ax.view_init(elev=20, azim=45)
    plt.tight_layout()
    
    img = io.BytesIO()
    plt.savefig(img, format='png')
    img.seek(0)
    plt.close(fig)
    return img

@app.route('/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'})

    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'})

    if file:
        filename = secure_filename(file.filename)
        file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(file_path)

        image = Image.open(file_path)
        processed_image, is_binary = process_image(image)

        prediction = autoencoder.predict(processed_image)
        prediction = prediction.reshape(1000)

        img = create_graph(prediction)

        buffered = io.BytesIO()
        Image.open(img).save(buffered, format="PNG")
        img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")

        return jsonify({"img_data": img_str, "is_binary": bool(is_binary)})

@app.route('/predict', methods=['POST'])
def predict():
    try:
        if request.is_json:
            data = request.get_json()
        else:
            data = request.form

        height = float(data['height'])
        length = float(data['length'])
        width = float(data['width'])
        period = float(data['period'])
        n = float(data['n'])
        k = float(data['k'])
        lamda = float(data['lambda'])

        input_data = np.array([[height, length, width, period, n, k, lamda]])
        prediction = model_trans.predict(input_data).flatten()

        fig = plt.figure(figsize=(12, 8), dpi=150)
        ax = fig.add_subplot(111, projection='3d')

        x = np.arange(len(prediction))
        y = prediction
        z = np.zeros_like(x)

        ax.plot(x, y, zs=z, zdir='y', c='r', alpha=0.8)
        ax.bar(x, y, zs=z, zdir='y', color='b', alpha=0.5)

        ax.set_xlabel('Index', fontsize=12)
       
        ax.set_zlabel('Intensity', fontsize=12)
        

        ax.view_init(elev=20, azim=45)
        plt.tight_layout()

        img = io.BytesIO()
        plt.savefig(img, format='png')
        img.seek(0)
        plot_url = base64.b64encode(img.getvalue()).decode('utf8')
        plt.close(fig)

        return jsonify({
            'plot_url': plot_url
        })
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'error': str(e)}), 400


@app.route('/predict_inverse', methods=['POST'])
def predict_inverse():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400

    file = request.files['file']

    try:
        data = pd.read_csv(file)
        if data.shape != (2, 8):
            return jsonify({'error': 'Invalid CSV shape. Expected 2x8 matrix.'}), 400

        input_data = data.to_numpy().reshape(1, 2, 8)

    except Exception as e:
        return jsonify({'error': str(e)}), 400

    try:
        # Retrieve n, k, and lambda from the form data
        n = float(request.form.get('n', None))
        k = float(request.form.get('k', None))
        lamda = float(request.form.get('lambda', None))

        if n is None or k is None or lamda is None:
            return jsonify({'error': 'Missing n, k, or lambda values.'}), 400

        # Prepare input2_data as an array of n, k, and lambda
        input2_data = np.array([[n, k, lamda]])

        # Make prediction
        prediction = inverse_model.predict([input_data, input2_data])

        # Create and save histogram plot
        plt.figure(figsize=(12, 8), dpi=150)
        plt.hist(prediction.flatten(), bins=50)
        plt.xlabel('Prediction Values')
        plt.ylabel('Frequency')
        plt.title('Inverse model prediction')
        plt.tight_layout()

        img = io.BytesIO()
        plt.savefig(img, format='png')
        img.seek(0)
        img_base64 = base64.b64encode(img.getvalue()).decode('utf8')
        plt.close()

        return jsonify({'prediction': prediction.tolist(), 'graph': img_base64})

    except Exception as e:
        return jsonify({'error': str(e)}), 400



@app.route('/csv_graph', methods=['POST'])
def csv_graph():
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400

    file = request.files['file']
    
    try:
        df = pd.read_csv(file)
        
        if df.shape != (2, 8):
            return jsonify({'error': 'Invalid CSV shape. Expected 2x8 matrix.'}), 400

        
        fig, axs = plt.subplots(1, 2, figsize=(15, 5), dpi=150)

        
        axs[0].plot(df.iloc[0, :], df.iloc[1, :], marker='o')
        axs[0].set_title('Target Trans Amplitude')
        axs[0].set_xlabel('Orientation Angle')
        axs[0].set_ylabel('Intensity')
        axs[0].set_ylim(df.iloc[1, :].min() - 0.1, df.iloc[1, :].max() + 0.1)
        # axs[0].set_xticks([0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5])
        axs[0].set_yticks([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9])
     
        axs[1] = plt.subplot(122, projection='polar')
        axs[1].plot(df.iloc[0, :] * np.pi / 180, df.iloc[1, :], marker='o')
        axs[1].set_title('Target Trans Phase')

        plt.tight_layout()

       
        img = io.BytesIO()
        plt.savefig(img, format='png')
        img.seek(0)
        plot_url = base64.b64encode(img.getvalue()).decode('utf8')
        img.close()

        return jsonify({'plot_url': plot_url}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500



@app.route('/api/terminal', methods=['POST'])
def terminal_command():
    data = request.json
    command = data['command']
    current_path = data['currentPath']

    try:
     
        os.chdir(current_path)
       
        result = subprocess.run(command, shell=True, capture_output=True, text=True)
        
        if result.returncode == 0:
            return jsonify({'output': result.stdout})
        else:
            return jsonify({'error': result.stderr})
    except Exception as e:
        return jsonify({'error': str(e)})

    
if __name__ == '__main__':
    app.run(debug=True)

