const { Pool } = require("pg");
const logger = require("./logger");

const config = require("../../config");

let pool = null;

const createPool = () => {
  pool = new Pool({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    database: config.db.database,
    max: 10
  });
  pool.on("error", error => logger.error(error));
};

const asyncQuery = async (query, variables = [], debug = false) => {
  if (!pool) {
    createPool();
  }

  try {
    const result = await pool.query(query, variables);
    if (debug) {
      console.log(query, variables);
    }
    return result;
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

const intToTimestamp = num => new Date(num).toISOString();

const activate = "UPDATE users SET active = true WHERE id = $1";
const insert =
  "INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING id";
const insertGoogle =
  "INSERT INTO users (username, email, password, google_id, avatar_url, active) VALUES ($1, $2, NULL, $3, $4, TRUE) RETURNING id";
const loginFail =
  "UPDATE users SET attempts = attempts + 1, last_attempt = $1 WHERE username = $2 OR email = $3";
const loginSuccess =
  "UPDATE users SET attempts = 0, last_attempt = null, last_login = $1 WHERE username = $2 OR email = $3";
const select =
  "SELECT id AS sub, username AS name, password, active, admin, last_login, attempts, last_attempt, google_id FROM users WHERE (username = $1 OR email = $2) LIMIT 1";
const selectNoPassword =
  "SELECT id, username, email, active, google_id FROM users WHERE username = $1 OR email = $2 LIMIT 1";
const selectByGoogleId =
  "SELECT id AS sub, username AS name, password, active, admin, last_login, attempts, last_attempt, google_id FROM users WHERE google_id = $1 LIMIT 1";
const linkGoogle =
  "UPDATE users SET google_id = $1, avatar_url = COALESCE(avatar_url, $2), active = TRUE WHERE id = $3";
const updatePassword = "UPDATE users SET password = $1 WHERE id = $2";

module.exports = {
  asyncQuery,
  intToTimestamp,
  userSql: {
    activate,
    insert,
    insertGoogle,
    linkGoogle,
    loginFail,
    loginSuccess,
    select,
    selectByGoogleId,
    selectNoPassword,
    updatePassword
  }
};
