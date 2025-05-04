const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const { jwtSecret, jwtExpiresIn } = require("../config/auth");
const crypto = require("crypto");

function checkPassword(password, hash) {
  const itoa64 = "./0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

  function decode64(input, count) {
    let output = 0;
    let i = 0;
    let value = 0;
    let bits = 0;
    let result = 0;
    let j = 0;
    let c;

    for (i = 0; i < count; i++) {
      c = input.charAt(i);
      value = itoa64.indexOf(c);
      if (value < 0) return -1;
      result |= value << bits;
      bits += 6;
      if (bits >= 8) {
        output = result & 0xff;
        result >>= 8;
        bits -= 8;
        j++;
      }
    }
    return output;
  }

  function cryptPrivate(password, setting) {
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

  return hash.length === 34 
    ? cryptPrivate(password, hash) === hash
    : crypto.createHash("md5").update(password).digest("hex") === hash;
}

exports.login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  const executeQuery = async () => {
    try {
      const [result] = await pool.query('SELECT * FROM wp_users WHERE user_login = ?', [username]);
      return result;
    } catch (error) {
      if (error.code === 'ECONNRESET') {
        console.warn('ECONNRESET error detected, retrying query...');
        return await pool.query('SELECT * FROM wp_users WHERE user_login = ?', [username]);
      }
      throw error;
    }
  };

  try {
    const rows = await executeQuery();
    if (!rows || rows.length === 0) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const user = rows[0];
    if (!checkPassword(password, user.user_pass)) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    // Query to get user role from wp_usermeta
    const [roleRows] = await pool.query(
      "SELECT meta_value FROM wp_usermeta WHERE user_id = ? AND meta_key = 'wp_capabilities'",
      [user.ID]
    );

    let role = null;
    if (roleRows && roleRows.length > 0) {
      // meta_value is a serialized PHP array, e.g. a:1:{s:9:"utilisateur";b:1;}
      // Extract role name using regex
      const match = roleRows[0].meta_value.match(/s:\d+:"([^"]+)"/);
      if (match && match[1]) {
        role = match[1];
      }
    }

    const token = jwt.sign(
      { id: user.ID, username: user.user_login, role: role },
      jwtSecret,
      { expiresIn: jwtExpiresIn }
    );

    res.json({ token, role });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.logout = (req, res) => {
  res.json({ message: "Logout successful" });
};

exports.getAll = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM wp_users");
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUserProfile = async (req, res) => {
  const userId = req.user.id;

  const executeQuery = async () => {
    try {
      const [result] = await pool.query('SELECT * FROM wp_users WHERE ID = ?', [userId]);
      return result;
    } catch (error) {
      if (error.code === 'ECONNRESET') {
        console.warn('ECONNRESET error detected, retrying query...');
        return await pool.query('SELECT * FROM wp_users WHERE ID = ?', [userId]);
      }
      throw error;
    }
  };

  try {
    const rows = await executeQuery();
    if (!rows || rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = rows[0];
    res.json({
      id: user.ID,
      username: user.user_login,
      email: user.user_email,
      userImageUrl: user.user_url || null
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};