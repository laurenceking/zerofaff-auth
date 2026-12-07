const logger = require("../helpers/logger");
const { asyncQuery, intToTimestamp, userSql } = require("../helpers/db");
const jwt = require("../helpers/jwt");
const config = require("../../config");

const getGoogleConfig = () => (config && config.google) || {};

const verifyGoogleCredential = async credential => {
  const response = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
  );
  if (!response.ok) {
    return null;
  }
  const payload = await response.json();
  const { clientId } = getGoogleConfig();
  if (!clientId || payload.aud !== clientId) {
    return null;
  }
  if (payload.email_verified !== "true" && payload.email_verified !== true) {
    return null;
  }
  return payload;
};

const uniqueUsername = async base => {
  const cleaned = (base || "user")
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, 40) || "user";

  for (let i = 0; i < 20; i += 1) {
    const candidate = i === 0 ? cleaned : `${cleaned}${i}`;
    const exists = await asyncQuery(userSql.selectNoPassword, [
      candidate,
      candidate
    ]);
    if (!exists.rows[0]) {
      return candidate;
    }
  }
  return `${cleaned}${Date.now().toString().slice(-6)}`;
};

module.exports = async ({ credential }) => {
  if (!credential) {
    return { success: false, status: 400, message: "Missing Google credential" };
  }

  const { clientId } = getGoogleConfig();
  if (!clientId) {
    return {
      success: false,
      status: 501,
      message: "Google sign-in is not configured"
    };
  }

  try {
    const payload = await verifyGoogleCredential(credential);
    if (!payload || !payload.email || !payload.sub) {
      return {
        success: false,
        status: 401,
        message: "Invalid Google sign-in token"
      };
    }

    const googleId = payload.sub;
    const email = String(payload.email).toLowerCase();
    const avatarUrl = payload.picture || null;
    const nameHint = (payload.email || "").split("@")[0];

    let userResult = await asyncQuery(userSql.selectByGoogleId, [googleId]);
    let user = userResult.rows[0];

    if (!user) {
      const byEmail = await asyncQuery(userSql.selectNoPassword, [email, email]);
      if (byEmail.rows[0]) {
        // Link existing account (trusted because Google verified the email).
        await asyncQuery(userSql.linkGoogle, [googleId, avatarUrl, byEmail.rows[0].id]);
        userResult = await asyncQuery(userSql.selectByGoogleId, [googleId]);
        user = userResult.rows[0];
      } else {
        const username = await uniqueUsername(nameHint);
        const inserted = await asyncQuery(userSql.insertGoogle, [
          username,
          email,
          googleId,
          avatarUrl
        ]);
        const insertedId = inserted.rows[0] && inserted.rows[0].id;
        if (!insertedId) {
          return { success: false, status: 500, message: "User creation failed" };
        }
        userResult = await asyncQuery(userSql.selectByGoogleId, [googleId]);
        user = userResult.rows[0];
      }
    }

    if (!user) {
      return { success: false, status: 500, message: "Unable to sign in" };
    }

    const data = {
      admin: !!user.admin,
      id: user.sub,
      username: user.name,
      last_login: Date.now()
    };

    await asyncQuery(userSql.loginSuccess, [
      intToTimestamp(Date.now()),
      user.name,
      user.name
    ]);

    logger.info({ ...data, provider: "google" });
    return { success: true, token: jwt.getToken(data), username: user.name };
  } catch (error) {
    logger.error(error);
    return {
      success: false,
      status: 500,
      message: "There was a problem signing in with Google"
    };
  }
};
