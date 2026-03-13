import { useState, useMemo } from "react";
import Header from "../components/Header";
import { HomeCards } from "../components/HomeCards";
import { ChartBox } from "../components/ChartBox";
import { Filters } from "../components/Filters";

export default function Dashboard() {
  const [period, setPeriod] = useState("1d");
  const [type, setType] = useState("Emitidos");

  const stats = useMemo(() => {
    switch (period) {
      case "7d": return { pedidos: 15420, volumes: 16100 };
      case "15d": return { pedidos: 32100, volumes: 33500 };
      case "31d": return { pedidos: 64000, volumes: 67200 };
      default: return { pedidos: 4680, volumes: 4683 };
    }
  }, [period]);

  const chartData = useMemo(() => {
    return [
      { date: "03/03", qtd: 2100, vol: 2100, qtdR: 2100, volR: 2100 },
      { date: "04/03", qtd: 1200, vol: 1200, qtdR: 1200, volR: 1200 },
      { date: "05/03", qtd: 1100, vol: 1150, qtdR: 1120, volR: 1140 },
      { date: "06/03", qtd: 900, vol: 920, qtdR: 900, volR: 920 },
      { date: "09/03", qtd: 1600, vol: 1600, qtdR: 1600, volR: 1600 },
      { date: "10/03", qtd: 2100, vol: 2100, qtdR: 2100, volR: 2100 },
    ].map(item => ({
        ...item,
        qtd: item.qtd * (period === "1d" ? 1 : period === "7d" ? 2 : 3),
        vol: item.vol * (period === "1d" ? 1 : period === "7d" ? 2 : 3),
        qtdR: item.qtdR * (period === "1d" ? 1 : period === "7d" ? 2 : 3),
        volR: item.volR * (period === "1d" ? 1 : period === "7d" ? 2 : 3),
    }));
  }, [period]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      {/* max-w-full e px-8 para usar toda a largura da tela com margem lateral.
        flex-row para garantir que fiquem lado a lado.
      */}
      <div style={{ marginTop: 84 }} className="flex flex-row gap-8 p-8 max-w-435 mx-auto w-full items-start">
        
        {/* Lado Esquerdo: Reduzi para w-80 (320px) que é o padrão de dashboards.
           O overflow-visible garante que sombras não cortem.
        */}
        <div className="w-110 shrink-0 sticky top-24">
          <HomeCards />
        </div>

        {/* Lado Direito: flex-1 + min-w-0 é o segredo para o gráfico não empurrar os cards.
        */}
        <div className="flex flex-col flex-1 gap-6 min-w-0">
          <div className="w-full">
            <ChartBox 
              title={type} 
              pedidos={stats.pedidos} 
              volumes={stats.volumes} 
              data={chartData} 
            />
          </div>
          
          <div className="w-full">
            <Filters 
              period={period}
              setPeriod={setPeriod}
              setType={setType}
              setIntervalo={() => {}}
            />
          </div>
        </div>
      </div>
    </div>
  );
}