import { Building2, MapPinned, SearchX } from "lucide-react"; // Adicionei o SearchX para um ícone legal

interface MatrixData {
  pesos: string[];
  ufs: string[];
  valores: { [uf: string]: number[] };
}

interface TabelasPrecoProps {
  dadosCapital: MatrixData;
  dadosInterior: MatrixData;
}

const PESOS_PADRAO = [
  "0,300", "0,500", "1,000", "2,000", "3,000", "4,000", 
  "5,000", "6,000", "7,000", "8,000", "9,000", "10,000", 
  "Kg Adicional"
];

export function TabelasPreco({ dadosCapital, dadosInterior }: TabelasPrecoProps) {
  
  // Verifica se as duas listas de UFs estão vazias
  const semDados = dadosCapital.ufs.length === 0 && dadosInterior.ufs.length === 0;

  // Formata apenas o número, sem o R$
  const formatarValor = (valor: number | undefined) => {
    if (valor === undefined || valor === null) return "-";
    return valor.toLocaleString('pt-BR', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    });
  };

  // Se não tiver dados, exibe a mensagem centralizada
  if (semDados) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-6 text-gray-400 bg-[#fdfdfd]">
        <SearchX size={48} className="mb-4 opacity-20" />
        <p className="italic text-sm">Realize uma busca para visualizar as tabelas de preços.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col p-6 gap-6 bg-[#fdfdfd]">
      
      {/* TABELA CAPITAL */}
      {dadosCapital.ufs.length > 0 && (
        <div className="rounded-lg overflow-hidden border border-gray-300 shadow-sm">
          <div className="bg-[#5c4b8a] text-white p-3 font-bold flex items-center gap-2 text-sm uppercase tracking-wide">
            <Building2 size={18} /> Capital
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] text-center border-collapse">
              <thead className="bg-[#242949] text-white font-semibold uppercase">
                <tr>
                  <th className="border border-[#34385e] px-2 py-2.5 min-w-20">Peso (kg)</th>
                  {dadosCapital.ufs.map(uf => (
                    <th key={uf} className="border border-[#34385e] px-2 py-2.5">{uf}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white">
                {PESOS_PADRAO.map((peso, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors">
                    <td className="border border-gray-300 px-2 py-2 font-bold bg-gray-50/50">{peso}</td>
                    {dadosCapital.ufs.map(uf => (
                      <td key={uf} className="border border-gray-300 px-2 py-2">
                        <span className="text-[13px] font-medium text-gray-700">
                          {formatarValor(dadosCapital.valores[uf][idx])}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      
      {/* TABELA INTERIOR */}
      {dadosInterior.ufs.length > 0 && (
        <div className="rounded-lg overflow-hidden border border-gray-300 shadow-sm">
          <div className="bg-[#946e43] text-white p-3 font-bold flex items-center gap-2 text-sm uppercase tracking-wide">
            <MapPinned size={18} /> Interior
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] text-center border-collapse">
              <thead className="bg-[#242949] text-white font-semibold uppercase">
                <tr>
                  <th className="border border-[#34385e] px-2 py-2.5 min-w-20">Peso (kg)</th>
                  {dadosInterior.ufs.map(uf => (
                    <th key={uf} className="border border-[#34385e] px-2 py-2.5">{uf}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white">
                {PESOS_PADRAO.map((peso, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors">
                    <td className="border border-gray-300 px-2 py-2 font-bold bg-gray-50/50">{peso}</td>
                    {dadosInterior.ufs.map(uf => (
                      <td key={uf} className="border border-gray-300 px-2 py-2">
                        <span className="text-[13px] font-medium text-gray-700">
                          {formatarValor(dadosInterior.valores[uf][idx])}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}