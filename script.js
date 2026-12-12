document.getElementById('cvForm').addEventListener('submit', function(e) {
  e.preventDefault();
  var name = document.getElementById('name').value || 'Votre nom';
  var job = document.getElementById('job').value || 'Profession';
  var email = document.getElementById('email').value || '';
  var phone = document.getElementById('phone').value || '';
  var education = document.getElementById('education').value || '';
  var experience = document.getElementById('experience').value || '';
  var skills = document.getElementById('skills').value || '';

  document.getElementById('cvPreview').innerHTML =
    '<h2>' + name + '</h2>' +
    '<p><strong>' + job + '</strong></p>' +
    '<p>' + email + ' | ' + phone + '</p>' +
    '<hr><h3>Formation</h3><p>' + education + '</p>' +
    '<h3>Experience</h3><p>' + experience + '</p>' +
    '<h3>Competences</h3><p>' + skills + '</p>';
});

document.getElementById('langBtn').addEventListener('click', function() {
  alert('Version anglaise bientot disponible !');
});
