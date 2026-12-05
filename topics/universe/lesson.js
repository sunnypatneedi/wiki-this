// Live score for the plain lesson. The feedback text itself comes from the shared app.js.
document.addEventListener("DOMContentLoaded", () => {
  const sets = [...document.querySelectorAll(".q fieldset")], out = document.getElementById("score");
  const paint = () => {
    let a = 0, r = 0;
    sets.forEach((f) => { const p = f.querySelector("input:checked"); if (p) { a++; if (p.dataset.ok) r++; } });
    out.textContent = a === sets.length ? `Done: ${r} of ${sets.length} right. Revisit any idea linked under a question.` : `${a} of ${sets.length} answered · ${r} right so far`;
  };
  sets.forEach((f) => f.addEventListener("change", paint));
  paint();
});
