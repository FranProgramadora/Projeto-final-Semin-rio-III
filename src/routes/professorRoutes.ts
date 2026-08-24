import { Router } from 'express';
import { ProfessorController } from '../controllers/ProfessorController';

const router = Router();

// Rotas e APIs: Mapeamento de endpoints para o Controller (Padrão MVC)
router.get('/', ProfessorController.listarTodos);
router.post('/', ProfessorController.criar);
router.delete('/:id', ProfessorController.deletar);
router.post('/:professor_id/disciplinas', ProfessorController.adicionarDisciplina);
router.get('/:professor_id/disciplinas', ProfessorController.listarDisciplinas);

export default router;
