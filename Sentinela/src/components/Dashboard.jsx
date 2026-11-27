import React, { useState, useEffect } from "react";
import "./Dashboard.css";

function Dashboard() {
  const [paginaAtiva, setPaginaAtiva] = useState("Painel principal");

  
  const [modalAberto, setModalAberto] = useState(false);

  
  const [pontos, setPontos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("pontosRisco")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("pontosRisco", JSON.stringify(pontos));
    } catch {
      
    }
  }, [pontos]);

  const formInicial = {
    titulo: "",
    tipo: "Alagamento",
    gravidade: "baixo",
    descricao: "",
    x: null,
    y: null,
  };
  const [form, setForm] = useState(formInicial);
  const [editandoId, setEditandoId] = useState(null); // null = novo ponto
  const [erro, setErro] = useState("");

  const nomeGravidade = { baixo: "Baixa", medio: "Média", alto: "Alta" };

 
  const defesaCivil = { nome: "Defesa Civil", numero: "199" };
  const outrasEmergencias = [
    { nome: "Bombeiros", numero: "193" },
    { nome: "SAMU", numero: "192" },
    { nome: "Polícia", numero: "190" },
  ];

  function abrirModal() {
    setForm(formInicial);
    setEditandoId(null);
    setErro("");
    setModalAberto(true);
  }

  function abrirEdicao(ponto) {
    setForm(ponto);
    setEditandoId(ponto.id);
    setErro("");
    setModalAberto(true);
  }

  function fecharModal() {
    setModalAberto(false);
  }

  function alterarCampo(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  
  function escolherLocal(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setForm({ ...form, x, y });
  }

  function salvarPonto(e) {
    e.preventDefault();

    if (!form.titulo.trim()) {
      setErro("Informe um título para o ponto de risco.");
      return;
    }
    if (form.x === null) {
      setErro("Clique no mini mapa para marcar a localização.");
      return;
    }

    if (editandoId !== null) {
      
      setPontos(
        pontos.map((p) =>
          p.id === editandoId ? { ...form, id: editandoId } : p
        )
      );
    } else {
     
      setPontos([...pontos, { ...form, id: Date.now() }]);
    }

    setModalAberto(false);
  }
 

  const opcoes = [
    { nome: "Cadastrar ponto de risco" },
    { nome: "Denunciar" },
    { nome: "Mapa de riscos" },
    { nome: "Minhas denúncias" },
    { nome: "Notificações" },
    { nome: "Perfil",  },
  ];

  function selecionarPagina(nome) {
    setPaginaAtiva(nome);
  }

  return (
    <div className="dashboard">

      
      <header className="header">
        <div className="logo">
          <h2>Sentinela</h2>

        </div>

        <div className="usuario">
          <span className="usuario-icone">👤</span>
          <span>Usuário</span>
        </div>
      </header>

      
      <aside className="sidebar">

        <nav className="menu">
          {opcoes.map((opcao) => (
            <button
              key={opcao.nome}
              className={`menu-item ${
                paginaAtiva === opcao.nome ? "ativo" : ""
              }`}
              onClick={() => selecionarPagina(opcao.nome)}
            >
              <span>{opcao.icone}</span>
              {opcao.nome}
            </button>
          ))}
        </nav>

        <button
          className="menu-item sair"
          onClick={() => window.location.href = "/"}
        >
          
          Sair
        </button>

      </aside>

      <main className="conteudo">

        <div className="conteudo-header">
          <h1>{paginaAtiva}</h1>

          
          <button className="botao-novo-ponto" onClick={abrirModal}>
            + Cadastrar ponto de risco
          </button>

          <div className="status">
            <span className="status-bola"></span>
            Sistema seguro e ativo
          </div>
        </div>

        {paginaAtiva === "Painel principal" ||
        paginaAtiva === "Mapa de riscos" ? (
          <section className="mapa">

            <div className="mapa-placeholder">
              <h2>Mapa de riscos</h2>
              <p>
                Visualize os pontos de risco cadastrados na cidade.
              </p>
            </div>

         
            {pontos.map((ponto) => (
              <div
                key={ponto.id}
                className={`ponto-risco ${ponto.gravidade}`}
                style={{ left: `${ponto.x}%`, top: `${ponto.y}%` }}
              >
                <span className="ponto-pin"></span>
                <div className="ponto-tooltip">
                  <strong>{ponto.titulo}</strong>
                  <small>
                    {ponto.tipo} · risco {ponto.gravidade}
                  </small>
                  {ponto.descricao && <p>{ponto.descricao}</p>}
                </div>
              </div>
            ))}

            <div className="legenda">
              <span></span>
              Ponto de risco
            </div>

          </section>
        ) : paginaAtiva === "Cadastrar ponto de risco" ? (
         
          <section className="pagina-conteudo">
            <h2>Meus pontos cadastrados</h2>

            {pontos.length === 0 ? (
              <p className="lista-vazia">
                Você ainda não cadastrou nenhum ponto de risco. Clique em
                "+ Cadastrar ponto de risco" para começar.
              </p>
            ) : (
              <div className="lista-pontos">
                {pontos.map((ponto) => (
                  <article key={ponto.id} className="cartao-ponto">
                    <div className="cartao-topo">
                      <h3>{ponto.titulo}</h3>
                      <span className={`selo-gravidade ${ponto.gravidade}`}>
                        {nomeGravidade[ponto.gravidade]}
                      </span>
                    </div>

                    <small>{ponto.tipo}</small>

                    {ponto.descricao && <p>{ponto.descricao}</p>}

                    <button
                      className="btn-editar"
                      onClick={() => abrirEdicao(ponto)}
                    >
                       Editar
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : paginaAtiva === "Denunciar" ? (
          
          <section className="pagina-conteudo">
            <h2>{paginaAtiva}</h2>

            <div className="emergencia">
              <div className="emergencia-texto">
                <h3>🚨 Situação de emergência?</h3>
                <p>
                  Em caso de risco iminente (desabamento, alagamento,
                  deslizamento, fios caídos), ligue agora para a{" "}
                  {defesaCivil.nome}.
                </p>
              </div>

              <a
                className="btn-ligar"
                href={`tel:${defesaCivil.numero}`}
              >
                 Ligar {defesaCivil.numero}
              </a>
            </div>

            <div className="outras-emergencias">
              <span>Outros números de emergência:</span>
              {outrasEmergencias.map((contato) => (
                <a key={contato.numero} href={`tel:${contato.numero}`}>
                  {contato.nome} {contato.numero}
                </a>
              ))}
            </div>

           
          </section>
        ) : (
          <section className="pagina-conteudo">
            <h2>{paginaAtiva}</h2>
            <p>
              Aqui serão exibidas as informações de{" "}
              {paginaAtiva.toLowerCase()}.
            </p>
          </section>
        )}

      </main>

      
      {modalAberto && (
        <div className="modal-fundo" onClick={fecharModal}>
          <form
            className="modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={salvarPonto}
          >
            <div className="modal-topo">
              <h2>
                {editandoId !== null
                  ? "Editar ponto de risco"
                  : "Cadastrar ponto de risco"}
              </h2>
              <button type="button" className="modal-fechar" onClick={fecharModal}>
                ✕
              </button>
            </div>

            <label>
              Título
              <input
                type="text"
                name="titulo"
                value={form.titulo}
                onChange={alterarCampo}
                placeholder="Ex.: Poste caído na calçada"
              />
            </label>

            <div className="modal-linha">
              <label>
                Tipo de risco
                <select name="tipo" value={form.tipo} onChange={alterarCampo}>
                  <option>Alagamento</option>
                  <option>Deslizamento</option>
                  <option>Via danificada</option>
                  <option>Iluminação precária</option>
                  <option>Fios expostos</option>
                  <option>Outro</option>
                </select>
              </label>

              <label>
                Gravidade
                <select
                  name="gravidade"
                  value={form.gravidade}
                  onChange={alterarCampo}
                >
                  <option value="baixo">Baixa</option>
                  <option value="medio">Média</option>
                  <option value="alto">Alta</option>
                </select>
              </label>
            </div>

            <label>
              Descrição
              <textarea
                name="descricao"
                rows="3"
                value={form.descricao}
                onChange={alterarCampo}
                placeholder="Descreva o problema (opcional)"
              />
            </label>

            <label>
              Localização (clique no mapa)
              <div className="modal-mapa" onClick={escolherLocal}>
                {form.x !== null && (
                  <span
                    className={`ponto-pin ${form.gravidade}`}
                    style={{ left: `${form.x}%`, top: `${form.y}%` }}
                  ></span>
                )}
              </div>
            </label>

            {erro && <p className="modal-erro">{erro}</p>}

            <div className="modal-acoes">
              <button type="button" className="btn-cancelar" onClick={fecharModal}>
                Cancelar
              </button>
              <button type="submit" className="btn-salvar">
                {editandoId !== null ? "Salvar alterações" : "Salvar ponto"}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}

export default Dashboard;
