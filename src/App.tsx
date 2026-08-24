/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { Users, BookOpen, Trash2, PlusCircle, GraduationCap, X, Check, Building2, AlertCircle, Eye } from 'lucide-react';

// Tipagem para os dados recebidos da API
interface Professor {
  pessoa_id: number;
  professor_id: number;
  nome: string;
  email: string;
  especialidade: string;
  apresentacao: string;
  total_disciplinas: number;
}

interface Disciplina {
  id: number;
  nome: string;
  carga_horaria: number;
}

export default function App() {
  const [professores, setProfessores] = useState<Professor[]>([]);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [especialidade, setEspecialidade] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Estados para inserção inline de disciplinas (sem usar window.prompt)
  const [disciplinaAtivaId, setDisciplinaAtivaId] = useState<number | null>(null);
  const [novaDiscNome, setNovaDiscNome] = useState('');
  const [novaDiscCarga, setNovaDiscCarga] = useState('');

  // Estados para visualização das disciplinas (Modal/Aba de detalhes)
  const [profDetalhe, setProfDetalhe] = useState<Professor | null>(null);
  const [disciplinasDetalhe, setDisciplinasDetalhe] = useState<Disciplina[]>([]);
  const [totalCH, setTotalCH] = useState(0);

  const fetchProfessores = async () => {
    try {
      const response = await fetch('/api/professores');
      const data = await response.json();
      if (response.ok) {
        setProfessores(data);
      } else {
        mostrarErro(data.erro || 'Erro ao carregar dados.');
      }
    } catch (err) {
      mostrarErro('Falha na comunicação com o servidor.');
    }
  };

  useEffect(() => {
    fetchProfessores();
  }, []);

  const mostrarErro = (msg: string) => {
    setErro(msg);
    setSucesso(null);
    setTimeout(() => setErro(null), 5000);
  };

  const mostrarSucesso = (msg: string) => {
    setSucesso(msg);
    setErro(null);
    setTimeout(() => setSucesso(null), 4000);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Integração Cliente-Servidor via API REST (POST)
      const response = await fetch('/api/professores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, email, especialidade })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setNome('');
        setEmail('');
        setEspecialidade('');
        mostrarSucesso('Professor cadastrado com sucesso!');
        fetchProfessores(); // Atualiza a lista após inserir
      } else {
        mostrarErro(data.detalhe || data.erro || 'Erro ao salvar.');
      }
    } catch (err) {
      mostrarErro('Falha ao conectar com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleExcluir = async (id: number) => {
    // Substituindo o confirm nativo por uma UX mais simples (idealmente seria um modal, mas mantemos focado para o escopo)
    if (!window.confirm('Atenção: Deseja realmente excluir este professor e todas as suas disciplinas?')) return;
    
    try {
      const response = await fetch(`/api/professores/${id}`, { method: 'DELETE' });
      if (response.ok) {
        mostrarSucesso('Professor removido com sucesso.');
        fetchProfessores();
      } else {
        mostrarErro('Erro ao excluir registro.');
      }
    } catch (err) {
      mostrarErro('Erro de comunicação.');
    }
  };

  const salvarNovaDisciplina = async (profId: number) => {
    if (!novaDiscNome.trim() || !novaDiscCarga) {
      mostrarErro('Preencha o nome e a carga horária da disciplina.');
      return;
    }

    try {
      const response = await fetch(`/api/professores/${profId}/disciplinas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: novaDiscNome, carga_horaria: Number(novaDiscCarga) })
      });
      
      if (response.ok) {
        setDisciplinaAtivaId(null);
        setNovaDiscNome('');
        setNovaDiscCarga('');
        mostrarSucesso('Disciplina adicionada com sucesso!');
        fetchProfessores(); // Recarrega para atualizar a agregação (COUNT)
      } else {
        const data = await response.json();
        mostrarErro(data.detalhe || 'Erro ao adicionar disciplina.');
      }
    } catch (error) {
      mostrarErro('Erro de rede.');
    }
  };

  const abrirModalDetalhes = async (prof: Professor) => {
    try {
      const response = await fetch(`/api/professores/${prof.professor_id}/disciplinas`);
      const data = await response.json();
      if (response.ok) {
        setProfDetalhe(prof);
        setDisciplinasDetalhe(data.disciplinas || []);
        setTotalCH(data.total_ch || 0);
      } else {
        mostrarErro('Erro ao carregar detalhes.');
      }
    } catch (error) {
      mostrarErro('Falha na comunicação.');
    }
  };

  const totalDisciplinasGlobal = professores.reduce((acc, curr) => acc + curr.total_disciplinas, 0);

  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      {/* Header Clean/Minimal (Shadcn style) */}
      <header className="bg-white border-bottom py-3 mb-5 sticky-top" role="banner">
        <div className="container d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <div className="bg-primary text-white p-1 rounded">
              <Building2 size={20} />
            </div>
            <h1 className="h6 mb-0 fw-bold tracking-tight">EduManage Pro</h1>
          </div>
          <div className="text-muted small">
            IFSul / Projeto Final
          </div>
        </div>
      </header>

      <main className="container flex-grow-1 pb-5" role="main">
        
        {/* Notificações (UX - Toast/Alert) */}
        {erro && (
          <div className="alert alert-danger d-flex align-items-center gap-2 shadow-sm border-0 mb-4 rounded-3" role="alert" aria-live="assertive">
            <AlertCircle size={18} /> <span className="small fw-medium">{erro}</span>
          </div>
        )}
        {sucesso && (
          <div className="alert alert-success d-flex align-items-center gap-2 shadow-sm border-0 mb-4 rounded-3" role="alert" aria-live="polite" style={{backgroundColor: '#ecfdf5', color: '#15803d'}}>
            <Check size={18} /> <span className="small fw-medium">{sucesso}</span>
          </div>
        )}

        {/* Dashboard Cards (Minimal metrics) */}
        <div className="row mb-5 g-4">
          <div className="col-md-6">
            <div className="card h-100 p-2">
              <div className="card-body d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 fw-medium small text-uppercase">Total de Docentes</h6>
                  <h3 className="mb-0 fw-bold text-dark">{professores.length}</h3>
                </div>
                <div className="text-muted opacity-50">
                  <Users size={20} />
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card h-100 p-2">
              <div className="card-body d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-muted mb-2 fw-medium small text-uppercase">Total de Disciplinas</h6>
                  <h3 className="mb-0 fw-bold text-dark">{totalDisciplinasGlobal}</h3>
                </div>
                <div className="text-muted opacity-50">
                  <BookOpen size={20} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4">
          {/* Formulário (Design clean, labels tradicionais) */}
          <section className="col-lg-4">
            <div className="card h-100">
              <div className="card-header bg-transparent border-0 pt-4 pb-0">
                <h2 className="h6 fw-bold mb-1">Adicionar Docente</h2>
                <p className="text-muted small mb-0">Cadastre um novo professor no sistema.</p>
              </div>
              <div className="card-body p-4">
                <form onSubmit={handleSubmit} aria-label="Formulário de cadastro">
                  
                  <div className="mb-3">
                    <label htmlFor="nome" className="form-label">Nome Completo</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      id="nome" 
                      placeholder="Ex: João da Silva"
                      value={nome} 
                      onChange={(e) => setNome(e.target.value)}
                      required 
                      aria-required="true"
                    />
                  </div>
                  
                  <div className="mb-3">
                    <label htmlFor="email" className="form-label">E-mail Institucional</label>
                    <input 
                      type="email" 
                      className="form-control" 
                      id="email" 
                      placeholder="joao@ifsul.edu.br"
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)}
                      required 
                      aria-required="true"
                    />
                  </div>
                  
                  <div className="mb-4">
                    <label htmlFor="especialidade" className="form-label">Área de Especialidade</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      id="especialidade" 
                      placeholder="Ex: Banco de Dados"
                      value={especialidade} 
                      onChange={(e) => setEspecialidade(e.target.value)}
                      required 
                      aria-required="true"
                    />
                  </div>
                  
                  <button 
                    type="submit" 
                    className="btn btn-primary w-100 py-2 d-flex justify-content-center align-items-center gap-2" 
                    disabled={loading}
                    aria-label="Salvar docente"
                  >
                    {loading ? (
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                    ) : (
                      <>Salvar Registro</>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </section>

          {/* Listagem de Professores */}
          <section className="col-lg-8">
            <div className="card h-100 overflow-hidden">
              <div className="card-header bg-transparent border-0 pt-4 pb-3">
                <h2 className="h6 fw-bold mb-1">Corpo Docente</h2>
                <p className="text-muted small mb-0">Gerencie professores e suas disciplinas.</p>
              </div>
              
              <div className="card-body p-0">
                {professores.length === 0 ? (
                  <div className="text-center py-5">
                    <div className="bg-light rounded-circle d-inline-flex p-3 mb-3">
                      <Users size={24} className="text-muted" />
                    </div>
                    <p className="text-dark fw-medium mb-1">Nenhum docente cadastrado</p>
                    <p className="text-muted small">Preencha o formulário ao lado para começar.</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="bg-light border-top border-bottom">
                        <tr>
                          <th className="ps-4 border-0">Professor</th>
                          <th className="border-0">Especialidade</th>
                          <th className="text-center border-0">Disciplinas</th>
                          <th className="text-end pe-4 border-0">Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {professores.map((prof) => (
                          <tr key={prof.pessoa_id}>
                            <td className="ps-4 py-3">
                              <div className="fw-medium text-dark">{prof.nome}</div>
                              <div className="text-muted" style={{fontSize: '0.8rem'}}>{prof.email}</div>
                            </td>
                            <td>
                              <span className="badge badge-outline">
                                {prof.especialidade}
                              </span>
                            </td>
                            <td className="text-center">
                              <span className="badge bg-light text-dark border px-2">
                                {prof.total_disciplinas}
                              </span>
                            </td>
                            <td className="text-end pe-4">
                              {/* Substituição do prompt() por formulário inline seguro e moderno */}
                              {disciplinaAtivaId === prof.professor_id ? (
                                <div className="d-flex flex-column gap-2 p-2 bg-light rounded align-items-end" style={{border: '1px solid #e6e0da', width: '250px', float: 'right'}}>
                                  <div className="d-flex gap-2 w-100">
                                    <input type="text" className="form-control" placeholder="Disciplina" value={novaDiscNome} onChange={e => setNovaDiscNome(e.target.value)} autoFocus/>
                                    <input type="number" className="form-control" placeholder="Carga" value={novaDiscCarga} onChange={e => setNovaDiscCarga(e.target.value)} style={{width: '70px'}}/>
                                  </div>
                                  <div className="d-flex gap-2">
                                    <button className="btn btn-outline-secondary py-1 px-2" style={{fontSize: '0.75rem'}} onClick={() => setDisciplinaAtivaId(null)}>
                                      Cancelar
                                    </button>
                                    <button className="btn btn-primary py-1 px-2" style={{fontSize: '0.75rem'}} onClick={() => salvarNovaDisciplina(prof.professor_id)}>
                                      Salvar
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="d-flex gap-2 justify-content-end">
                                  <button 
                                    className="btn btn-outline-secondary px-2"
                                    onClick={() => abrirModalDetalhes(prof)}
                                    title={`Ver detalhes de ${prof.nome}`}
                                  >
                                    <Eye size={16} />
                                  </button>
                                  <button 
                                    className="btn btn-outline-primary d-flex align-items-center gap-1"
                                    onClick={() => {
                                      setDisciplinaAtivaId(prof.professor_id);
                                      setNovaDiscNome('');
                                      setNovaDiscCarga('');
                                    }}
                                    title={`Adicionar disciplina para ${prof.nome}`}
                                  >
                                    <PlusCircle size={16} /> <span>Disciplina</span>
                                  </button>
                                  <button 
                                    className="btn btn-outline-danger px-2"
                                    onClick={() => handleExcluir(prof.pessoa_id)}
                                    title="Excluir docente"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer Minimalista e Clean */}
      <footer className="mt-auto py-4 bg-white border-top text-center text-muted small">
        <div className="container">
          Desenvolvido por <strong>Franciele Rosa dos Santos</strong> - IFSul - Polo Novo Hamburgo
        </div>
      </footer>

      {/* Modal de Detalhes (Disciplinas) */}
      {profDetalhe && (
        <>
          <div className="modal-backdrop fade show" style={{ backgroundColor: 'rgba(41,29,23,0.6)' }}></div>
          <div className="modal fade show d-block" tabIndex={-1} role="dialog" style={{ display: 'block' }}>
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '0.75rem' }}>
                <div className="modal-header border-bottom-0 pb-0 pt-4 px-4">
                  <div>
                    <h5 className="modal-title fw-bold text-dark mb-1">
                      {profDetalhe.nome}
                    </h5>
                    <p className="text-muted small mb-0 d-flex align-items-center gap-2">
                      <span className="badge bg-light text-dark border">{profDetalhe.especialidade}</span>
                      {profDetalhe.email}
                    </p>
                  </div>
                  <button type="button" className="btn-close" onClick={() => setProfDetalhe(null)} aria-label="Close"></button>
                </div>
                
                <div className="modal-body p-4">
                  <h6 className="fw-semibold text-uppercase small text-muted mb-3 d-flex align-items-center gap-2">
                    <BookOpen size={16} /> Disciplinas Vinculadas
                  </h6>
                  
                  {disciplinasDetalhe.length === 0 ? (
                    <div className="text-center py-4 bg-light rounded">
                      <p className="text-muted mb-0 small">Nenhuma disciplina vinculada a este docente.</p>
                    </div>
                  ) : (
                    <div className="table-responsive rounded border">
                      <table className="table table-hover mb-0 align-middle">
                        <thead className="bg-light">
                          <tr>
                            <th className="border-0 ps-3">Nome da Disciplina</th>
                            <th className="border-0 text-end pe-3">Carga Horária</th>
                          </tr>
                        </thead>
                        <tbody>
                          {disciplinasDetalhe.map(disc => (
                            <tr key={disc.id}>
                              <td className="ps-3 fw-medium text-dark py-3">{disc.nome}</td>
                              <td className="text-end pe-3 text-muted">{disc.carga_horaria}h</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-light border-top">
                          <tr>
                            <td className="ps-3 fw-bold text-dark py-3">Total (Carga Horária)</td>
                            <td className="text-end pe-3 fw-bold text-primary">{totalCH}h</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  )}
                </div>
                
                <div className="modal-footer border-top-0 pt-0 pb-4 px-4">
                  <button type="button" className="btn btn-outline-secondary w-100" onClick={() => setProfDetalhe(null)}>
                    Fechar Detalhes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
