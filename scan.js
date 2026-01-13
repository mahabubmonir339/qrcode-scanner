// // ============================
// // LOGIN PROTECTION
// // ============================
// if (localStorage.getItem("loggedIn") !== "true") {
//   window.location.href = "index.html";
// }

// let qr = null;
// let isScanning = false;

// // ============================
// // CAMERA SCAN
// // ============================
// function startScan() {
//   hideInput();
//   stopCamera();

//   const reader = document.getElementById("reader");
//   reader.style.display = "block";
//   reader.innerHTML = "";

//   qr = new Html5Qrcode("reader");

//   qr.start(
//     { facingMode: "environment" },
//     { fps: 10, qrbox: 250 },
//     (decodedText) => {
//       stopCamera();
//       redirectVerify(decodedText);
//     }
//   ).then(() => {
//     isScanning = true;
//   }).catch(err => {
//     console.error("Camera start failed:", err);
//   });
// }

// // ============================
// // ENABLE INPUT (Scanner / Manual)
// // ============================
// function enableInput(type) {
//   stopCamera();

//   const reader = document.getElementById("reader");
//   reader.style.display = "none";
//   reader.innerHTML = "";

//   const input = document.getElementById("qrInput");
//   input.style.display = "block";
//   input.value = "";
//   input.focus();

//   input.placeholder =
//     type === "scanner"
//       ? "Use scanner device now..."
//       : "Type QR code and press Enter...";

//   // Mobile visibility fix
//   setTimeout(() => {
//     input.scrollIntoView({ behavior: "smooth", block: "center" });
//   }, 300);
// }

// // ============================
// // SAFE CAMERA STOP
// // ============================
// function stopCamera() {
//   if (qr && isScanning) {
//     qr.stop()
//       .then(() => {
//         qr.clear();
//         qr = null;
//         isScanning = false;
//       })
//       .catch(() => {
//         // ignore stop errors
//         qr = null;
//         isScanning = false;
//       });
//   }
// }

// // ============================
// // HIDE INPUT
// // ============================
// function hideInput() {
//   const input = document.getElementById("qrInput");
//   input.style.display = "none";
// }

// // ============================
// // ENTER KEY (Scanner + Manual)
// // ============================
// document.getElementById("qrInput").addEventListener("keydown", function (e) {
//   if (e.key === "Enter") {
//     const code = this.value.trim();
//     if (code !== "") {
//       redirectVerify(code);
//     }
//   }
// });

// // ============================
// // COMMON REDIRECT
// // ============================
// function redirectVerify(code) {
//   window.location.href =
//     "verify.html?code=" + encodeURIComponent(code);
// }




// ============================
// LOGIN PROTECTION
// ============================




if (localStorage.getItem("loggedIn") !== "true") {
  window.location.href = "index.html";
}

let qr = null;
let isScanning = false;

// ============================
// CAMERA SCAN
// ============================
function startScan() {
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

  // Mobile visibility fix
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
      checkQR(code);
      this.value = "";
    }
  }
});

// ============================
// MAIN QR CHECK (NO REDIRECT)
// ============================
function checkQR(code) {

  fetch(`check_qr.php?code=${encodeURIComponent(code)}`)
    .then(res => res.json())
    .then(data => {

      if (data.status === "valid") {
        showResult("Welcome, QR Code Valid", "lime");
      }
      else if (data.status === "used") {
        showResult("Sorry, QR Code Already Used", "red");
      }
      else {
        showResult("Invalid QR Code", "orange");
      }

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


