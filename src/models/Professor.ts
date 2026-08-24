import { Pessoa } from "./Pessoa";

// Interface para definir contrato (POO)
interface IDocente {
  lecionar(): string;
  adicionarDisciplina(nome: string): void;
}

// Princípios de POO: Herança e Implementação de Interface
export class Professor extends Pessoa implements IDocente {
  private _especialidade: string;
  private _professorId?: number; // ID específico da tabela professores
  private _disciplinas: string[]; // Uso de coleções (lista/array)

  // Uso de construtores com chamada super()
  constructor(nome: string, email: string, especialidade: string, pessoaId?: number, professorId?: number) {
    super(nome, email, pessoaId);
    this._especialidade = especialidade;
    this._professorId = professorId;
    this._disciplinas = [];
  }

  get especialidade(): string {
    return this._especialidade;
  }

  set especialidade(novaEspecialidade: string) {
    this._especialidade = novaEspecialidade;
  }

  get professorId(): number | undefined {
    return this._professorId;
  }

  get disciplinas(): string[] {
    return this._disciplinas;
  }

  // Sobrescrita de métodos (Polimorfismo e Overriding)
  public apresentar(): string {
    return `Olá, meu nome é ${this.nome} e sou especialista em ${this.especialidade}.`;
  }

  // Implementação dos métodos do contrato IDocente
  public lecionar(): string {
    return `Estou lecionando a especialidade de ${this.especialidade}.`;
  }

  public adicionarDisciplina(nomeDisciplina: string): void {
    if (this._disciplinas.includes(nomeDisciplina)) {
        throw new Error("Disciplina já cadastrada para este professor.");
    }
    this._disciplinas.push(nomeDisciplina); // Manipulação de coleção
  }
}
