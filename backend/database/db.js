const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'farm.db');

class SyncDB {
  constructor(sqlJs, buffer) {
    this._db = buffer ? new sqlJs.Database(buffer) : new sqlJs.Database();
    this._path = DB_PATH;
  }

  exec(sql) {
    this._db.run(sql);
    this._save();
  }

  prepare(sql) {
    const db = this._db;
    const save = () => this._save();
    return {
      run(...params) {
        db.run(sql, params);
        save();
        const r = db.exec('SELECT last_insert_rowid() as id');
        return { lastInsertRowid: r[0] ? r[0].values[0][0] : null };
      },
      get(...params) {
        const res = db.exec(sql, params);
        if (!res.length || !res[0].values.length) return undefined;
        const cols = res[0].columns;
        const vals = res[0].values[0];
        return Object.fromEntries(cols.map((c, i) => [c, vals[i]]));
      },
      all(...params) {
        const res = db.exec(sql, params);
        if (!res.length) return [];
        const cols = res[0].columns;
        return res[0].values.map(row =>
          Object.fromEntries(cols.map((c, i) => [c, row[i]]))
        );
      }
    };
  }

  _save() {
    const data = this._db.export();
    fs.writeFileSync(this._path, Buffer.from(data));
  }

  close() {
    this._db.close();
  }
}

async function initDB() {
  const SQL = await initSqlJs();
  let db;

  if (fs.existsSync(DB_PATH)) {
    const buf = fs.readFileSync(DB_PATH);
    db = new SyncDB(SQL, buf);
  } else {
    db = new SyncDB(SQL, null);
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS batches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      breed TEXT NOT NULL,
      chicks_count INTEGER NOT NULL,
      chick_cost REAL NOT NULL,
      start_date TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS daily_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      batch_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      feed_used REAL DEFAULT 0,
      mortality INTEGER DEFAULT 0,
      medication TEXT,
      daily_expense REAL DEFAULT 0,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (batch_id) REFERENCES batches(id)
    );
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      batch_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      description TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (batch_id) REFERENCES batches(id)
    );
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      batch_id INTEGER NOT NULL,
      birds_sold INTEGER NOT NULL,
      price_per_bird REAL NOT NULL,
      total_revenue REAL NOT NULL,
      date TEXT NOT NULL,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (batch_id) REFERENCES batches(id)
    );
  `);

  const row = db.prepare('SELECT COUNT(*) as c FROM batches').get();
  if (row.c === 0) seedData(db);

  return db;
}

function seedData(db) {
  db.prepare(`INSERT INTO batches (name,breed,chicks_count,chick_cost,start_date,status) VALUES (?,?,?,?,?,?)`)
    .run('Batch A - Jan 2024','Broiler',500,150000,'2024-01-05','closed');
  const b1 = db.prepare('SELECT last_insert_rowid() as id').get().id;

  db.prepare(`INSERT INTO batches (name,breed,chicks_count,chick_cost,start_date,status) VALUES (?,?,?,?,?,?)`)
    .run('Batch B - Mar 2024','Broiler',300,90000,'2024-03-01','active');
  const b2 = db.prepare('SELECT last_insert_rowid() as id').get().id;

  const ir = db.prepare(`INSERT INTO daily_records (batch_id,date,feed_used,mortality,medication,daily_expense,notes) VALUES (?,?,?,?,?,?,?)`);
  [[b1,'2024-01-06',25,3,'Newcastle vaccine',5000,'Day 1 - all birds healthy'],
   [b1,'2024-01-10',30,2,null,3000,null],
   [b1,'2024-01-15',35,5,'Gumboro vaccine',4000,'Slight cough observed'],
   [b1,'2024-01-20',40,1,null,3500,null],
   [b2,'2024-03-02',20,1,'Marek vaccine',3000,'Day 1 - good'],
   [b2,'2024-03-07',22,2,null,2500,null],
   [b2,'2024-03-12',25,0,'Newcastle vaccine',2000,'All birds healthy'],
  ].forEach(r => ir.run(...r));

  const ie = db.prepare(`INSERT INTO expenses (batch_id,type,amount,date,description) VALUES (?,?,?,?,?)`);
  [[b1,'feed',45000,'2024-01-10','Starter feed 50 bags'],
   [b1,'drugs',12000,'2024-01-12','Antibiotics and vitamins'],
   [b1,'labor',20000,'2024-01-31','Farm worker salary'],
   [b1,'utilities',8000,'2024-01-31','Electricity and water'],
   [b1,'feed',55000,'2024-01-20','Finisher feed 60 bags'],
   [b2,'feed',28000,'2024-03-05','Starter feed 30 bags'],
   [b2,'drugs',7500,'2024-03-08','Vitamins and vaccines'],
   [b2,'labor',15000,'2024-03-15','Farm worker salary'],
  ].forEach(e => ie.run(...e));

  const is = db.prepare(`INSERT INTO sales (batch_id,birds_sold,price_per_bird,total_revenue,date,notes) VALUES (?,?,?,?,?,?)`);
  is.run(b1,200,2800,560000,'2024-02-10','First sale - live birds');
  is.run(b1,278,2900,806200,'2024-02-15','Final sale - remaining birds');
  is.run(b2,50,2700,135000,'2024-03-20','Partial sale');
}

module.exports = { initDB };
