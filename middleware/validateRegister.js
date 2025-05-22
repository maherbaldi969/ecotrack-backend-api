const validator = require('validator');

module.exports = (req, res, next) => {
  const { user_login, user_email, user_pass, display_name, role } = req.body;

  // Vérifier la présence des champs
  if (!user_login || !user_email || !user_pass || !display_name || !role) {
    return res.status(400).json({ message: 'Tous les champs sont obligatoires.' });
  }

  // Valider le format de l’email
  if (!validator.isEmail(user_email)) {
    return res.status(400).json({ message: 'Email invalide.' });
  }

  // Vérifier la complexité du mot de passe
  if (
    user_pass.length < 8 ||
    !/[A-Z]/.test(user_pass) ||
    !/[a-z]/.test(user_pass) ||
    !/[0-9]/.test(user_pass) ||
    !/[!@#$%^&*]/.test(user_pass)
  ) {
    return res.status(400).json({
      message:
        'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial.'
    });
  }

  // Nettoyer les entrées (anti-XSS)
  req.body.user_login = validator.escape(user_login);
  req.body.display_name = validator.escape(display_name);

  next();
};