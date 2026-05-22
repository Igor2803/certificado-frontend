import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  Tooltip, CartesianGrid, Cell
} from "recharts";

interface ChartBoxProps {
  type: "Emitidos" | "Recebidos";
  pedidos: number;
  volumes: number;
  data: any[];
}

const THEME = {
  Emitidos: {
    bar1: "#6366f1",
    bar2: "#a5b4fc",
    badge: "bg-indigo-50 text-indigo-600",
    accent: "text-indigo-600",
    dot: "bg-indigo-500",
    dotLight: "bg-indigo-200",
    label: "Pedidos Emitidos",
  },
  Recebidos: {
    bar1: "#8b5cf6",
    bar2: "#c4b5fd",
    badge: "bg-violet-50 text-violet-600",
    accent: "text-violet-600",
    dot: "bg-violet-500",
    dotLight: "bg-violet-200",
    label: "Pedidos Recebidos",
  },
};

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 shadow-2xl rounded-xl px-4 py-3 text-sm min-w-36">
      <p className="text-gray-400 font-bold text-xs uppercase tracking-wider mb-2">{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full shrink-0" style={{ background: p.fill }} />
            <span className="text-gray-500 text-xs">{p.name}</span>
          </div>
          <span className="font-black text-gray-800">{p.value.toLocaleString("pt-BR")}</span>
        </div>
      ))}
    </div>
  );
}

export function ChartBox({ type, pedidos, volumes, data }: ChartBoxProps) {
  const theme = THEME[type] ?? THEME.Emitidos;

  return (
    <div className="flex flex-col rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-md transition-all h-112.5 min-w-75 overflow-hidden">

      {/* Header */}
      <div className="flex items-start justify-between px-7 pt-6 pb-4 border-b border-gray-50">
        <div>
          <span className={`inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] px-2.5 py-1 rounded-full ${theme.badge}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${theme.dot}`} />
            {theme.label}
          </span>
          <div className="flex items-end gap-6 mt-3">
            <div>
              <p className="text-xs text-gray-400 font-medium mb-0.5">Pedidos</p>
              <p className={`text-3xl font-black ${theme.accent}`}>
                {pedidos.toLocaleString("pt-BR")}
              </p>
            </div>
            <div className="pb-0.5">
              <p className="text-xs text-gray-400 font-medium mb-0.5">Volumes</p>
              <p className="text-xl font-bold text-gray-500">
                {volumes.toLocaleString("pt-BR")}
              </p>
            </div>
          </div>
        </div>

        {/* Legenda */}
        <div className="flex flex-col gap-2 pt-1">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-sm ${theme.dot}`} />
            <span className="text-xs text-gray-500 font-medium">Pedidos</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-sm ${theme.dotLight}`} />
            <span className="text-xs text-gray-500 font-medium">Volumes</span>
          </div>
        </div>
      </div>

      {/* Gráfico */}
      <div className="flex-1 px-4 py-4 min-h-0">
        {data.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${theme.badge}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 3v18h18" /><path d="M7 12l4-4 4 4 4-4" />
              </svg>
            </div>
            <p className="text-sm text-gray-400 font-medium">Sem dados para o período</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 4, right: 8, left: -28, bottom: 0 }}
              barGap={3}
              barCategoryGap="35%"
            >
              <CartesianGrid
                strokeDasharray="0"
                horizontal
                vertical={false}
                stroke="#f1f5f9"
                strokeWidth={1}
              />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 11, fontWeight: 600 }}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                allowDecimals={false}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "#f8fafc", rx: 6 }}
              />
              <Bar
                name="Pedidos"
                dataKey="qtd"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              >
                {data.map((_, i) => (
                  <Cell key={i} fill={theme.bar1} />
                ))}
              </Bar>
              <Bar
                name="Volumes"
                dataKey="vol"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              >
                {data.map((_, i) => (
                  <Cell key={i} fill={theme.bar2} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
