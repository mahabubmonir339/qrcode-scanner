const params = new URLSearchParams(window.location.search);
const code = params.get("code");
const result = document.getElementById("result");
const backBtn = document.getElementById("backBtn");

fetch(`check_qr.php?code=${code}`)
  .then(res => res.json())
  .then(data => {

    if (data.status === "valid") {
      show("QR Code Valid", "success");
    }
    else if (data.status === "used") {
      show("QR Code Already Used", "error");
    }
    else {
      show("Invalid QR Code", "error");
    }

    // show back button after check
    backBtn.style.display = "block";
  });

function show(text, className) {
  result.innerText = text;
  result.className = className;
}

// back to dashboard
function goBack() {
  window.location.href = "dashboard.html";
}

