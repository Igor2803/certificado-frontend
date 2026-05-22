import { useState, useEffect } from "react";
import Header from "../components/Header";
import { HomeCards } from "../components/HomeCards";
import { ChartBox } from "../components/ChartBox";
import { Filters } from "../components/Filters";

const API_BASE = import.meta.env.VITE_API_URL || "http://192.168.15.22:8080";

function getPeriodRange(period: string) {
  const days = period === "7d" ? 7 : period === "15d" ? 15 : period === "31d" ? 31 : 1;
  const fim = new Date();
  const inicio = new Date();
  inicio.setDate(fim.getDate() - (days - 1));
  const fmt = (d: Date) => d.toISOString().split("T")[0];
  return { dataInicio: fmt(inicio), dataFim: fmt(fim) };
}

function fmtDate(iso: string) {
  const parts = iso.substring(0, 10).split("-");
  return `${parts[2]}/${parts[1]}`;
}

function aggregate(list: any[]) {
  const map: Record<string, { qtd: number; vol: number }> = {};
  for (const p of list) {
    const raw: string = p.dataCriacao || p.data || "";
    if (!raw) continue;
    const label = fmtDate(raw.substring(0, 10));
    if (!map[label]) map[label] = { qtd: 0, vol: 0 };
    map[label].qtd += 1;
    map[label].vol += Number(p.quantidade ?? 1);
  }
  return Object.entries(map)
    .sort(([a], [b]) => {
      const [da, ma] = a.split("/").map(Number);
      const [db, mb] = b.split("/").map(Number);
      return ma !== mb ? ma - mb : da - db;
    })
    .map(([date, vals]) => ({ date, ...vals }));
}

// "Emitidos" = status != PENDENTE  |  "Recebidos" = status == PENDENTE
function filterByType(list: any[], type: string) {
  if (type === "Recebidos") return list.filter((p) => p.status === "PENDENTE");
  return list.filter((p) => p.status !== "PENDENTE");
}

export default function Dashboard() {
  const [period, setPeriod] = useState("7d");
  const [type, setType]     = useState<"Emitidos" | "Recebidos">("Recebidos");

  const [rawList, setRawList]         = useState<any[]>([]);
  const [chartData, setChartData]     = useState<any[]>([]);
  const [totalPedidos, setTotalPedidos] = useState(0);
  const [totalVolumes, setTotalVolumes] = useState(0);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState<string | null>(null);

  const empresaId = localStorage.getItem("empresaId");
  const token     = localStorage.getItem("token");
  const perfil    = (localStorage.getItem("perfil") || "").toUpperCase().trim();

  // Busca quando period muda
  useEffect(() => {
    const { dataInicio, dataFim } = getPeriodRange(period);
    setLoading(true);
    setError(null);

    fetch(`${API_BASE}/api/pedidos?dataInicio=${dataInicio}&dataFim=${dataFim}`, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "X-Empresa-Id": empresaId || "",
        "X-Perfil-Usuario": perfil,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Erro ${res.status}`);
        return res.json();
      })
      .then((data) => {
        const list: any[] = Array.isArray(data)
          ? data
          : (data.content ?? data.data ?? data.pedidos ?? []);
        setRawList(list);
      })
      .catch(() => {
        setError("Não foi possível carregar os dados.");
        setRawList([]);
      })
      .finally(() => setLoading(false));
  }, [period, empresaId, token, perfil]);

  // Filtra e agrega sempre que rawList ou type muda
  useEffect(() => {
    const filtered = filterByType(rawList, type);
    setChartData(aggregate(filtered));
    setTotalPedidos(filtered.length);
    setTotalVolumes(filtered.reduce((acc, p) => acc + Number(p.quantidade ?? 1), 0));
  }, [rawList, type]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      <div style={{ marginTop: 84 }} className="flex flex-row gap-8 p-8 max-w-435 mx-auto w-full items-start">
        <div className="w-110 shrink-0 sticky top-24">
          <HomeCards />
        </div>

        <div className="flex flex-col flex-1 gap-6 min-w-0">
          <div className="w-full">
            {loading ? (
              <div className="flex flex-col flex-1 rounded-2xl border border-gray-100 bg-white shadow-sm h-112.5 min-w-75 items-center justify-center gap-3">
                <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-gray-400">Carregando dados...</p>
              </div>
            ) : error ? (
              <div className="flex flex-col flex-1 rounded-2xl border border-red-100 bg-white shadow-sm h-112.5 min-w-75 items-center justify-center gap-3">
                <p className="text-sm text-red-400 font-medium">{error}</p>
                <button
                  onClick={() => setPeriod((p) => p)}
                  className="text-xs text-indigo-500 underline"
                >
                  Tentar novamente
                </button>
              </div>
            ) : (
              <ChartBox
                type={type}
                pedidos={totalPedidos}
                volumes={totalVolumes}
                data={chartData}
              />
            )}
          </div>

          <div className="w-full">
            <Filters
              period={period}
              setPeriod={setPeriod}
              setType={(t) => setType(t as "Emitidos" | "Recebidos")}
              setIntervalo={() => {}}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
