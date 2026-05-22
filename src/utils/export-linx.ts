import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

const PESOS_LINX = [
  { start: 0, end: 0.3 }, { start: 0.301, end: 0.5 }, { start: 0.501, end: 1 },
  { start: 1.001, end: 2 }, { start: 2.001, end: 3 }, { start: 3.001, end: 4 },
  { start: 4.001, end: 5 }, { start: 5.001, end: 6 }, { start: 6.001, end: 7 },
  { start: 7.001, end: 8 }, { start: 8.001, end: 9 }, { start: 9.001, end: 10 },
];

const formatarCepComHifen = (cep: any) => {
  if (!cep) return "";
  const limpo = String(cep).replace(/\D/g, "").padStart(8, "0");
  return limpo.replace(/(\d{5})(\d{3})/, "$1-$2");
};

export const exportarParaLinx = async (
  dadosAbrangencia: any[], 
  dadosCapital: any, 
  dadosInterior: any, 
  servico: string, 
  isVeste: boolean,
  addCap: number,
  addInt: number,
  ufOrigem: string, 
  mapaIcms: any 
) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Linx");

  // Inversão do nome do serviço
  const servicoInvertido = servico.split(" ").reverse().join(" ");

  sheet.columns = [
    { header: "CD_TRANSPORTADORA", key: "transportadora", width: 25 },
    { header: "VLR_FRETE", key: "vlrFrete", width: 15 },
    { header: "FATOR_CUBAGEM", key: "fatorCubagem", width: 18 },
    { header: "LOC_CEP_INI", key: "cepIni", width: 15 },
    { header: "LOC_CEP_FIM", key: "cepFim", width: 15 },
    { header: "UF", key: "uf", width: 8 },
    { header: "VL_INI", key: "vlIni", width: 10 },
    { header: "VL_FIM", key: "vlFim", width: 10 },
    { header: "VLR_EXCEDENTE", key: "vlrExcedente", width: 15 },
    { header: "QT_DIAS_ENTREGA", key: "prazo", width: 18 },
    { header: "QT_HRS_ENTREGA", key: "hrs", width: 15 },
    { header: "QT_MIN_ENTREGA", key: "min", width: 15 },
    { header: "VLR_TX_AD_VALOREN", key: "adValoren", width: 20 },
    { header: "VLR_TX_GRIS", key: "gris", width: 15 },
    { header: "VLR_OUTROS", key: "outros", width: 15 },
    { header: "PERC_ICMS", key: "icms", width: 12 },
  ];

  const gris = isVeste ? 0.15 : 0.2;
  const adValoren = isVeste ? 0.5 : 0.6;

  dadosAbrangencia.forEach((item) => {
    const isCapital = item.regiao === "CAPITAL";
    const tabelaPreco = isCapital ? dadosCapital : dadosInterior;
    const adicionalAplicado = isCapital ? addCap : addInt;
    
    const ufDestinoFormatada = item.ufdestino.toLowerCase();
    const icmsDinamico = mapaIcms ? Number(mapaIcms[ufDestinoFormatada] || 12) : 12;

    const valoresUF = tabelaPreco.valores[item.ufdestino] || [];
    const valorKgAdicionalFull = valoresUF[valoresUF.length - 1] || 0;

    PESOS_LINX.forEach((p: any, idx: number) => {
      const precoTotal = valoresUF[idx] || 0;
      const vlrFreteNormal = precoTotal > 0 ? (precoTotal - adicionalAplicado) : 0;
      const vlrOutros = precoTotal > 0 ? adicionalAplicado : 0;

      const excedenteRaw = idx === PESOS_LINX.length - 1 ? (valorKgAdicionalFull - adicionalAplicado) : 0;
      const vlrExcedente = excedenteRaw > 0 ? excedenteRaw : "";

      sheet.addRow({
        transportadora: servicoInvertido,
        vlrFrete: vlrFreteNormal,
        fatorCubagem: 167,
        cepIni: formatarCepComHifen(item.cepInicial),
        cepFim: formatarCepComHifen(item.cepFinal),
        uf: item.ufdestino,
        vlIni: p.start,
        vlFim: p.end,
        vlrExcedente: vlrExcedente,
        prazo: item.prazo,
        hrs: "",
        min: "",
        adValoren: adValoren,
        gris: gris,
        outros: vlrOutros,
        icms: icmsDinamico 
      });
    });
  });

  sheet.eachRow((row, rowNumber) => {
    row.font = { bold: false, name: 'Arial', size: 10 };

    if (rowNumber === 1) return;

  
    row.getCell("G").numFmt = 'General';
    row.getCell("H").numFmt = 'General';

    ["B", "I", "M", "N", "O"].forEach(col => {
      row.getCell(col).numFmt = '0.00';
    });

    row.getCell("D").alignment = { horizontal: 'left' };
    row.getCell("E").alignment = { horizontal: 'left' };

    const cellP = row.getCell("P");
    if (cellP.value !== undefined) {
      cellP.value = Number(cellP.value);
      cellP.numFmt = 'General'; 
    }
  });

  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), `LINX_${servicoInvertido.replace(/ /g, "_")}${isVeste ? '_VESTE' : ''}_${ufOrigem}.xlsx`);
};