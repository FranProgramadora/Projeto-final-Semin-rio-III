import { Request, Response } from 'express';
import { dbRun, dbAll, dbGet } from '../db/database';
import { Professor } from '../models/Professor';

// MVC: Controller para gerenciar a lógica de requisições de Professores
export class ProfessorController {
  
  // DQL: Consultas avançadas (JOINs e Funções de Agregação)
  static async listarTodos(req: Request, res: Response): Promise<void> {
    try {
      // Usando INNER JOIN, Função de Agregação (COUNT) e GROUP BY
      const query = `
        SELECT 
          p.id AS pessoa_id, p.nome, p.email, 
          pr.id AS professor_id, pr.especialidade,
          COUNT(d.id) AS total_disciplinas
        FROM pessoas p
        INNER JOIN professores pr ON p.id = pr.pessoa_id
        LEFT JOIN disciplinas d ON pr.id = d.professor_id
        GROUP BY p.id, pr.id
        ORDER BY p.nome ASC;
      `;
      
      const resultados = await dbAll(query);
      
      // Coleções: Mapeando os resultados para objetos da classe Professor
      // Isso demonstra uso correto da POO recebendo dados do BD
      const professores = resultados.map((row: any) => {
        return {
          pessoa_id: row.pessoa_id,
          professor_id: row.professor_id,
          nome: row.nome,
          email: row.email,
          especialidade: row.especialidade,
          apresentacao: new Professor(row.nome, row.email, row.especialidade, row.pessoa_id, row.professor_id).apresentar(),
          total_disciplinas: row.total_disciplinas
        };
      });

      res.json(professores);
    } catch (error: any) {
      // Manipulação de Dados e Erros (tratamento de exceção)
      console.error('Erro ao listar professores:', error);
      res.status(500).json({ erro: 'Falha ao buscar os registros.', detalhe: error.message });
    }
  }

  // DML: Inserção com transação "manual" (Pessoa e depois Professor)
  static async criar(req: Request, res: Response): Promise<void> {
    const { nome, email, especialidade } = req.body;
    
    try {
      // 1. Instanciando objeto (valida regras de negócio via encapsulamento no Set)
      const novoProfessor = new Professor(nome, email, especialidade);
      
      // 2. DML: Insert na tabela pai (pessoas)
      const queryPessoa = `INSERT INTO pessoas (nome, email) VALUES (?, ?)`;
      const resPessoa = await dbRun(queryPessoa, [novoProfessor.nome, novoProfessor.email]);
      
      const pessoaId = resPessoa.lastID;

      // 3. DML: Insert na tabela filha (professores)
      const queryProfessor = `INSERT INTO professores (pessoa_id, especialidade) VALUES (?, ?)`;
      await dbRun(queryProfessor, [pessoaId, novoProfessor.especialidade]);

      res.status(201).json({ mensagem: 'Professor criado com sucesso!', id_pessoa: pessoaId });
    } catch (error: any) {
      console.error('Erro ao criar professor:', error);
      res.status(400).json({ erro: 'Falha ao salvar o registro.', detalhe: error.message });
    }
  }

  // DML: Exclusão
  static async deletar(req: Request, res: Response): Promise<void> {
    const { id } = req.params; // ID da pessoa
    
    try {
      // Graças ao ON DELETE CASCADE no DDL, ao deletar a pessoa, deleta o professor e suas disciplinas
      const query = `DELETE FROM pessoas WHERE id = ?`;
      const result = await dbRun(query, [id]);

      if (result.changes === 0) {
         res.status(404).json({ erro: 'Professor não encontrado.' });
         return;
      }
      
      res.json({ mensagem: 'Professor removido com sucesso!' });
    } catch (error: any) {
      console.error('Erro ao excluir:', error);
      res.status(500).json({ erro: 'Falha ao excluir o registro.' });
    }
  }

  // Novo método para adicionar disciplinas a um professor (DML)
  static async adicionarDisciplina(req: Request, res: Response): Promise<void> {
    const { professor_id } = req.params;
    const { nome, carga_horaria } = req.body;

    try {
      const query = `INSERT INTO disciplinas (nome, carga_horaria, professor_id) VALUES (?, ?, ?)`;
      await dbRun(query, [nome, carga_horaria, professor_id]);
      res.status(201).json({ mensagem: 'Disciplina adicionada com sucesso!' });
    } catch (error: any) {
      res.status(400).json({ erro: 'Falha ao adicionar disciplina.', detalhe: error.message });
    }
  }

  // DQL: Buscar disciplinas de um professor e usar função de agregação (SUM) via Javascript/Redução ou direto no banco
  static async listarDisciplinas(req: Request, res: Response): Promise<void> {
    const { professor_id } = req.params;
    
    try {
      const query = `SELECT id, nome, carga_horaria FROM disciplinas WHERE professor_id = ? ORDER BY nome ASC`;
      const disciplinas = await dbAll(query, [professor_id]);
      
      // Coleções: Iterando com reduce (Manipulação de Dados)
      const total_ch = disciplinas.reduce((acc: number, curr: any) => acc + curr.carga_horaria, 0);

      res.json({ disciplinas, total_ch });
    } catch (error: any) {
      console.error('Erro ao listar disciplinas:', error);
      res.status(500).json({ erro: 'Falha ao buscar as disciplinas.', detalhe: error.message });
    }
  }
}
