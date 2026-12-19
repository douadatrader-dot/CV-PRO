
document.addEventListener('DOMContentLoaded', function () {

  const cvForm = document.getElementById('cvForm');
  const cvPreview = document.getElementById('cvPreview');
  const langBtn = document.getElementById('langBtn');

  if (!cvForm || !cvPreview) {
    console.error('Formulaire CV PRO introuvable.');
    return;
  }

  function addSection(container, title, content) {
    const heading = document.createElement('h3');
    heading.textContent = title;

    const paragraph = document.createElement('p');
    paragraph.textContent = content || 'Non renseigné';

    container.appendChild(heading);
    container.appendChild(paragraph);
  }

  cvForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const job = document.getElementById('job').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const education = document.getElementById('education').value.trim();
    const experience = document.getElementById('experience').value.trim();
    const skills = document.getElementById('skills').value.trim();

    cvPreview.replaceChildren();

    const heading = document.createElement('h2');
    heading.textContent = name || 'Votre nom';
    cvPreview.appendChild(heading);

    const profession = document.createElement('p');
    profession.textContent = job || 'Profession';
    cvPreview.appendChild(profession);

    const contact = document.createElement('p');
    contact.textContent = [email, phone].filter(Boolean).join(' | ');
    cvPreview.appendChild(contact);

    cvPreview.appendChild(document.createElement('hr'));

    addSection(cvPreview, 'Formation', education);
    addSection(cvPreview, 'Expérience professionnelle', experience);
    addSection(cvPreview, 'Compétences', skills);

    cvPreview.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  });

  if (langBtn) {
    langBtn.addEventListener('click', function () {
      alert('La version anglaise sera disponible prochainement !');
    });
  }

});
