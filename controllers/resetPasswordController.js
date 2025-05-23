require('dotenv').config(); // doit toujours être en tout début
const db = require("../config/db");
const crypto = require("crypto");
const wpHash = require("wordpress-hash-node");
const nodemailer = require("nodemailer");

// Fonction pour envoyer l'email
async function sendEmail(to, content) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER, // ← prend depuis .env
      pass: process.env.EMAIL_PASS, // ← prend depuis .env
    },
  });

  await transporter.sendMail({
    from: `"Support EcoTrack" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Réinitialisation du mot de passe",
    text: content,
  });
}

// Fonction de hashage compatible WordPress
function cryptPrivate(password, setting) {
  const itoa64 = "./0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

  const output = "*0";
  if (!setting.startsWith("$P$") && !setting.startsWith("$H$")) {
    return output;
  }
  
  const count_log2 = itoa64.indexOf(setting.charAt(3));
  if (count_log2 < 7 || count_log2 > 30) return output;
  
  const count = 1 << count_log2;
  const salt = setting.substring(4, 12);
  if (salt.length !== 8) return output;
  
  let hash = crypto.createHash("md5").update(salt + password).digest();
  for (let i = 0; i < count; i++) {
    hash = crypto.createHash("md5").update(Buffer.concat([hash, Buffer.from(password)])).digest();
  }
  
  let outputHash = setting.substring(0, 12);
  let count2 = 0;
  while (count2 < 16) {
    let value = hash[count2++];
    outputHash += itoa64.charAt(value & 0x3f);
    if (count2 < 16) value |= hash[count2] << 8;
    outputHash += itoa64.charAt((value >> 6) & 0x3f);
    if (count2++ >= 16) break;
    if (count2 < 16) value |= hash[count2] << 16;
    outputHash += itoa64.charAt((value >> 12) & 0x3f);
    if (count2++ >= 16) break;
    outputHash += itoa64.charAt((value >> 18) & 0x3f);
  }
  return outputHash;
}

function hashPassword(password, setting) {
  // Use wordpress-hash-node to hash password
  return wpHash.HashPassword(password);
}

exports.requestReset = async (req, res) => {
  try {
    const { email } = req.body;
    const [users] = await db.query("SELECT ID FROM wp_users WHERE user_email = ?", [email]);
    const user = users[0];
    if (!user) return res.status(404).json({ message: "Email introuvable" });

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60000); // 15 min

    await db.query("INSERT INTO ec_reset_codes (user_id, email, code, expires_at) VALUES (?, ?, ?, ?)", [
      user.ID, email, code, expiresAt
    ]);

    await sendEmail(email, `Voici votre code de réinitialisation : ${code}`);
    res.json({ message: "Code envoyé à votre adresse email." });

  } catch (error) {
    console.error("Erreur dans requestReset:", error);
    res.status(500).json({ message: "Erreur interne" });
  }
};

exports.verifyReset = async (req, res) => {
  try {
    let { email, code, newPassword } = req.body;

    // Nettoyage des entrées
    email = email.trim().toLowerCase();
    code = code.trim();

    // Validation du format du code
    if (!/^\d{6}$/.test(code)) {
      return res.status(400).json({ message: "Format du code invalide. Le code doit contenir 6 chiffres." });
    }

    // Debug : afficher les entrées reçues
    console.log("Tentative de vérification :", { email, code });

    // Debug : afficher tous les codes pour cet email
    const [allCodes] = await db.query(`
      SELECT id, code, used, expires_at FROM ec_reset_codes
      WHERE email = ?
      ORDER BY id DESC
    `, [email]);
    console.log("Tous les codes pour cet email :", allCodes);
    console.log("Code reçu pour vérification (après trim):", code);

    // Debug : afficher l'heure actuelle de la base de données
    const [dbTimeResult] = await db.query(`SELECT NOW() as currentTime;`);
    console.log("Heure actuelle de la base de données :", dbTimeResult[0].currentTime);

    // Requête sans filtre d'expiration pour tester
    const executeQuery = async () => {
      try {
        const [result] = await db.query(`
          SELECT * FROM ec_reset_codes 
          WHERE email = ? AND TRIM(code) = ? AND used = 0
          ORDER BY id DESC LIMIT 1
        `, [email, code]);
        return result;
      } catch (error) {
        if (error.code === 'ECONNRESET') {
          console.warn('ECONNRESET error detected, retrying query...');
          return await db.query(`
            SELECT * FROM ec_reset_codes 
            WHERE email = ? AND TRIM(code) = ? AND used = 0
            ORDER BY id DESC LIMIT 1
          `, [email, code]);
        }
        throw error;
      }
    };
    const codesWithoutExpiry = await executeQuery();
    console.log("Résultat de la requête SQL sans filtre d'expiration :", codesWithoutExpiry);

    const entry = codesWithoutExpiry[0];
    if (!entry) {
      return res.status(400).json({ message: "Code invalide ou expiré. Vérifiez votre email et le code reçu." });
    }

    // Vérification manuelle de l'expiration
    if (new Date(entry.expires_at) < new Date()) {
      return res.status(400).json({ message: "Code expiré. Veuillez demander un nouveau code." });
    }

    // Récupérer le hash actuel pour utiliser comme setting
    const [userRows] = await db.query("SELECT user_pass FROM wp_users WHERE user_email = ?", [email]);
    if (!userRows || userRows.length === 0) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }
    const currentHash = userRows[0].user_pass;

    // Hasher le nouveau mot de passe avec le setting actuel
    const newHash = hashPassword(newPassword, currentHash);

    console.log("Nouveau hash généré pour le mot de passe :", newHash);

    // Mettre à jour le mot de passe dans la base
    await db.query("UPDATE wp_users SET user_pass = ? WHERE user_email = ?", [newHash, email]);
    await db.query("UPDATE ec_reset_codes SET used = 1 WHERE id = ?", [entry.id]);

    res.json({ message: "Mot de passe réinitialisé avec succès" });

  } catch (error) {
    console.error("Erreur dans verifyReset:", error);
    res.status(500).json({ message: "Erreur interne lors de la vérification" });
  }
};
