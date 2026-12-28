// Get DOM elements
const fileInput = document.getElementById("file-input");
const photo = document.getElementById("photo");
const cropContainer = document.getElementById("crop-container");
const downloadBtn = document.getElementById("download-btn");
const resultCanvas = document.getElementById("result-canvas");
const ctx = resultCanvas.getContext("2d");

const controls = document.getElementById("controls");
const zoomInput = document.getElementById("zoom");
const tiltInput = document.getElementById("tilt");
const message = document.getElementById("message");

// How far the photo can be zoomed, relative to the size that just covers the frame
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 6;

// Transformation variables for positioning, scaling, and rotation
let scale = 1;
let coverScale = 1; // scale at which the photo just covers the frame
let frameSize = cropContainer.clientWidth;
let posX = 0;
let posY = 0;
let rotation = 0; // in degrees
let quarterTurns = 0; // the part of the rotation that the slider doesn't show
let isDragging = false;
let startX = 0;
let startY = 0;
let isPinching = false;
let initialPinchDistance = 0;
let initialScale = 1;
let pinchMidpoint = { x: 0, y: 0 };
let initialAngle = 0;
let initialRotation = 0;
let fixedImagePoint = { x: 0, y: 0 };

let originalFileName = "";

// Handle file upload
fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  // Lets the same file be chosen again
  fileInput.value = "";
  if (!file) return;

  const url = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    if (photo.src) URL.revokeObjectURL(photo.src);
    photo.onload = fitPhoto;
    photo.src = url;
    photo.hidden = false;
    originalFileName = file.name;
    message.textContent = "";
    cropContainer.classList.add("has-photo");
    controls.disabled = false;
    downloadBtn.disabled = false;
  };
  image.onerror = () => {
    URL.revokeObjectURL(url);
    message.textContent =
      "This browser can’t open that file. Try a JPG or PNG photo.";
  };
  image.src = url;
});

// Scale and center the photo so that it covers the crop frame
function fitPhoto() {
  const imgWidth = photo.naturalWidth;
  const imgHeight = photo.naturalHeight;
  frameSize = cropContainer.clientWidth;
  coverScale = Math.max(frameSize / imgWidth, frameSize / imgHeight);
  scale = coverScale;
  rotation = 0;
  posX = (frameSize - imgWidth * scale) / 2;
  posY = (frameSize - imgHeight * scale) / 2;
  updateTransform();
}

function hasPhoto() {
  return !downloadBtn.disabled;
}

function clampScale(value) {
  return Math.min(
    Math.max(value, coverScale * MIN_ZOOM),
    coverScale * MAX_ZOOM
  );
}

// Zoom so that the given point of the frame stays in place
function zoomTo(newScale, x, y) {
  const ratio = clampScale(newScale) / scale;
  scale *= ratio;
  posX = x - (x - posX) * ratio;
  posY = y - (y - posY) * ratio;
}

// Rotate around the center of the frame
function rotateTo(degrees) {
  const center = frameSize / 2;
  const rad = ((degrees - rotation) * Math.PI) / 180;
  const dx = posX - center;
  const dy = posY - center;
  posX = center + Math.cos(rad) * dx - Math.sin(rad) * dy;
  posY = center + Math.sin(rad) * dx + Math.cos(rad) * dy;
  rotation = degrees;
}

function drawTransform() {
  photo.style.transform = `translate(${posX}px, ${posY}px) scale(${scale}) rotate(${rotation}deg)`;
}

// Update the CSS transform of the image and the sliders that mirror it
function updateTransform() {
  drawTransform();
  quarterTurns = Math.round(rotation / 90);
  zoomInput.value = Math.log2(scale / coverScale);
  tiltInput.value = rotation - quarterTurns * 90;
}

// Keep the same crop when the frame changes size (turned phone, resized window)
new ResizeObserver(() => {
  const newSize = cropContainer.clientWidth;
  if (!newSize || newSize === frameSize) return;
  const ratio = newSize / frameSize;
  frameSize = newSize;
  if (!hasPhoto()) return;
  scale *= ratio;
  coverScale *= ratio;
  posX *= ratio;
  posY *= ratio;
  drawTransform();
}).observe(cropContainer);

// ---------------------------
// Sliders and Buttons
// ---------------------------
zoomInput.addEventListener("input", () => {
  zoomTo(coverScale * 2 ** zoomInput.value, frameSize / 2, frameSize / 2);
  drawTransform();
});

tiltInput.addEventListener("input", () => {
  rotateTo(quarterTurns * 90 + Number(tiltInput.value));
  drawTransform();
});

document.getElementById("turn-btn").addEventListener("click", () => {
  rotateTo(rotation + 90);
  updateTransform();
});

document.getElementById("reset-btn").addEventListener("click", fitPhoto);

// ---------------------------
// Mouse Events (Desktop)
// ---------------------------
cropContainer.addEventListener("mousedown", (e) => {
  if (!hasPhoto() || e.button !== 0) return;
  e.preventDefault();
  isDragging = true;
  startX = e.clientX;
  startY = e.clientY;
  cropContainer.classList.add("dragging");
});

document.addEventListener("mousemove", (e) => {
  if (!isDragging) return;
  const dx = e.clientX - startX;
  const dy = e.clientY - startY;
  startX = e.clientX;
  startY = e.clientY;
  posX += dx;
  posY += dy;
  updateTransform();
});

document.addEventListener("mouseup", () => {
  isDragging = false;
  cropContainer.classList.remove("dragging");
});

// Mouse wheel for zooming (desktop)
cropContainer.addEventListener("wheel", (e) => {
  if (!hasPhoto()) return;
  e.preventDefault();
  const delta = e.deltaY;
  const zoomFactor = delta < 0 ? 1.1 : 0.9;

  // Get mouse position relative to the container
  const rect = cropContainer.getBoundingClientRect();
  const offsetX = e.clientX - rect.left;
  const offsetY = e.clientY - rect.top;

  zoomTo(scale * zoomFactor, offsetX, offsetY);
  updateTransform();
});

// ---------------------------
// Touch Events (Mobile)
// ---------------------------
cropContainer.addEventListener("touchstart", (e) => {
  if (!hasPhoto()) return;
  e.preventDefault();
  if (e.touches.length === 1) {
    // Single touch: start dragging
    isDragging = true;
    isPinching = false;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  } else if (e.touches.length === 2) {
    // Two fingers: start pinch-zoom & rotation
    isDragging = false; // Ensure dragging is disabled during pinch
    isPinching = true;
    initialPinchDistance = getDistance(e.touches[0], e.touches[1]);
    initialScale = scale;
    initialRotation = rotation;
    pinchMidpoint = getMidpoint(e.touches[0], e.touches[1]);

    // Get the fixed point in container coordinates
    const rect = cropContainer.getBoundingClientRect();
    const fixedPointX = pinchMidpoint.x - rect.left;
    const fixedPointY = pinchMidpoint.y - rect.top;

    // Convert fixed point into image coordinates based on the initial transformation,
    // taking rotation into account.
    const r = (initialRotation * Math.PI) / 180;
    fixedImagePoint = {
      x:
        (Math.cos(r) * (fixedPointX - posX) +
          Math.sin(r) * (fixedPointY - posY)) /
        initialScale,
      y:
        (-Math.sin(r) * (fixedPointX - posX) +
          Math.cos(r) * (fixedPointY - posY)) /
        initialScale,
    };
    // Store initial angle for rotation calculation
    initialAngle = getAngle(e.touches[0], e.touches[1]);
  }
});

cropContainer.addEventListener("touchmove", (e) => {
  if (!hasPhoto()) return;
  e.preventDefault();
  if (isPinching && e.touches.length === 2) {
    // Handle pinch zoom & rotation
    const newDistance = getDistance(e.touches[0], e.touches[1]);
    const newAngle = getAngle(e.touches[0], e.touches[1]);

    scale = clampScale(initialScale * (newDistance / initialPinchDistance));

    rotation = initialRotation + (newAngle - initialAngle) * (180 / Math.PI);

    // Recalculate position to maintain zoom center
    const newMidpoint = getMidpoint(e.touches[0], e.touches[1]);
    const rect = cropContainer.getBoundingClientRect();
    const fixedX = newMidpoint.x - rect.left;
    const fixedY = newMidpoint.y - rect.top;
    const r = (rotation * Math.PI) / 180;

    posX =
      fixedX -
      scale *
        (Math.cos(r) * fixedImagePoint.x - Math.sin(r) * fixedImagePoint.y);
    posY =
      fixedY -
      scale *
        (Math.sin(r) * fixedImagePoint.x + Math.cos(r) * fixedImagePoint.y);

    requestAnimationFrame(updateTransform);
  } else if (!isPinching && e.touches.length === 1 && isDragging) {
    // Dragging with one finger
    const dx = e.touches[0].clientX - startX;
    const dy = e.touches[0].clientY - startY;

    posX += dx;
    posY += dy;

    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;

    requestAnimationFrame(updateTransform);
  }
});

function handleTouchEnd(e) {
  if (e.touches.length < 2) {
    isPinching = false;
  }
  // One finger left after a pinch: carry on dragging with it
  isDragging = e.touches.length === 1;
  if (isDragging) {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }
}
cropContainer.addEventListener("touchend", handleTouchEnd);
cropContainer.addEventListener("touchcancel", handleTouchEnd);

// Helper functions for touch events
function getDistance(touch1, touch2) {
  const dx = touch2.clientX - touch1.clientX;
  const dy = touch2.clientY - touch1.clientY;
  return Math.sqrt(dx * dx + dy * dy);
}

function getMidpoint(touch1, touch2) {
  return {
    x: (touch1.clientX + touch2.clientX) / 2,
    y: (touch1.clientY + touch2.clientY) / 2,
  };
}

function getAngle(touch1, touch2) {
  return Math.atan2(
    touch2.clientY - touch1.clientY,
    touch2.clientX - touch1.clientX
  );
}

// ---------------------------
// Rotate with the Arrow Keys (Desktop)
// ---------------------------
document.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  // The arrows already move a focused slider
  if (!hasPhoto() || e.target.type === "range") return;
  if (document.querySelector("dialog[open]")) return;

  rotateTo(rotation + (e.key === "ArrowLeft" ? -2 : 2));
  updateTransform();
});

// ---------------------------
// Cropping & Download
// ---------------------------
downloadBtn.addEventListener("click", () => {
  if (!hasPhoto()) return;

  // JPEG has no transparency: the area the photo doesn't reach is white
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, resultCanvas.width, resultCanvas.height);
  ctx.imageSmoothingQuality = "high";

  ctx.save();
  // Scale the context so that the crop frame maps to a 600×600 canvas
  ctx.scale(600 / frameSize, 600 / frameSize);

  // --- Apply the same transformation as used in CSS ---
  // Our transformation (with transform-origin set to top-left) is:
  //   translate(posX, posY) then scale(scale) then rotate(rotation)
  // The equivalent transformation matrix is computed as follows:
  const rad = (rotation * Math.PI) / 180;
  const a = scale * Math.cos(rad);
  const b = scale * Math.sin(rad);
  const c = -scale * Math.sin(rad);
  const d = scale * Math.cos(rad);
  const e = posX;
  const f = posY;
  ctx.transform(a, b, c, d, e, f);

  // Draw the original image at (0, 0)
  ctx.drawImage(photo, 0, 0);
  ctx.restore();

  const name = `cropped_${originalFileName.replace(/\.[^.]*$/, "")}.jpg`;
  resultCanvas.toBlob((blob) => saveFile(blob, name), "image/jpeg", 0.92);
});

async function saveFile(blob, name) {
  // On iPhone and iPad a download lands in Files; the share sheet can also
  // save to Photos. iPadOS reports itself as a Mac with a touch screen.
  const isIOS =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const files = [new File([blob], name, { type: blob.type })];

  if (isIOS && navigator.canShare?.({ files })) {
    try {
      await navigator.share({ files });
      return;
    } catch (error) {
      // The person closed the share sheet
      if (error.name === "AbortError") return;
    }
  }

  const link = document.createElement("a");
  link.download = name;
  link.href = URL.createObjectURL(blob);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

// ---------------------------
// Popups
// ---------------------------
function setupModal(openButton, modal) {
  openButton.addEventListener("click", () => modal.showModal());

  modal
    .querySelector(".close-btn")
    .addEventListener("click", () => modal.close());

  // Close the popup on a click on the backdrop (the dialog itself)
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();
  });
}

setupModal(
  document.getElementById("info-btn"),
  document.getElementById("modal-info")
);
setupModal(
  document.getElementById("photo-sample-btn"),
  document.getElementById("modal-sample")
);
