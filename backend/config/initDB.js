const pool = require('../config/db');

/**
 * Creates KodUser and UserToken tables if they don't already exist.
 */
async function initDB() {
    const createKodUser = `
    CREATE TABLE IF NOT EXISTS KodUser (
      uid       VARCHAR(36)    NOT NULL PRIMARY KEY,
      username  VARCHAR(100)   NOT NULL UNIQUE,
      email     VARCHAR(150)   NOT NULL UNIQUE,
      password  VARCHAR(255)   NOT NULL,
      balance   DECIMAL(15,2)  NOT NULL DEFAULT 100000.00,
      phone     VARCHAR(20)    NOT NULL,
      role      ENUM('Customer','Manager','Admin') NOT NULL DEFAULT 'Customer'
    );
  `;

    const createUserToken = `
    CREATE TABLE IF NOT EXISTS UserToken (
      tid     VARCHAR(36)   NOT NULL PRIMARY KEY,
      token   TEXT          NOT NULL,
      uid     VARCHAR(36)   NOT NULL,
      expiry  DATETIME      NOT NULL,
      FOREIGN KEY (uid) REFERENCES KodUser(uid) ON DELETE CASCADE
    );
  `;

    try {
        await pool.query(createKodUser);
        console.log('✅ KodUser table ready');
        await pool.query(createUserToken);
        console.log('✅ UserToken table ready');
    } catch (err) {
        console.error('❌ Error initialising tables:', err.message);
        throw err;
    }
}

module.exports = initDB;
