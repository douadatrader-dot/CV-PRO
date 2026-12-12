document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("cvForm");
  const preview = document.getElementById("cvPreview");

  function add(tag, text) {
    const el = document.createElement(tag);
    el.textContent = text;
    el.style.whiteSpace = "pre-line";
    preview.appendChild(el);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const [name, job, email, phone, education, experience, skills] =
      [...form.querySelectorAll("input, textarea")].map(f => f.value.trim());

    preview.textContent = "";
    add("h2", name);
    add("h3", job);
    add("p", [email, phone].filter(Boolean).join(" | "));

    [["Formation", education],
     ["Expérience professionnelle", experience],
     ["Compétences", skills]].forEach(([title, value]) => {
      if (value) {
        add("h3", title);
        add("p", value);
      }
    });

    preview.scrollIntoView({ behavior: "smooth" });
  });
});
