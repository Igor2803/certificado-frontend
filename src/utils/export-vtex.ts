import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

const PESOS_VTEX = [
  { start: 0, end: 300 }, { start: 301, end: 500 }, { start: 501, end: 1000 },
  { start: 1001, end: 2000 }, { start: 2001, end: 3000 }, { start: 3001, end: 4000 },
  { start: 4001, end: 5000 }, { start: 5010, end: 6000 }, { start: 6001, end: 7000 },
  { start: 7001, end: 8000 }, { start: 8001, end: 9000 }, { start: 9001, end: 10000 },
];

export const exportarParaVTEX = async (dadosAbrangencia: any[], dadosCapital: any, dadosInterior: any, servico: string, uf: string) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("VTEX");

  sheet.columns = [
    { header: "ZipCodeStart", key: "ZipCodeStart", width: 15 },
    { header: "ZipCodeEnd", key: "ZipCodeEnd", width: 15 },
    { header: "Polygon", key: "PolygonName", width: 15 },
    { header: "WeightStart", key: "WeightStart", width: 15 },
    { header: "WeightEnd", key: "WeightEnd", width: 15 },
    { header: "AbsoluteMoneyCost", key: "AbsoluteMoneyCost", width: 18 },
    { header: "PricePercent", key: "PricePercent", width: 12 },
    { header: "PriceByExtraWeight", key: "PriceByExtraWeight", width: 18 },
    { header: "MaxVolume", key: "MaxVolume", width: 15 },
    { header: "TimeCost", key: "TimeCost", width: 15 },
    { header: "Country", key: "Country", width: 10 },
    { header: "MinimumValueInsurance", key: "MinimumValueInsurance", width: 22 },
  ];

  dadosAbrangencia.forEach((item) => {
    const tabelaPreco = item.regiao === "CAPITAL" ? dadosCapital : dadosInterior;
    const valoresUF = tabelaPreco.valores[item.ufdestino] || [];
    const valorKgAdicional = valoresUF[valoresUF.length - 1] || 0;

PESOS_VTEX.forEach((p, idx) => {
      const precoFaixa = valoresUF[idx] || 0;
      const row = sheet.addRow({
        ZipCodeStart: item.cepInicial.padStart(8, "0"),
        ZipCodeEnd: item.cepFinal.padStart(8, "0"),
        Polygon: "",
        WeightStart: p.start,
        WeightEnd: p.end,
        // Mantemos o valor numérico (o Excel cuidará da exibição)
        AbsoluteMoneyCost: Number(precoFaixa), 
        PricePercent: 0.0,
        PriceByExtraWeight: idx === PESOS_VTEX.length - 1 ? valorKgAdicional : 0,
        MaxVolume: 10000000,
        TimeCost: `${item.prazo}.00:00:00`,
        Country: "BRA",
        MinimumValueInsurance: 0,
      });

      // CONFIGURAÇÃO DA COLUNA F (8 dígitos)
      // Isso faz "preencher tudo" com zeros na visualização da célula
      const cellF = row.getCell("F");
      if (typeof cellF.value === 'number') {
        cellF.numFmt = '0.00000000';
      }

      // SUAS COLUNAS ORIGINAIS (6 dígitos)
      ["D", "E", "G", "H", "L"].forEach(col => {
        const cell = row.getCell(col);
        if (typeof cell.value === 'number') cell.numFmt = '0.000000';
      });
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), `VTEX_${servico}_${uf}.xlsx`);
};