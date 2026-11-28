import { useState } from "react";
import "./App.css";

import Inicio from "./components/Inicio";
import Sinalizacoes from "./components/Sinalizacoes";
import Cadastro from "./components/Cadastro";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";

function App() {
  const [tela, setTela] = useState("inicio");
  const [usuario, setUsuario] = useState(null);

  function aoEntrar(dadosUsuario) {
    setUsuario(dadosUsuario);
    setTela("dashboard");
  }

  function sair() {
    setUsuario(null);
    setTela("inicio");
  }

  if (tela === "inicio") {
    return <Inicio irPara={setTela} />;
  }

  if (tela === "login") {
    return <Login irPara={setTela} aoEntrar={aoEntrar} />;
  }

  if (tela === "cadastro") {
    return <Cadastro irPara={setTela} />;
  }

  if (tela === "dashboard") {
    return (
      <Dashboard
        usuario={usuario}
        sair={sair}
        irPara={setTela}
      />
    );
  }

  return <Sinalizacoes irPara={setTela} />;
}

export default App;