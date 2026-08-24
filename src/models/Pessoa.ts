// Princípios de POO: Classe Base (Superclasse)

export class Pessoa {
    // Encapsulamento usando propriedades protegidas (protected) e privadas
    protected _id?: number;
    protected _nome: string;
    protected _email: string;
  
    // Uso correto de construtores
    constructor(nome: string, email: string, id?: number) {
      this._nome = nome;
      this._email = email;
      this._id = id;
    }
  
    // Métodos Getters e Setters (Encapsulamento)
    get id(): number | undefined {
      return this._id;
    }
  
    get nome(): string {
      return this._nome;
    }
  
    set nome(novoNome: string) {
      if (novoNome.length < 3) throw new Error("O nome deve ter no mínimo 3 caracteres.");
      this._nome = novoNome;
    }
  
    get email(): string {
      return this._email;
    }
  
    set email(novoEmail: string) {
      if (!novoEmail.includes("@")) throw new Error("Email inválido.");
      this._email = novoEmail;
    }
  
    // Método que poderá ser sobrescrito (Polimorfismo)
    public apresentar(): string {
      return `Olá, meu nome é ${this._nome}.`;
    }
  }
  
