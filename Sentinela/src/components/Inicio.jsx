import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Circle, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./Inicio.css";

const NIVEIS = {
  baixo: { nome: "Risco baixo", cor: "#16a34a" },
  medio: { nome: "Risco médio", cor: "#f59e0b" },
  alto: { nome: "Risco alto", cor: "#dc2626" },
};

// DADOS DE EXEMPLO — depois podem vir do banco (alertas.php)
const ZONAS = [
  { id: 1, nome: "Várzea", lat: -8.0465, lng: -34.9505, raio: 1400, nivel: "alto", incidentes: 14 },
  { id: 2, nome: "Casa Amarela", lat: -8.0275, lng: -34.9185, raio: 1200, nivel: "alto", incidentes: 11 },
  { id: 3, nome: "Alto da Sé (Olinda)", lat: -8.0143, lng: -34.8555, raio: 1000, nivel: "medio", incidentes: 7 },
  { id: 4, nome: "Ibura", lat: -8.1105, lng: -34.9405, raio: 1500, nivel: "medio", incidentes: 6 },
  { id: 5, nome: "Boa Viagem", lat: -8.1275, lng: -34.9005, raio: 1300, nivel: "baixo", incidentes: 2 },
  { id: 6, nome: "Jaboatão - Piedade", lat: -8.1685, lng: -34.9190, raio: 1100, nivel: "baixo", incidentes: 3 },
];

// NOTÍCIAS DE EXEMPLO — troque pelos textos reais do projeto
const NOTICIAS = [
  {
    id: 1,
    zona: 1,
    titulo: "Chuva forte aumenta risco de alagamento na Zona Oeste",
    resumo: "Moradores relatam pontos de alagamento em vias principais. Evite passar por áreas baixas.",
    data: "27/11/2026",
  },
  {
    id: 2,
    zona: 2,
    titulo: "Encostas em alerta após dias de chuva contínua",
    resumo: "Defesa Civil recomenda atenção a rachaduras e barreiras instáveis.",
    data: "26/11/2026",
  },
  {
    id: 3,
    zona: 3,
    titulo: "Ladeiras de Olinda exigem cuidado redobrado",
    resumo: "Trechos com pista danificada foram sinalizados por moradores.",
    data: "25/11/2026",
  },
  {
    id: 4,
    zona: 5,
    titulo: "Orla com situação estável nesta semana",
    resumo: "Poucos registros de incidentes na região. Continue acompanhando os alertas.",
    data: "24/11/2026",
  },
];

// Faz o mapa "voar" até a região escolhida
function VoarPara({ alvo }) {
  const map = useMap();
  useEffect(() => {
    if (alvo) map.flyTo([alvo.lat, alvo.lng], 14, { duration: 1 });
  }, [alvo, map]);
  return null;
}

export default function Inicio({ irPara }) {
  const [selecionada, setSelecionada] = useState(null);

  const total = (nivel) =>
    ZONAS.filter((z) => z.nivel === nivel).reduce((soma, z) => soma + z.incidentes, 0);

  return (
    <div className="ini-pagina">
      <header className="ini-navbar">
        <div className="ini-logo">Sentinela</div>

        <nav className="ini-acoes">
          <button className="ini-btn ini-btn-claro" onClick={() => irPara("login")}>
            Entrar
          </button>
          <button className="ini-btn ini-btn-verde" onClick={() => irPara("cadastro")}>
            Cadastrar
          </button>
        </nav>
      </header>

      <section className="ini-hero">
        <h1>Saiba onde há risco antes de sair de casa</h1>
        <p>
          Acompanhe em tempo real as áreas com mais incidentes na sua cidade
          e ajude a comunidade registrando pontos de risco.
        </p>
        <button className="ini-btn ini-btn-verde ini-btn-grande" onClick={() => irPara("cadastro")}>
          Criar minha conta
        </button>
      </section>

      <main className="ini-grade">
        <section className="ini-card ini-mapa-card">
          <div className="ini-card-topo">
            <h2>Mapa de risco da cidade</h2>
            <div className="ini-legenda">
              {Object.values(NIVEIS).map((n) => (
                <span key={n.nome}>
                  <i style={{ background: n.cor }}></i>
                  {n.nome}
                </span>
              ))}
            </div>
          </div>

          <div className="ini-mapa">
            <MapContainer
              center={[-8.07, -34.92]}
              zoom={11}
              scrollWheelZoom={false}
              className="ini-mapa-leaflet"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <VoarPara alvo={selecionada} />

              {ZONAS.map((zona) => (
                <Circle
                  key={zona.id}
                  center={[zona.lat, zona.lng]}
                  radius={zona.raio}
                  pathOptions={{
                    color: NIVEIS[zona.nivel].cor,
                    fillColor: NIVEIS[zona.nivel].cor,
                    fillOpacity: selecionada?.id === zona.id ? 0.55 : 0.35,
                    weight: selecionada?.id === zona.id ? 4 : 2,
                  }}
                  eventHandlers={{ click: () => setSelecionada(zona) }}
                >
                  <Popup>
                    <strong>{zona.nome}</strong>
                    <br />
                    {NIVEIS[zona.nivel].nome} · {zona.incidentes} incidentes
                  </Popup>
                </Circle>
              ))}
            </MapContainer>
          </div>
        </section>

        <aside className="ini-card ini-noticias">
          <h2>Últimas notícias</h2>

          {NOTICIAS.map((noticia) => {
            const zona = ZONAS.find((z) => z.id === noticia.zona);
            const nivel = NIVEIS[zona.nivel];
            return (
              <article
                key={noticia.id}
                className={`ini-noticia ${selecionada?.id === zona.id ? "ativa" : ""}`}
                style={{ borderLeftColor: nivel.cor }}
                onClick={() => setSelecionada(zona)}
              >
                <span className="ini-selo" style={{ background: nivel.cor }}>
                  {nivel.nome}
                </span>
                <h3>{noticia.titulo}</h3>
                <p>{noticia.resumo}</p>
                <small>
                  {zona.nome} · {noticia.data}
                </small>
              </article>
            );
          })}
        </aside>
      </main>

      <section className="ini-resumo">
        <div className="ini-stat" style={{ borderTopColor: NIVEIS.alto.cor }}>
          <strong>{total("alto")}</strong>
          <span>incidentes em áreas de risco alto</span>
        </div>
        <div className="ini-stat" style={{ borderTopColor: NIVEIS.medio.cor }}>
          <strong>{total("medio")}</strong>
          <span>incidentes em áreas de risco médio</span>
        </div>
        <div className="ini-stat" style={{ borderTopColor: NIVEIS.baixo.cor }}>
          <strong>{total("baixo")}</strong>
          <span>incidentes em áreas de risco baixo</span>
        </div>
      </section>

      <footer className="ini-rodape">
        Sentinela · Em caso de emergência, ligue para a Defesa Civil: <b>199</b>
      </footer>
    </div>
  );
}