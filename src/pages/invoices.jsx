
import React, { useState, useEffect } from "react";
import { Sale, Customer } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, Search, Mail, Eye, MoreVertical } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format, addDays } from "date-fns";
import { de } from "date-fns/locale";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";

export default function Invoices() {
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [salesData, customersData] = await Promise.all([
        Sale.filter({ payment_method: "transfer" }, "-created_date"),
        Customer.list()
      ]);
      setSales(salesData);
      setCustomers(customersData);
    } catch (error) {
      console.error("Fehler beim Laden der Rechnungen:", error);
    }
    setLoading(false);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "paid": return <Badge className="bg-green-100 text-green-800">Bezahlt</Badge>;
      case "pending": return <Badge className="bg-yellow-100 text-yellow-800">Ausstehend</Badge>;
      case "overdue": return <Badge className="bg-red-100 text-red-800">Überfällig</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const updatePaymentStatus = async (saleId, status) => {
    await Sale.update(saleId, { payment_status: status });
    loadData();
  };

  const sendReminder = async (sale) => {
    const customer = customers.find(c => c.id === sale.customer_id);
    if (!customer || !customer.email) {
      alert("Kunde hat keine E-Mail-Adresse hinterlegt.");
      return;
    }

    const subject = `Zahlungserinnerung: Rechnung ${sale.sale_number}`;
    const body = `
      Hallo ${customer.name},

      hiermit möchten wir Sie an die ausstehende Zahlung für die Rechnung ${sale.sale_number} in Höhe von €${sale.total_amount.toFixed(2)} erinnern.

      Bitte überweisen Sie den Betrag so bald wie möglich.

      Mit freundlichen Grüßen,
      Ihr HandelsApp Team
    `;

    try {
        await base44.integrations.Core.SendEmail({ to: customer.email, subject, body });
        alert(`Erinnerung an ${customer.email} gesendet.`);
    } catch (error) {
        alert("Fehler beim Senden der E-Mail.");
        console.error(error);
    }
  };

  const filteredSales = sales.filter(s => 
    (s.sale_number.toLowerCase().includes(searchTerm.toLowerCase()) || 
     s.customer_name.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (statusFilter === "all" || s.payment_status === statusFilter)
  );

  return (
    <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Rechnungsverwaltung</h1>
        <p className="text-slate-600 mt-1">Überwachen Sie offene und bezahlte Rechnungen (nur für Überweisungen)</p>
      </div>
      
      <Card className="border-0 shadow-sm bg-white">
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 flex items-center gap-2 border rounded-lg px-3">
              <Search className="w-5 h-5 text-slate-400" />
              <Input
                placeholder="Suche nach Rechnungs-Nr. oder Kunde..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border-0 shadow-none focus-visible:ring-0 px-1"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Status</SelectItem>
                <SelectItem value="pending">Ausstehend</SelectItem>
                <SelectItem value="paid">Bezahlt</SelectItem>
                <SelectItem value="overdue">Überfällig</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rechnung</TableHead>
                  <TableHead>Kunde</TableHead>
                  <TableHead>Datum</TableHead>
                  <TableHead>Fällig am</TableHead>
                  <TableHead className="text-right">Betrag</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-right">Aktionen</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan="7" className="text-center py-12">Lade Rechnungen...</TableCell></TableRow>
                ) : filteredSales.length === 0 ? (
                  <TableRow><TableCell colSpan="7" className="text-center py-12">Keine Rechnungen gefunden.</TableCell></TableRow>
                ) : (
                  filteredSales.map(sale => (
                    <TableRow key={sale.id}>
                      <TableCell className="font-semibold">{sale.sale_number}</TableCell>
                      <TableCell>{sale.customer_name}</TableCell>
                      <TableCell>{format(new Date(sale.sale_date), 'dd.MM.yyyy', { locale: de })}</TableCell>
                      <TableCell>{format(addDays(new Date(sale.sale_date), 14), 'dd.MM.yyyy', { locale: de })}</TableCell>
                      <TableCell className="text-right font-semibold">€{sale.total_amount.toFixed(2)}</TableCell>
                      <TableCell className="text-center">{getStatusBadge(sale.payment_status)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onSelect={() => window.open(createPageUrl(`sale-receipt?id=${sale.id}`), '_blank')}>
                              <Eye className="w-4 h-4 mr-2" />Rechnung ansehen
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => updatePaymentStatus(sale.id, 'paid')}>Als bezahlt markieren</DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => updatePaymentStatus(sale.id, 'pending')}>Als ausstehend markieren</DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => updatePaymentStatus(sale.id, 'overdue')}>Als überfällig markieren</DropdownMenuItem>
                            <DropdownMenuItem 
                              onSelect={() => sendReminder(sale)} 
                              disabled={!customers.find(c => c.id === sale.customer_id)?.email}
                            >
                              <Mail className="w-4 h-4 mr-2" />Mahnung senden
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
