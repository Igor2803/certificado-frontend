import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';

interface ChartBoxProps {
  title: string;
  pedidos: number;
  volumes: number;
  data: any[]; 
}

export function ChartBox({ title, pedidos, volumes, data }: ChartBoxProps) {
  return (
    // Troquei h-112.5 por h-[450px] para garantir a renderização
    <div className="flex flex-col flex-1 rounded-xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-all h-112.5 min-w-75">
      
      <div className="text-center mb-2">
        <h2 className="text-2xl font-normal text-gray-700">{title}</h2>
        <p className="text-sm text-gray-500">
          Quantidade de pedidos: <span className="font-medium text-gray-800">{pedidos}</span> | 
          Quantidade de volumes: <span className="font-medium text-gray-800">{volumes}</span>
        </p>
      </div>

      <div className="flex-1 w-full mt-4 min-h-75">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
            <XAxis 
              dataKey="date" 
              axisLine={false} 
              tickLine={false} 
              tick={{fill: '#666', fontSize: 12}} 
              dy={10} 
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{fill: '#666', fontSize: 12}} 
            />
            <Tooltip 
              cursor={{fill: '#f5f5f5'}}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            />
            <Legend verticalAlign="bottom" height={36} iconType="rect" />
            
            <Bar name="Quantidade" dataKey="qtd" fill="#72a1c9" radius={[2, 2, 0, 0]} barSize={15} />
            <Bar name="Qtd. Volumes" dataKey="vol" fill="#e3f2fd" stroke="#72a1c9" radius={[2, 2, 0, 0]} barSize={15} />
            <Bar name="Qtd. Pedidos Recebidos" dataKey="qtdR" fill="#ce93d8" radius={[2, 2, 0, 0]} barSize={15} />
            <Bar name="Qtd. Volumes Recebidos" dataKey="volR" fill="#f3e5f5" stroke="#ce93d8" radius={[2, 2, 0, 0]} barSize={15} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}