
import React, { useState, useEffect } from "react";
import { Sale, Purchase, Product, Expense, Delivery } from "@/api/entities"; // Added Expense and Delivery
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart3, FileText, ShoppingCart, ShoppingBag,
  TrendingUp, Download, Calendar, Euro, Truck, TrendingDown // Added Truck and TrendingDown
} from "lucide-react";
import { format } from "date-fns";
import { de } from "date-fns/locale";

// Helper function to convert data to CSV
const convertToCSV = (data, headers) => {
    const headerRow = headers.map(h => h.label).join(';'); // Use semicolon for better Excel compatibility in Germany
    const rows = data.map(row => 
        headers.map(header => {
            let value = row[header.key] || '';
            // Escape double quotes and wrap in double quotes if value contains comma or double quotes
            if (typeof value === 'string' && (value.includes(';') || value.includes('"'))) {
                value = `"${value.replace(/"/g, '""')}"`;
            }
            return value;
        }).join(';')
    );
    return [headerRow, ...rows].join('\n');
};

// Helper function to download CSV
const downloadCSV = (csvString, filename) => {
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};


export default function Reports() {
  const [sales, setSales] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [products, setProducts] = useState([]);
  const [expenses, setExpenses] = useState([]); // New state for expenses
  const [deliveries, setDeliveries] = useState([]); // New state for deliveries
  const [dateFilter, setDateFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReportsData();
  }, []);

  const loadReportsData = async () => {
    setLoading(true);
    try {
      const [salesData, purchasesData, productsData, expensesData, deliveriesData] = await Promise.all([ // Added expensesData and deliveriesData
        Sale.list("-created_date"),
        Purchase.list("-created_date"),
        Product.list(),
        Expense.list(), // Fetch expenses
        Delivery.list() // Fetch deliveries
      ]);
      setSales(salesData);
      setPurchases(purchasesData);
      setProducts(productsData);
      setExpenses(expensesData); // Set expenses state
      setDeliveries(deliveriesData); // Set deliveries state
    } catch (error) {
      console.error("Fehler beim Laden der Berichts-Daten:", error);
    }
    setLoading(false);
  };

  const handleExport = () => {
    const headers = [
      { label: 'Datum', key: 'created_date' },
      { label: 'Typ', key: 'type' },
      { label: 'Nummer', key: 'number' },
      { label: 'Beschreibung/Kunde', key: 'description' },
      { label: 'Einnahmen', key: 'revenue' },
      { label: 'Ausgaben', key: 'expense' },
    ];
    
    const data = [
      ...filteredSales.map(s => ({
        created_date: format(new Date(s.created_date), 'yyyy-MM-dd'),
        type: 'Verkauf',
        number: s.sale_number,
        description: s.customer_name,
        revenue: s.total_amount.toFixed(2).replace('.', ','), // Format for German locale
        expense: ''
      })),
      ...filteredPurchases.map(p => ({
        created_date: format(new Date(p.created_date), 'yyyy-MM-dd'),
        type: 'Ankauf',
        number: p.purchase_number,
        description: p.supplier_name,
        revenue: '',
        expense: p.total_amount.toFixed(2).replace('.', ',') // Format for German locale
      })),
      ...filteredExpenses.map(e => ({
        created_date: format(new Date(e.created_date || e.expense_date), 'yyyy-MM-dd'),
        type: `Ausgabe: ${e.category}`,
        number: e.expense_number || '-',
        description: e.description,
        revenue: '',
        expense: e.amount.toFixed(2).replace('.', ',') // Format for German locale
      })),
       ...filteredDeliveries.map(d => ({
        created_date: format(new Date(d.created_date), 'yyyy-MM-dd'),
        type: 'KFZ Einnahme',
        number: d.delivery_number,
        description: d.customer_name,
        revenue: d.total_delivery_cost.toFixed(2).replace('.', ','), // Format for German locale
        expense: ''
      })),
    ];
    
    // Sort data by date
    data.sort((a, b) => new Date(a.created_date) - new Date(b.created_date));

    const csvString = convertToCSV(data, headers);
    downloadCSV(csvString, `bericht_${dateFilter}_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const getFilteredData = (data) => {
    if (dateFilter === "all") return data;

    const now = new Date();
    const filterDate = new Date();

    switch (dateFilter) {
      case "today":
        filterDate.setHours(0, 0, 0, 0);
        return data.filter(item => new Date(item.created_date) >= filterDate);
      case "week":
        filterDate.setDate(now.getDate() - 7);
        return data.filter(item => new Date(item.created_date) >= filterDate);
      case "month":
        filterDate.setMonth(now.getMonth() - 1);
        return data.filter(item => new Date(item.created_date) >= filterDate);
      case "year":
        filterDate.setFullYear(now.getFullYear() - 1);
        return data.filter(item => new Date(item.created_date) >= filterDate);
      default:
        return data;
    }
  };

  const filteredSales = getFilteredData(sales);
  const filteredPurchases = getFilteredData(purchases);
  const filteredExpenses = getFilteredData(expenses); // Filter expenses
  const filteredDeliveries = getFilteredData(deliveries); // Filter deliveries

  const salesRevenue = filteredSales.reduce((sum, sale) => sum + (sale.total_amount || 0), 0);
  const purchaseCosts = filteredPurchases.reduce((sum, purchase) => sum + (purchase.total_amount || 0), 0);
  const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + (exp.amount || 0), 0); // Calculate total expenses
  const deliveryRevenue = filteredDeliveries.reduce((sum, del) => sum + (del.total_delivery_cost || 0), 0); // Calculate delivery revenue

  const profit = salesRevenue + deliveryRevenue - purchaseCosts - totalExpenses; // Updated profit calculation

  const lowStockProducts = products.filter(p => p.quantity <= 5);
  const soldOutProducts = products.filter(p => p.quantity === 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Berichte & Analysen</h1>
            <p className="text-slate-600 mt-1 text-sm md:text-base">Geschäftsübersicht und Auswertungen</p>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full sm:w-40">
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
            <Button variant="outline" className="flex-shrink-0" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Export (Excel)
            </Button>
          </div>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto">
            <TabsTrigger value="overview" className="text-xs sm:text-sm">Übersicht</TabsTrigger>
            <TabsTrigger value="sales" className="text-xs sm:text-sm">Verkäufe</TabsTrigger>
            <TabsTrigger value="purchases" className="text-xs sm:text-sm">Ankäufe</TabsTrigger>
            <TabsTrigger value="inventory" className="text-xs sm:text-sm">Inventar</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6"> {/* Updated grid for 5 cards */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs sm:text-sm font-medium">Umsatz</CardTitle>
                  <Euro className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-lg sm:text-2xl font-bold text-green-600">€{salesRevenue.toFixed(2).replace('.', ',')}</div>
                  <p className="text-xs text-slate-500">{filteredSales.length} Verkäufe</p>
                </CardContent>
              </Card>

              {/* New Card for KFZ Einnahmen */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs sm:text-sm font-medium">KFZ Einnahmen</CardTitle>
                  <Truck className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-lg sm:text-2xl font-bold text-purple-600">€{deliveryRevenue.toFixed(2).replace('.', ',')}</div>
                  <p className="text-xs text-slate-500">{filteredDeliveries.length} Lieferungen</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs sm:text-sm font-medium">Ankäufe</CardTitle>
                  <ShoppingBag className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-lg sm:text-2xl font-bold text-blue-600">€{purchaseCosts.toFixed(2).replace('.', ',')}</div>
                  <p className="text-xs text-slate-500">{filteredPurchases.length} Ankäufe</p>
                </CardContent>
              </Card>

              {/* New Card for Kosten */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs sm:text-sm font-medium">Kosten</CardTitle>
                  <TrendingDown className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-lg sm:text-2xl font-bold text-red-600">€{totalExpenses.toFixed(2).replace('.', ',')}</div>
                  <p className="text-xs text-slate-500">{filteredExpenses.length} Ausgaben</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs sm:text-sm font-medium">Gewinn</CardTitle>
                  <TrendingUp className="h-4 w-4 text-emerald-600" />
                </CardHeader>
                <CardContent>
                  <div className={`text-lg sm:text-2xl font-bold ${profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    €{profit.toFixed(2).replace('.', ',')}
                  </div>
                  <p className="text-xs text-slate-500">{profit >= 0 ? 'Gewinn' : 'Verlust'}</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Letzte Verkäufe</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {filteredSales.slice(0, 5).map((sale) => (
                      <div key={sale.id} className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold">{sale.sale_number}</p>
                          <p className="text-sm text-slate-600">{sale.customer_name}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-green-600">€{sale.total_amount.toFixed(2).replace('.', ',')}</p>
                          <p className="text-xs text-slate-500">
                            {format(new Date(sale.created_date), 'dd.MM.yyyy', { locale: de })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Letzte Ankäufe</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {filteredPurchases.slice(0, 5).map((purchase) => (
                      <div key={purchase.id} className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold">{purchase.purchase_number}</p>
                          <p className="text-sm text-slate-600">{purchase.supplier_name}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-blue-600">€{purchase.total_amount.toFixed(2).replace('.', ',')}</p>
                          <p className="text-xs text-slate-500">
                            {format(new Date(purchase.created_date), 'dd.MM.yyyy', { locale: de })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="sales">
            <Card>
              <CardHeader>
                <CardTitle>Verkäufe Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredSales.map((sale) => (
                    <div key={sale.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold">{sale.sale_number}</h3>
                          <p className="text-sm text-slate-600">
                            Kunde: {sale.customer_name} |
                            Zahlung: {sale.payment_method} |
                            {format(new Date(sale.created_date), 'dd.MM.yyyy HH:mm', { locale: de })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-600 text-lg">€{sale.total_amount.toFixed(2).replace('.', ',')}</p>
                          <p className="text-sm text-slate-500">inkl. €{(sale.tax_amount || 0).toFixed(2).replace('.', ',')} MwSt.</p>
                        </div>
                      </div>
                      <div className="text-sm">
                        <p className="text-slate-600">{sale.items?.length || 0} Artikel</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="purchases">
            <Card>
              <CardHeader>
                <CardTitle>Ankäufe Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredPurchases.map((purchase) => (
                    <div key={purchase.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold">{purchase.purchase_number}</h3>
                          <p className="text-sm text-slate-600">
                            Lieferant: {purchase.supplier_name} |
                            Zahlung: {purchase.payment_method} |
                            {format(new Date(purchase.created_date), 'dd.MM.yyyy HH:mm', { locale: de })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-blue-600 text-lg">€{purchase.total_amount.toFixed(2).replace('.', ',')}</p>
                        </div>
                      </div>
                      <div className="text-sm">
                        <p className="text-slate-600">{purchase.items?.length || 0} Artikel</p>
                        {purchase.notes && <p className="text-slate-500 mt-1">{purchase.notes}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="inventory">
            <div className="grid gap-6">
              {lowStockProducts.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-orange-600">Niedriger Bestand (≤ 5 Stück)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {lowStockProducts.map((product) => (
                        <div key={product.id} className="flex justify-between items-center p-2 bg-orange-50 rounded">
                          <div>
                            <p className="font-semibold">{product.name}</p>
                            <p className="text-sm text-slate-600">#{product.article_number}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-orange-600">{product.quantity} Stück</p>
                            <p className="text-sm">€{product.sale_price.replace('.', ',')}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {soldOutProducts.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-red-600">Ausverkaufte Artikel</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {soldOutProducts.map((product) => (
                        <div key={product.id} className="flex justify-between items-center p-2 bg-red-50 rounded">
                          <div>
                            <p className="font-semibold">{product.name}</p>
                            <p className="text-sm text-slate-600">#{product.article_number}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-red-600">Ausverkauft</p>
                            <p className="text-sm">€{product.sale_price.replace('.', ',')}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

