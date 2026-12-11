(() => {
  const toggle = document.querySelector(".about-nav-toggle");
  const panel = document.querySelector(".about-navigations-wrapper");
  
  if (!toggle || !panel) return;

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    panel.classList.toggle("is-open", open);
  };

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  panel.addEventListener("click", (e) => {
    if (e.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });

  const mq = window.matchMedia("(min-width: 769px)"); 
  const onChange = (e) => {
    if (e.matches) setOpen(false);
  };

  mq.addEventListener("change", onChange);

})();

(() => {

  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const messageInput = document.getElementById("message");
  const termsCheckbox = document.getElementById("terms");
  const submitBtn = document.getElementById("submitBtn");

  if (!nameInput || !emailInput || !messageInput || !termsCheckbox || !submitBtn) {
    console.warn("Form elements not found on this page.");
    return; 
  }

  const checkFormStatus = () => {
    const hasName = nameInput.value.trim() !== "";
    const hasEmail = emailInput.value.trim() !== "";
    const hasMessage = messageInput.value.trim() !== "";
    const termsAccepted = termsCheckbox.checked;

    submitBtn.disabled = !(hasName && hasEmail && hasMessage && termsAccepted);
  };

  nameInput.addEventListener("input", checkFormStatus);
  emailInput.addEventListener("input", checkFormStatus);
  messageInput.addEventListener("input", checkFormStatus);
  termsCheckbox.addEventListener("change", checkFormStatus);
})();

sessionStorage.setItem('previousPage', window.location.href);

const form = document.getElementById('letsconnectform');
const submitBtn = document.getElementById('submitBtn');

form.addEventListener('submit', function() {
  
  submitBtn.classList.add('loading');
  
  submitBtn.disabled = true;
});