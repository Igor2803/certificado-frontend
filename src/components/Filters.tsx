// Filters.tsx
interface FiltersProps {
  period: string;
  setPeriod: (v: string) => void;
  setType: (v: string) => void;
  setIntervalo: (v: string) => void;
}

export function Filters({ period, setPeriod, setType, setIntervalo }: FiltersProps) {
  const periods = [{ value: "1d", label: "1 dia" }, { value: "7d", label: "7 dias" }, { value: "15d", label: "15 dias" }, { value: "31d", label: "31 dias" }];

  return (
    <div className="flex items-center gap-8 mt-4 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
      <div className="flex flex-col text-sm text-gray-700">
        <label className="mb-1 font-medium">Gráfico</label>
        <select 
          onChange={(e) => setType(e.target.value)}
          className="border rounded-lg p-2 bg-white text-sm outline-none hover:border-gray-400 transition"
        >
          <option value="Emitidos">Emitidos</option>
          <option value="Recebidos">Recebidos</option>
        </select>
      </div>

      <div className="flex flex-col text-sm text-gray-700">
        <label className="mb-1 font-medium">Intervalo</label>
        <select 
          onChange={(e) => setIntervalo(e.target.value)}
          className="border rounded-lg p-2 bg-white text-sm outline-none hover:border-gray-400 transition"
        >
          <option value="10s">10 segundos</option>
          <option value="30s">30 segundos</option>
          <option value="1m">1 min</option>
        </select>
      </div>

      <div className="flex flex-col text-sm text-gray-700">
        <label className="mb-1 font-medium">Período</label>
        <div className="flex gap-2">
          {periods.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`px-3 py-1.5 rounded-md border text-sm transition ${
                period === p.value ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}