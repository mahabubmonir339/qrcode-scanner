function login() {
  const user = document.getElementById("username").value;
  const pass = document.getElementById("password").value;
  const msg = document.getElementById("msg");

  if (user === "mahabub" && pass === "abc12345") {
    localStorage.setItem("loggedIn", "true");
    window.location.href = "dashboard.html";
  } else {
    msg.innerText = "❌ Invalid Login";
    msg.style.color = "red";
  }
}
