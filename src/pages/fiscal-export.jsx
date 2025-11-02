
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, ShieldCheck, FileText } from "lucide-react";
import { format } from "date-fns";
import { Label } from "@/components/ui/label";

// Helper to convert data to CSV string
const convertToCSV = (data, headers) => {
    const headerRow = headers.map(h => h.label).join(';');
    const rows = data.map(row => 
        headers.map(header => {
            let value = row[header.key] !== null && row[header.key] !== undefined ? row[header.key] : '';
            if (typeof value === 'object') {
              value = JSON.stringify(value);
            }
            value = String(value);
            if (value.includes(';') || value.includes('"') || value.includes('\n')) {
                value = `"${value.replace(/"/g, '""')}"`;
            }
            return value;
        }).join(';')
    );
    return `\uFEFF${[headerRow, ...rows].join('\n')}`; // Add BOM for better Excel compatibility
};

// Helper to trigger CSV download
const downloadCSV = (csvString, filename) => {
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

export default function FiscalExport() {
  const [tseLogs, setTseLogs] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState("all");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [logs, salesData] = await Promise.all([
      base44.entities.TseLog.list(),
      base44.entities.Sale.list()
    ]);
    setTseLogs(logs);
    setSales(salesData);
    setLoading(false);
  };
  
  const getFilteredData = (data) => {
    if (dateFilter === "all") return data;
    const now = new Date();
    const filterDate = new Date();

    switch (dateFilter) {
      case "today":
        filterDate.setHours(0, 0, 0, 0);
        break;
      case "week":
        filterDate.setDate(now.getDate() - 7);
        break;
      case "month":
        filterDate.setMonth(now.getMonth() - 1);
        break;
      case "year":
        filterDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        return data;
    }
    return data.filter(item => new Date(item.created_date) >= filterDate);
  };

  const handleTseExport = () => {
    const filteredLogs = getFilteredData(tseLogs);
    const headers = [
      { label: "ID", key: "id" },
      { label: "Verkaufs-ID", key: "sale_id" },
      { label: "Transaktions-Nr.", key: "transaction_number" },
      { label: "Signatur-Zähler", key: "signature_counter" },
      { label: "Startzeit", key: "start_time" },
      { label: "Endzeit", key: "end_time" },
      { label: "Protokolldaten", key: "log_data" },
      { label: "Signatur", key: "signature" },
      { label: "Erstellt am", key: "created_date" },
    ];
    const csvData = convertToCSV(filteredLogs, headers);
    downloadCSV(csvData, `tse_export_${format(new Date(), 'yyyy-MM-dd')}.csv`);
  };

  const handleSalesExport = () => {
    const filteredData = getFilteredData(sales);
    const headers = [
        { label: "ID", key: "id" },
        { label: "Rechnungs-Nr.", key: "sale_number" },
        { label: "Kunden-ID", key: "customer_id" },
        { label: "Kundenname", key: "customer_name" },
        { label: "Artikel", key: "items" },
        { label: "Services", key: "services" },
        { label: "Rabatt-Typ", key: "discount_type" },
        { label: "Rabatt-Wert", key: "discount_value" },
        { label: "Rabatt-Betrag", key: "discount_amount" },
        { label: "Gesamtbetrag", key: "total_amount" },
        { label: "Steuerbetrag", key: "tax_amount" },
        { label: "Verkaufsdatum", key: "sale_date" },
        { label: "Fälligkeitsdatum", key: "due_date" },
        { label: "Zahlungsmethode", key: "payment_method" },
        { label: "Zahlungsstatus", key: "payment_status" },
        { label: "Status", key: "status" },
        { label: "TSE Log ID", key: "tse_log_id" },
        { label: "Notizen", key: "notes" },
        { label: "Erstellt am", key: "created_date" },
    ];
    const csvData = convertToCSV(filteredData, headers);
    downloadCSV(csvData, `verkaufsdaten_${format(new Date(), 'yyyy-MM-dd')}.csv`);
  };

  return (
    <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Finanzamt-Export (GoBD/KassenSichV)</h1>
        <p className="text-slate-600 mt-1">Exportieren Sie hier Ihre steuerrelevanten Kassendaten.</p>
      </div>

      <Card className="border-0 shadow-sm bg-white">
        <CardHeader>
          <CardTitle>Exporteinstellungen</CardTitle>
          <div className="flex items-center gap-4 mt-2">
            <Label>Zeitraum:</Label>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Zeit</SelectItem>
                <SelectItem value="today">Heute</SelectItem>
                <SelectItem value="week">Letzte Woche</SelectItem>
                <SelectItem value="month">Letzter Monat</SelectItem>
                <SelectItem value="year">Letztes Jahr</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
      </Card>
      
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-0 shadow-sm bg-white">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-blue-600" />
                    TSE-Protokolldaten
                </CardTitle>
                <CardDescription>
                    Export aller Transaktions-Logs der Technischen Sicherheitseinrichtung. Dieser Export ist für die Konformität mit der KassenSichV erforderlich.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Button onClick={handleTseExport} disabled={loading} className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    TSE-Daten exportieren (CSV)
                </Button>
            </CardContent>
        </Card>
        
        <Card className="border-0 shadow-sm bg-white">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-green-600" />
                    Alle Verkaufsdaten
                </CardTitle>
                 <CardDescription>
                    Export aller Verkaufs-Transaktionen im Detail. Nützlich für Buchhaltung und Analyse.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Button onClick={handleSalesExport} disabled={loading} className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    Verkaufsdaten exportieren (CSV)
                </Button>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
