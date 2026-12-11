
// CV PRO - Script principal

document.addEventListener("DOMContentLoaded", function () {

  // Navigation
  const menuButton = document.querySelector("#menu-button");
  const navigation = document.querySelector("#navigation");

  if (menuButton && navigation) {
    menuButton.addEventListener("click", function () {
      navigation.classList.toggle("active");
    });
  }

  // Création du CV
  const cvForm = document.querySelector("#cv-form");

  if (cvForm) {
    cvForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const formData = new FormData(cvForm);

      const cvData = {
        nom: formData.get("nom") || "",
        email: formData.get("email") || "",
        telephone: formData.get("telephone") || "",
        adresse: formData.get("adresse") || "",
        profil: formData.get("profil") || "",
        experience: formData.get("experience") || "",
        formation: formData.get("formation") || "",
        competences: formData.get("competences") || ""
      };

      localStorage.setItem("cvpro_data", JSON.stringify(cvData));

      alert("Votre CV a été enregistré avec succès !");
    });
  }

  // Chargement des données enregistrées
  const savedData = localStorage.getItem("cvpro_data");

  if (savedData) {
    console.log("CV PRO : données disponibles", JSON.parse(savedData));
  }

  console.log("CV PRO est prêt !");
});
