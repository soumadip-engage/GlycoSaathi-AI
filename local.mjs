import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import {
  randomUUID,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
export function database(file = ":memory:") {
  const db = new DatabaseSync(file);
  db.exec(
    readFileSync("schema.sql", "utf8").replaceAll(
      "CREATE TABLE ",
      "CREATE TABLE IF NOT EXISTS ",
    ),
  );
  db.exec(
    "CREATE TABLE IF NOT EXISTS accounts (name TEXT PRIMARY KEY,id TEXT UNIQUE, salt TEXT, digest BLOB)",
  );
  function prepare(q) {
    const statement = db.prepare(q);
    const bound = (...args) => ({
      bind: bound,
      run() {
        return { meta: statement.run(...args) };
      },
      first() {
        return statement.get(...args);
      },
      all() {
        return { results: statement.all(...args) };
      },
    });
    return bound();
  }
  return {
    prepare,
    batch(items) {
      db.exec("BEGIN IMMEDIATE");
      try {
        const out = items.map((i) => i.run());
        db.exec("COMMIT");
        return out;
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
    close: () => db.close(),
  };
}
export function account(db, { name, pass, operation }) {
  if (
    typeof name !== "string" ||
    !/^[a-zA-Z0-9_-]{3,30}$/.test(name) ||
    typeof pass !== "string" ||
    pass.length < 12 ||
    pass.length > 120
  )
    return null;
  name = name.toLowerCase();
  const match = db
    .prepare("SELECT * FROM accounts WHERE name=?")
    .bind(name)
    .first();
  const salt = match?.salt || randomBytes(16).toString("hex");
  const digest = scryptSync(pass, salt, 64);
  if (operation === "register" && !match) {
    const id = randomUUID();
    db.prepare("INSERT INTO accounts VALUES(?,?,?,?)")
      .bind(name, id, salt, digest)
      .run();
    return id;
  }
  return operation === "login" && match && timingSafeEqual(match.digest, digest)
    ? match.id
    : null;
}
