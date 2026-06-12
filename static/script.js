// --- Canvas Setup ---
const canvas = document.getElementById("drawingCanvas");
const ctx = canvas.getContext("2d");
const clearBtn = document.getElementById("clearBtn");
const calculateBtn = document.getElementById("calculateBtn");

// UI Elements
const emptyState = document.getElementById("emptyState");
const loadingState = document.getElementById("loadingState");
const resultState = document.getElementById("resultState");
const answerText = document.getElementById("answerText");
const inputText = document.getElementById("inputText");
const rawText = document.getElementById("rawText");
const resetViewBtn = document.getElementById("resetViewBtn");

// Error Toast
const errorToast = document.getElementById("errorToast");
const errorTextSpan = document.getElementById("errorText");

let isDrawing = false;
let lastX = 0;
let lastY = 0;
let strokeColor = "#ffffff";

// Resize canvas to fit container
function resizeCanvas() {
  const parent = canvas.parentElement;
  // Save current drawing content to prevent loss on resize
  const tempCanvas = document.createElement('canvas');
  const tempCtx = tempCanvas.getContext('2d');
  tempCanvas.width = canvas.width;
  tempCanvas.height = canvas.height;
  if(canvas.width > 0) tempCtx.drawImage(canvas, 0, 0);

  canvas.width = parent.clientWidth;
  canvas.height = parent.clientHeight;

  // Restore content
  ctx.drawImage(tempCanvas, 0, 0);

  // Reset styles
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.lineWidth = 6;
  ctx.shadowBlur = 4;
  ctx.shadowColor = "rgba(255, 255, 255, 0.5)";
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// --- Drawing Logic ---
function getCoordinates(e) {
  const rect = canvas.getBoundingClientRect();
  let clientX, clientY;

  if (e.touches && e.touches.length > 0) {
    clientX = e.touches[0].clientX;
    clientY = e.touches[0].clientY;
  } else {
    clientX = e.clientX;
    clientY = e.clientY;
  }

  return {
    x: clientX - rect.left,
    y: clientY - rect.top,
  };
}

function startDrawing(e) {
  isDrawing = true;
  const coords = getCoordinates(e);
  lastX = coords.x;
  lastY = coords.y;
  draw(e); // Allow dots
}

function stopDrawing() {
  isDrawing = false;
  ctx.beginPath();
}

function draw(e) {
  if (!isDrawing) return;
  e.preventDefault(); // Stop scrolling

  const coords = getCoordinates(e);

  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
  ctx.lineTo(coords.x, coords.y);

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 6 + Math.random() * 2;
  ctx.stroke();

  lastX = coords.x;
  lastY = coords.y;
}

// Event Listeners
canvas.addEventListener("mousedown", startDrawing);
canvas.addEventListener("mousemove", draw);
canvas.addEventListener("mouseup", stopDrawing);
canvas.addEventListener("mouseout", stopDrawing);

canvas.addEventListener("touchstart", startDrawing, { passive: false });
canvas.addEventListener("touchmove", draw, { passive: false });
canvas.addEventListener("touchend", stopDrawing);

// --- UI Interactions ---
clearBtn.addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  resetUI();
});

resetViewBtn.addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  resetUI();
});

function resetUI() {
  emptyState.classList.remove("hidden");
  resultState.classList.add("hidden");
  loadingState.classList.add("hidden");
  loadingState.classList.remove("flex");
  hideError();
}

function showError(msg) {
  errorTextSpan.textContent = msg;
  errorToast.classList.remove("translate-x-full");
  setTimeout(hideError, 3000);
}

function hideError() {
  errorToast.classList.add("translate-x-full");
}

// --- Core Logic (Backend Communication) ---
calculateBtn.addEventListener("click", async () => {
  // Check if empty
  const pixelBuffer = new Uint32Array(
    ctx.getImageData(0, 0, canvas.width, canvas.height).data.buffer
  );
  if (!pixelBuffer.some((color) => color !== 0)) {
    showError("Please write something first!");
    return;
  }

  // Show Loading
  emptyState.classList.add("hidden");
  resultState.classList.add("hidden");
  loadingState.classList.remove("hidden");
  loadingState.classList.add("flex");

  try {
    // 1. Get Image Data
    const dataURL = canvas.toDataURL('image/png');

    // 2. Send to Backend
    const response = await fetch('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: dataURL })
    });

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error);
    }

    // 3. Update UI with Results
    loadingState.classList.add("hidden");
    loadingState.classList.remove("flex");

    inputText.textContent = data.input;
    rawText.textContent = "Raw: " + (data.raw || "");
    answerText.textContent = data.result || "?";

    resultState.classList.remove("hidden");

  } catch (err) {
    console.error(err);
    loadingState.classList.add("hidden");
    loadingState.classList.remove("flex");
    emptyState.classList.remove("hidden");
    showError("Prediction failed. Is server running?");
  }
});