import { Truck, BarChart2, Wallet, Wrench, Link2, Settings } from "lucide-react";

export function HomeCards() {
  const cards = [
    { icon: Truck, label: "Operações" },
    { icon: BarChart2, label: "Gestão" },
    { icon: Wallet, label: "Financeiro" },
    { icon: Wrench, label: "Ferramentas" },
    { icon: Link2, label: "Integrações" },
    { icon: Settings, label: "Configurações" },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 w-105">
      {cards.map((c, i) => (
        <div
          key={i}
          className="flex flex-col items-center gap-3 p-6 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md cursor-pointer transition-all hover:-translate-y-1"
        >
          <c.icon className="w-9 h-9 stroke-[1.5]" />
          <span className="text-lg font-medium text-gray-800">{c.label}</span>
        </div>
      ))}
    </div>
  );
}
