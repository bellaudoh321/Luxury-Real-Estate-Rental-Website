(function () {
  var toggle = document.querySelector(".about-nav-toggle");
  var panel = document.querySelector(".about-navigations-wrapper");
  if (!toggle || !panel) return;

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    panel.classList.toggle("is-open", open);
  }

  toggle.addEventListener("click", function () {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  panel.addEventListener("click", function (e) {
    if (e.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });

  var mq = window.matchMedia("(min-width: 769px)"); 
  var onChange = function (e) {
    if (e.matches) setOpen(false);
  };
  if (mq.addEventListener) {
    mq.addEventListener("change", onChange);
  } else {
    mq.addListener(onChange);
  }
})();

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const messageInput = document.getElementById("message");
const termsCheckbox = document.getElementById("terms");
const submitBtn = document.getElementById("submitBtn");

function checkFormStatus() {
  const hasName = nameInput.value.trim() !== "";
  const hasEmail = emailInput.value.trim() !== "";
  const hasMessage = messageInput.value.trim() !== "";
  const termsAccepted = termsCheckbox.checked;

  if (hasName && hasEmail && hasMessage && termsAccepted) {
    submitBtn.disabled = false;
  } else {
    submitBtn.disabled = true;
  }
}

nameInput.addEventListener("input", checkFormStatus);
emailInput.addEventListener("input", checkFormStatus);
messageInput.addEventListener("input", checkFormStatus);
termsCheckbox.addEventListener("change", checkFormStatus);
