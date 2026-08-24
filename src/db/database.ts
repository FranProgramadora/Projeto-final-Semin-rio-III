import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'database.sqlite');
const db = new Database(dbPath, { verbose: console.log });

console.log('Conectado ao banco de dados SQLite.');

// Configura o banco para forçar a verificação de Foreign Keys (Chaves Estrangeiras)
db.pragma('foreign_keys = ON');

initDatabase();

// Função para criar a estrutura do banco (DDL)
function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS pessoas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS professores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pessoa_id INTEGER NOT NULL,
      especialidade TEXT NOT NULL,
      FOREIGN KEY (pessoa_id) REFERENCES pessoas (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS disciplinas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      carga_horaria INTEGER NOT NULL,
      professor_id INTEGER NOT NULL,
      FOREIGN KEY (professor_id) REFERENCES professores (id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_pessoas_email ON pessoas(email);
  `);
  console.log('Tabelas e índices verificados/criados com sucesso (DDL).');
}

// Utilitário para transformar callback do sqlite3 em Promises (para usar com async/await)
// Adaptado para o better-sqlite3 manter a interface do controller
export const dbRun = async (sql: string, params: any[] = []): Promise<any> => {
  const stmt = db.prepare(sql);
  const info = stmt.run(params);
  return { lastID: info.lastInsertRowid, changes: info.changes };
};

export const dbGet = async (sql: string, params: any[] = []): Promise<any> => {
  const stmt = db.prepare(sql);
  return stmt.get(params);
};

export const dbAll = async (sql: string, params: any[] = []): Promise<any[]> => {
  const stmt = db.prepare(sql);
  return stmt.all(params);
};

export default db;
