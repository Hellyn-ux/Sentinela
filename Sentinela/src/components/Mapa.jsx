import { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  CircleMarker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./Mapa.css";

// Centro inicial do mapa (Recife). Troque pela sua cidade se quiser.
const CENTRO_PADRAO = [-8.0476, -34.877];

const CORES = { baixo: "#16a34a", medio: "#f59e0b", alto: "#dc2626" };

// Pino colorido pela gravidade (evita o problema dos ícones padrão do Leaflet no Vite)
function iconePonto(gravidade) {
  return L.divIcon({
    className: "pin-wrapper",
    html: `<span class="pin-mapa" style="background:${
      CORES[gravidade] || CORES.baixo
    }"></span>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -12],
  });
}

// Avisa quando o usuário clica no mapa (usado para escolher a localização)
function CliqueNoMapa({ aoClicar }) {
  useMapEvents({
    click(e) {
      if (aoClicar) aoClicar(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// Botão "minha localização", igual ao do Uber / Google Maps
function BotaoLocalizacao() {
  const map = useMap();
  const botaoRef = useRef(null);
  const [posicao, setPosicao] = useState(null);

  useEffect(() => {
    // impede que clicar no botão conte como clique no mapa
    if (botaoRef.current) L.DomEvent.disableClickPropagation(botaoRef.current);

    function encontrou(e) {
      setPosicao(e.latlng);
      map.flyTo(e.latlng, 16);
    }
    function erro() {
      alert("Não foi possível obter sua localização. Verifique a permissão do navegador.");
    }

    map.on("locationfound", encontrou);
    map.on("locationerror", erro);
    return () => {
      map.off("locationfound", encontrou);
      map.off("locationerror", erro);
    };
  }, [map]);

  return (
    <>
      {posicao && (
        <CircleMarker
          center={posicao}
          radius={9}
          pathOptions={{
            color: "#ffffff",
            weight: 3,
            fillColor: "#2563eb",
            fillOpacity: 1,
          }}
        />
      )}
      <button
        ref={botaoRef}
        type="button"
        className="btn-localizacao"
        title="Minha localização"
        onClick={() => map.locate()}
      >
        📍
      </button>
    </>
  );
}

/**
 * Props:
 *  - pontos: lista de pontos { id, titulo, tipo, gravidade, descricao, lat, lng }
 *  - selecionado: { lat, lng, gravidade } pino temporário (usado no cadastro)
 *  - aoClicar: função (lat, lng) chamada ao clicar no mapa
 */
export default function Mapa({ pontos = [], selecionado = null, aoClicar }) {
  return (
    <MapContainer
      center={CENTRO_PADRAO}
      zoom={13}
      scrollWheelZoom={true}
      className="mapa-leaflet"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {aoClicar && <CliqueNoMapa aoClicar={aoClicar} />}

      {pontos.map((ponto) => (
        <Marker
          key={ponto.id}
          position={[ponto.lat, ponto.lng]}
          icon={iconePonto(ponto.gravidade)}
        >
          <Popup>
            <strong>{ponto.titulo}</strong>
            <br />
            <small>
              {ponto.tipo} · risco {ponto.gravidade}
            </small>
            {ponto.descricao && <p style={{ margin: "6px 0 0" }}>{ponto.descricao}</p>}
          </Popup>
        </Marker>
      ))}

      {selecionado && (
        <Marker
          position={[selecionado.lat, selecionado.lng]}
          icon={iconePonto(selecionado.gravidade)}
        />
      )}

      <BotaoLocalizacao />
    </MapContainer>
  );
}