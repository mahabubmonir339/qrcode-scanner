// ============================
// LOGIN PROTECTION
// ============================
if (localStorage.getItem("loggedIn") !== "true") {
  window.location.href = "index.html";
}

let qr = null;
let isScanning = false;
let lastMode = "scanner"; // camera | scanner | manual

// ============================
// HISTORY STORAGE
// ============================
let historyData = JSON.parse(localStorage.getItem("scanHistory")) || [];
let currentPage = 1;
const rowsPerPage = 10;

// Load history on reload
window.addEventListener("DOMContentLoaded", () => {
  renderHistory();
});

// ============================
// CAMERA SCAN
// ============================
function startScan() {
  lastMode = "camera";
  hideInput();
  stopCamera();
  clearResult();

  const reader = document.getElementById("reader");
  reader.style.display = "block";
  reader.innerHTML = "";

  qr = new Html5Qrcode("reader");

  qr.start(
    { facingMode: "environment" },
    { fps: 10, qrbox: 250 },
    (decodedText) => {
      stopCamera();
      checkQR(decodedText);
    }
  ).then(() => {
    isScanning = true;
  }).catch(err => {
    console.error("Camera start failed:", err);
  });
}

// ============================
// ENABLE INPUT (Scanner / Manual)
// ============================
function enableInput(type) {
  lastMode = type;
  stopCamera();
  clearResult();

  const reader = document.getElementById("reader");
  reader.style.display = "none";
  reader.innerHTML = "";

  const input = document.getElementById("qrInput");
  input.style.display = "block";
  input.value = "";
  input.focus();

  input.placeholder =
    type === "scanner"
      ? "Use scanner device now..."
      : "Type QR code and press Enter...";

  setTimeout(() => {
    input.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 300);
}

// ============================
// SAFE CAMERA STOP
// ============================
function stopCamera() {
  if (qr && isScanning) {
    qr.stop()
      .then(() => {
        qr.clear();
        qr = null;
        isScanning = false;
      })
      .catch(() => {
        qr = null;
        isScanning = false;
      });
  }
}

// ============================
// HIDE INPUT
// ============================
function hideInput() {
  const input = document.getElementById("qrInput");
  input.style.display = "none";
}

// ============================
// ENTER KEY (Scanner + Manual)
// ============================
document.getElementById("qrInput").addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    const code = this.value.trim();
    if (code !== "") {
      this.value = "";
      checkQR(code);
    }
  }
});

// ============================
// MAIN QR CHECK
// ============================
function checkQR(code) {

  fetch(`check_qr.php?code=${encodeURIComponent(code)}`)
    .then(res => res.json())
    .then(data => {

      let text = "";
      let color = "";

      if (data.status === "valid") {
        text = "Welcome, QR Code Valid";
        color = "lime";
      }
      else if (data.status === "used") {
        text = "Sorry, QR Code Already Used";
        color = "red";
      }
      else {
        text = "Invalid QR Code";
        color = "orange";
      }

      showResult(text, color);
      addHistory(code, text);

      // 🔁 AUTO RESTART (ALL MODES)
      setTimeout(() => {
        if (lastMode === "camera") {
          startScan();
        } else {
          document.getElementById("qrInput").focus();
        }
      }, 2000);

    })
    .catch(() => {
      showResult("Server Error", "red");
    });
}

// ============================
// RESULT UI
// ============================
function showResult(text, color) {
  const result = document.getElementById("result");
  result.innerText = text;
  result.style.color = color;
}

function clearResult() {
  const result = document.getElementById("result");
  if (result) result.innerText = "";
}

// ============================
// HISTORY + PAGINATION
// ============================
function addHistory(code, status) {
  const item = {
    code,
    status,
    time: new Date().toLocaleTimeString()
  };

  historyData.unshift(item);
  if (historyData.length > 100) historyData.pop();

  localStorage.setItem("scanHistory", JSON.stringify(historyData));

  currentPage = 1;
  renderHistory();
}

function renderHistory() {
  const tbody = document.querySelector("#historyTable tbody");
  if (!tbody) return;

  tbody.innerHTML = "";

  const start = (currentPage - 1) * rowsPerPage;
  const end = start + rowsPerPage;
  const pageData = historyData.slice(start, end);

  pageData.forEach((row, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td data-label="QR Code">${row.code}</td>
      <td data-label="Status">${row.status}</td>
      <td data-label="Time">${row.time}</td>
    `;

    if (index === 0) tr.style.background = "#0f766e33";
    tbody.appendChild(tr);
  });

  renderPagination();
}

function renderPagination() {
  let pagination = document.getElementById("pagination");

  if (!pagination) {
    pagination = document.createElement("div");
    pagination.id = "pagination";
    document.querySelector(".box").appendChild(pagination);
  }

  pagination.innerHTML = "";

  const totalPages = Math.ceil(historyData.length / rowsPerPage);
  if (totalPages <= 1) return;

  // ◀ Previous
  const prevBtn = document.createElement("button");
  prevBtn.innerHTML = "&#8592;";
  prevBtn.disabled = currentPage === 1;
  prevBtn.onclick = () => {
    currentPage--;
    renderHistory();
  };
  pagination.appendChild(prevBtn);

  // Page indicator (1 / 5)
  const pageInfo = document.createElement("button");
  pageInfo.innerText = `${currentPage} / ${totalPages}`;
  pageInfo.disabled = true;
  pagination.appendChild(pageInfo);

  // ▶ Next
  const nextBtn = document.createElement("button");
  nextBtn.innerHTML = "&#8594;";
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.onclick = () => {
    currentPage++;
    renderHistory();
  };
  pagination.appendChild(nextBtn);

  // 🗑 Clear History
  const clearBtn = document.createElement("button");
  clearBtn.id = "clearHistoryBtn";
  clearBtn.innerText = "Clear";
  clearBtn.onclick = () => {
    if (confirm("Clear all scan history?")) {
      historyData = [];
      localStorage.removeItem("scanHistory");
      renderHistory();
    }
  };
  pagination.appendChild(clearBtn);
}

