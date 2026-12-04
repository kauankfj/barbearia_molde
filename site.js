// Menu mobile e interações simples do site.
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
menuButton?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "✕" : "☰";
});

// Carrossel da página inicial.
const slides = [...document.querySelectorAll(".slide")];
const dots = [...document.querySelectorAll(".dot")];
let currentSlide = 0;
function showSlide(index) {
  if (!slides.length) return;
  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle("active-slide", i === currentSlide));
  dots.forEach((dot, i) => dot.classList.toggle("selected", i === currentSlide));
}
document.querySelector(".next")?.addEventListener("click", () => showSlide(currentSlide + 1));
document.querySelector(".prev")?.addEventListener("click", () => showSlide(currentSlide - 1));
dots.forEach((dot, i) => dot.addEventListener("click", () => showSlide(i)));

// Formulário demonstrativo: configure um serviço de envio para receber mensagens.
document.querySelector("#contact-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector("#contact-feedback").textContent = "Mensagem validada! Para receber mensagens, conecte este formulário a um serviço de envio ou WhatsApp.";
  document.querySelector("#contact-form").reset();
});
