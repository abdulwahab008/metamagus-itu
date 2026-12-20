# MetaMagus

A desktop/web app for **designing metasurface (nanophotonic) structures and predicting their optical response with deep learning**.
It has a **React + Three.js** frontend (that can also run as an **Electron** desktop app) and a **Flask** backend that runs trained Keras models.

```
metamagus-itu/
├── flask-backend/      # Flask API: absorption, transmission and inverse-design models
│   └── app.py
└── react-frontend/     # React UI, Three.js 3D viewer, Electron shell (electron/main.js)
    └── src/
        ├── App.js              # layout, results area, parameter panel
        ├── AdvancedNavbar.js   # all tabs, forms and API calls
        ├── ThreeJSViewer.js    # 4-view 3D shape viewer
        ├── DraggableShapeItem.js / dnd.js   # drag-and-drop shapes
        ├── Terminal.js         # built-in terminal panel
        └── FileExplorer.js     # folder browser (Electron)
```

## Features

| Area | What it does |
|---|---|
| **Simulation Modeling: 3D shapes** | Enter width / length / height, then drag a shape (cube, sphere, cylinder, torus, cone, octahedron, dodecahedron, tetrahedron, icosahedron) onto the canvas. It is drawn with Three.js in **four views at once** (Simple, XY, YZ, Perspective). Each view can be opened full screen, rotated/zoomed with the mouse, and the shape can be moved with the arrow controls. |
| **Structure Modeling: forward prediction** | Choose a geometry (Bar, Cylinder, Circular, Circular Ring, Other), enter its size in nm, choose the material (Resonator: Plasmonic / Gain / Dielectric with **n, k, λ**, or Substrate), then **Predict Transmission Model**. The result is a 3D plot of the transmission spectrum. |
| **Absorption from a geometry image** | Upload a top-view image of a unit cell. The backend turns it into a 100×100 array, runs the autoencoder, smooths the result (Savitzky–Golay) and returns a **3D absorption spectrum**. |
| **Structure Design: inverse design** | Upload a 2×8 CSV of the target response (orientation angle + intensity). The app first plots the **target amplitude and the polar phase**, then **predict inverse model** returns the structure dimensions (**Length, Width, Height, Period**) together with a histogram of the prediction. |
| **Parameter panel** | The resizable left panel always shows the active tab, material and every value entered. |
| **Terminal** | A resizable VS Code-style terminal panel. In Electron, commands run on the local machine. |
| **Desktop app** | `electron/main.js` adds the MetaMagus window, a native menu (File / Edit / View / Window / Design) and folder/file open dialogs. |

## Screenshots

### Home
![Home](docs/screenshots/01-home.png)

### Simulation Modeling: shape selection
Set the dimensions, then drag a shape icon onto the canvas.
![Shape selection](docs/screenshots/02-simulation-shape-selection.png)

### 3D viewer (Three.js): cube in four views
![3D cube](docs/screenshots/03-3d-viewer-cube.png)

### 3D viewer: torus
![3D torus](docs/screenshots/04-3d-viewer-torus.png)

### Structure Modeling: bar geometry
![Bar geometry](docs/screenshots/05-structure-modeling-bar.png)

### Dielectric resonator material: n, k, λ
![Dielectric material](docs/screenshots/06-dielectric-material.png)

### Transmission model result (3D plot)
![Transmission result](docs/screenshots/07-transmission-result-3d.png)

### Absorption model result from a geometry image (3D plot)
![Absorption result](docs/screenshots/08-absorption-result-3d.png)

### Structure Design: target amplitude and phase from the CSV
![Target graphs](docs/screenshots/09-structure-design-target-graphs.png)

### Inverse design result: predicted Length / Width / Height / Period
![Inverse result](docs/screenshots/10-inverse-design-result.png)

### Terminal
![Terminal](docs/screenshots/11-terminal.png)

> **About the prediction screenshots (07, 08, 10):** the trained model files (`Janeddition_solarmodelnw.hdf5`, `24march_amplitude_forwardmodel_2.hdf5`, `inverse_model.keras`) are not in this repository; `app.py` loads them from `C:/Users/Abdul Wahab/Downloads/`. These screenshots were taken by running the real `app.py` with the three models replaced by stubs that return **synthetic numbers**. All UI, routes and plotting code are the real ones; the curve shapes and the predicted dimensions are **not** real model output. Screenshot 09 (target graphs from the CSV) needs no model and is real.

## Running locally

### Backend
```bash
cd flask-backend
pip install flask flask-cors tensorflow h5py numpy pandas pillow matplotlib scipy
# set autoencoder_path, model_trans_path and inverse_model_path in app.py to your model files
python app.py        # http://127.0.0.1:5000
```

### Frontend (browser)
```bash
cd react-frontend
npm install
npm run start-react  # http://localhost:3000
```

### Frontend (Electron desktop app)
`npm start` runs React and Electron together. Note that the script waits for `http://localhost:4000` while React serves on port 3000, so either start React with `PORT=4000` or change the `wait-on` URL in `package.json`.

## Known issues
- **CSV target graphs:** the frontend also renders `polar_plot_url`, but `/csv_graph` only returns `plot_url` (both plots are in one image), so a broken "Polar Plot" image appears under the graphs.
- **`/api/terminal`:** uses `subprocess` without importing it, so this route fails in the browser version. In Electron the terminal uses IPC instead.
- **Shape icons:** they can only be dragged; clicking one does nothing. Octahedron, dodecahedron, tetrahedron and icosahedron share the same cube icon.
- **3D viewer:** shapes use `MeshBasicMaterial` (no lighting), so they look flat; `MeshStandardMaterial` plus a light would show depth.
- **No behavior yet:** the View tab, Operating Wavelength, and the Phase / Amplitude buttons.
