// static/script.js

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
let drawing = false;

ctx.fillStyle = 'black';
ctx.fillRect(0, 0, canvas.width, canvas.height);

canvas.addEventListener('mousedown', () => drawing = true);
canvas.addEventListener('mouseup', () => drawing = false);
canvas.addEventListener('mouseleave', () => drawing = false);
canvas.addEventListener('mousemove', draw);

function draw(e) {
    if (!drawing) return;
    const rect = canvas.getBoundingClientRect();
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(e.clientX - rect.left, e.clientY - rect.top, 10, 0, 2 * Math.PI);
    ctx.fill();
}

function clearCanvas() {
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    document.getElementById('result').textContent = "Draw a digit and click predict.";
}

function predict() {
    const image = canvas.toDataURL('image/png');
    fetch('/predict', {
        method: 'POST',
        body: JSON.stringify({ image: image }),
        headers: { 'Content-Type': 'application/json' }
    })
    .then(res => res.json())
    .then(data => {
        if (data.prediction !== undefined) {
            document.getElementById('result').textContent = `Prediction: ${data.prediction}`;
        } else {
            document.getElementById('result').textContent = `Error: ${data.error}`;
        }
    });
}
