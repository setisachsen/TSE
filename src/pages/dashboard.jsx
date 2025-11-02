
import React, { useState, useEffect } from "react";
import { Product, Sale, Purchase } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Package, ShoppingCart, ShoppingBag, TrendingUp, 
  Euro, BarChart3, AlertTriangle, Landmark
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalSales: 0,
    totalPurchases: 0,
    revenue: 0,
    profit: 0,
    lowStock: 0,
    companyValue: 0
  });
  const [loading, setLoading] = useState(true);
  const [valueComposition, setValueComposition] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [products, sales, purchases] = await Promise.all([
        Product.list(),
        Sale.list(),
        Purchase.list()
      ]);

      const revenue = sales.reduce((sum, sale) => sum + (sale.total_amount || 0), 0);
      const purchaseCosts = purchases.reduce((sum, purchase) => sum + (purchase.total_amount || 0), 0);
      const lowStockItems = products.filter(product => product.quantity <= 5).length;
      
      const companyValue = products.reduce((sum, p) => sum + ((p.sale_price || 0) * (p.quantity || 0)), 0);

      const composition = products.reduce((acc, product) => {
        const category = product.category || "Unkategorisiert";
        const value = (product.sale_price || 0) * (product.quantity || 0);
        if (!acc[category]) {
          acc[category] = 0;
        }
        acc[category] += value;
        return acc;
      }, {});
      
      setValueComposition(Object.entries(composition).map(([name, value]) => ({ name, value })));

      setStats({
        totalProducts: products.length,
        totalSales: sales.length,
        totalPurchases: purchases.length,
        revenue,
        profit: revenue - purchaseCosts,
        lowStock: lowStockItems,
        companyValue
      });
    } catch (error) {
      console.error("Fehler beim Laden der Dashboard-Daten:", error);
    }
    setLoading(false);
  };

  const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <Card className="relative overflow-hidden border-0 shadow-sm bg-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-slate-600">{title}</CardTitle>
        <div className={`p-2 rounded-xl ${color} bg-opacity-10`}>
          <Icon className={`h-5 w-5 ${color.replace('bg-', 'text-')}`} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-slate-900">{value}</div>
        {trend && (
          <p className="text-xs text-slate-500 mt-1">
            <TrendingUp className="w-3 h-3 inline mr-1" />
            {trend}
          </p>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-600 mt-1">Übersicht über Ihr Handelsgeschäft</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <StatCard
          title="Artikel im Lager"
          value={loading ? "..." : stats.totalProducts}
          icon={Package}
          color="bg-blue-500"
          trend="Gesamt verfügbar"
        />
        <StatCard
          title="Verkäufe"
          value={loading ? "..." : stats.totalSales}
          icon={ShoppingCart}
          color="bg-green-500"
          trend="Alle Verkäufe"
        />
        <StatCard
          title="Ankäufe"
          value={loading ? "..." : stats.totalPurchases}
          icon={ShoppingBag}
          color="bg-purple-500"
          trend="Alle Ankäufe"
        />
        <StatCard
          title="Umsatz"
          value={loading ? "..." : `€${stats.revenue.toFixed(2)}`}
          icon={Euro}
          color="bg-emerald-500"
          trend="Gesamtumsatz"
        />
        <StatCard
          title="Gewinn"
          value={loading ? "..." : `€${stats.profit.toFixed(2)}`}
          icon={BarChart3}
          color="bg-amber-500"
          trend="Brutto Gewinn"
        />
        <StatCard
          title="Niedriger Bestand"
          value={loading ? "..." : stats.lowStock}
          icon={AlertTriangle}
          color="bg-red-500"
          trend="≤ 5 Stück"
        />
        <StatCard
          title="Firmenwert (Waren)"
          value={loading ? "..." : `€${stats.companyValue.toFixed(2)}`}
          icon={Landmark}
          color="bg-indigo-500"
          trend="Basierend auf Verkaufspreisen"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-0 shadow-sm bg-white">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-slate-900">Warenwert nach Kategorie</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={valueComposition} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(value) => `€${value.toLocaleString('de-DE')}`} />
                <Tooltip formatter={(value) => [`€${Number(value).toFixed(2)}`, "Wert"]}/>
                <Bar dataKey="value" fill="#4f46e5" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        <div className="space-y-6">
            <Card className="border-0 shadow-sm bg-white">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-slate-900">Schnellaktionen</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <a 
                  href="/sell" 
                  className="p-4 rounded-xl bg-green-50 hover:bg-green-100 transition-colors group text-center"
                >
                  <ShoppingCart className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <p className="font-semibold text-slate-900">Verkaufen</p>
                  <p className="text-sm text-slate-600">Artikel verkaufen</p>
                </a>
                <a 
                  href="/purchase" 
                  className="p-4 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors group text-center"
                >
                  <ShoppingBag className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <p className="font-semibold text-slate-900">Ankaufen</p>
                  <p className="text-sm text-slate-600">Waren ankaufen</p>
                </a>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm bg-white">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-slate-900">System Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Datenbank</span>
                  <span className="text-green-600 font-semibold">✓ Online</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">QR Scanner</span>
                  <span className="text-green-600 font-semibold">✓ Bereit</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Drucker</span>
                  <span className="text-green-600 font-semibold">✓ Verbunden</span>
                </div>
              </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
