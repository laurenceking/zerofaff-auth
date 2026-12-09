const fs = require("fs");
const path = require("path");

const loadEnvFile = filePath => {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  content.split(/\r?\n/).forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) return;
    const key = match[1];
    let value = match[2] || "";
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  });
};

// Load .env from project root. Existing process env vars take precedence.
loadEnvFile(path.resolve(__dirname, "..", ".env"));

const env = process.env;
const pick = (name, fallback) =>
  env[name] === undefined || env[name] === "" ? fallback : env[name];
const pickInt = (name, fallback) => {
  const value = pick(name, undefined);
  if (value === undefined) return fallback;
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const baseUrl = pick("APP_BASE_URL", "http://localhost:3002");

const config = {
  api: {
    host: pick("API_HOST", "0.0.0.0"),
    port: pickInt("API_PORT", pickInt("PORT", 3002))
  },
  db: {
    host: pick("DB_HOST", "localhost"),
    port: pickInt("DB_PORT", 5432),
    user: pick("DB_USER", ""),
    password: pick("DB_PASSWORD", ""),
    database: pick("DB_NAME", "")
  },
  emailContent: {
    from: pick("EMAIL_FROM", "Auth <no-reply@localhost:3002>"),
    activate: {
      subject: pick("EMAIL_ACTIVATE_SUBJECT", "Activate account"),
      html: token =>
        pick(
          "EMAIL_ACTIVATE_HTML",
          `<h1>Account activation</h1><p>You have signed up for an account, please <a href="${baseUrl}?token=${token}">click here to activate</a></p>`
        ).replace(/\{token\}/g, token).replace(/\{baseUrl\}/g, baseUrl),
      text: token =>
        pick(
          "EMAIL_ACTIVATE_TEXT",
          `Account activation: Please go to ${baseUrl}?token=${token} to activate your account.`
        ).replace(/\{token\}/g, token).replace(/\{baseUrl\}/g, baseUrl)
    },
    recover: {
      subject: pick("EMAIL_RECOVER_SUBJECT", "Recover account"),
      html: token =>
        pick(
          "EMAIL_RECOVER_HTML",
          `<h1>Account recovery</h1><p>If you did not request account recovery please ignore this email. Otherwise please <a href="${baseUrl}?recover=${token}">click here to set a new password</a></p>`
        ).replace(/\{token\}/g, token).replace(/\{baseUrl\}/g, baseUrl),
      text: token =>
        pick(
          "EMAIL_RECOVER_TEXT",
          `Account recovery: If you did not request account recovery please ignore this email. Otherwise please go to ${baseUrl}?recover=${token} to set a new password`
        ).replace(/\{token\}/g, token).replace(/\{baseUrl\}/g, baseUrl)
    }
  },
  site: {
    login_url: pick("LOGIN_URL", ""),
    title: pick("SITE_TITLE", "Authentication")
  },
  google: {
    clientId: pick("GOOGLE_CLIENT_ID", "")
  },
  token: {
    algorithm: pick("TOKEN_ALGORITHM", "RS256"),
    issuer: pick("TOKEN_ISSUER", "auth"),
    ttl: pickInt("TOKEN_TTL", 86400)
  }
};

module.exports = config;
