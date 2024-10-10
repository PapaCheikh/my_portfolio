function sendMail(e) {
    e.preventDefault(); // Empêche le rechargement de la page

    let params = {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        subject: document.getElementById("subject").value,
        message: document.getElementById("message").value,
    };

    emailjs.send("service_wke77ib", "template_aon857j", params)
        .then(function(response) {
            alert("Votre message a été envoyé avec succès !");
        })
        .catch(function(error) {
            alert("Échec de l'envoi du message. Veuillez réessayer plus tard.");
        });
}
