import React, { useState, useEffect } from "react";
import { Expense } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, DollarSign, TrendingDown, Upload } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { format } from "date-fns";
import { de } from "date-fns/locale";

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState("all");

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    setLoading(true);
    const data = await Expense.list("-expense_date");
    setExpenses(data);
    setLoading(false);
  };

  const handleSave = async (expenseData) => {
    await Expense.create({
      ...expenseData,
      expense_number: `AUS${Date.now()}`,
      expense_date: expenseData.expense_date || new Date().toISOString().split('T')[0]
    });
    setShowDialog(false);
    loadExpenses();
  };

  const getCategoryColor = (category) => {
    const colors = {
      ersatzteile: 'bg-blue-100 text-blue-800',
      lohn: 'bg-purple-100 text-purple-800',
      miete: 'bg-orange-100 text-orange-800',
      strom: 'bg-yellow-100 text-yellow-800',
      versicherung: 'bg-green-100 text-green-800',
      werbung: 'bg-pink-100 text-pink-800',
      reparatur: 'bg-red-100 text-red-800',
      sonstiges: 'bg-gray-100 text-gray-800'
    };
    return colors[category] || colors.sonstiges;
  };

  const getCategoryLabel = (category) => {
    const labels = {
      ersatzteile: 'Ersatzteile',
      lohn: 'Lohn/Gehalt',
      miete: 'Miete',
      strom: 'Strom/Energie',
      versicherung: 'Versicherung',
      werbung: 'Werbung',
      reparatur: 'Reparatur',
      sonstiges: 'Sonstiges'
    };
    return labels[category] || category;
  };

  const filteredExpenses = filterCategory === "all" 
    ? expenses 
    : expenses.filter(e => e.category === filterCategory);

  const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Ausgaben & Kosten</h1>
            <p className="text-slate-600 mt-1 text-sm md:text-base">Ersatzteile, Löhne und sonstige Betriebskosten</p>
          </div>
          <Button 
            onClick={() => setShowDialog(true)}
            className="bg-slate-800 hover:bg-slate-700 w-full sm:w-auto"
          >
            <Plus className="w-4 h-4 mr-2" />
            Neue Ausgabe
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Gesamt-Ausgaben</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl md:text-3xl font-bold text-red-600 flex items-center gap-2">
                <TrendingDown className="w-6 h-6" />
                €{totalExpenses.toFixed(2)}
              </div>
              <p className="text-xs text-slate-500 mt-1">{filteredExpenses.length} Ausgaben</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-white sm:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Filter</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle Kategorien</SelectItem>
                  <SelectItem value="ersatzteile">Ersatzteile</SelectItem>
                  <SelectItem value="lohn">Lohn/Gehalt</SelectItem>
                  <SelectItem value="miete">Miete</SelectItem>
                  <SelectItem value="strom">Strom/Energie</SelectItem>
                  <SelectItem value="versicherung">Versicherung</SelectItem>
                  <SelectItem value="werbung">Werbung</SelectItem>
                  <SelectItem value="reparatur">Reparatur</SelectItem>
                  <SelectItem value="sonstiges">Sonstiges</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4">
          {loading ? (
            <Card className="border-0 shadow-sm bg-white">
              <CardContent className="text-center py-12">
                <DollarSign className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-600">Lade Ausgaben...</p>
              </CardContent>
            </Card>
          ) : filteredExpenses.length === 0 ? (
            <Card className="border-0 shadow-sm bg-white">
              <CardContent className="text-center py-12">
                <DollarSign className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Keine Ausgaben vorhanden</h3>
                <p className="text-slate-600 mb-4">Erfassen Sie Ihre ersten Betriebsausgaben.</p>
                <Button onClick={() => setShowDialog(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Ausgabe erfassen
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredExpenses.map((expense) => (
                <Card key={expense.id} className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base md:text-lg font-bold text-slate-900 truncate">
                          {expense.description}
                        </CardTitle>
                        <p className="text-xs md:text-sm text-slate-600 mt-1">#{expense.expense_number}</p>
                      </div>
                      <Badge className={getCategoryColor(expense.category)}>
                        {getCategoryLabel(expense.category)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="text-2xl font-bold text-red-600">
                      €{expense.amount.toFixed(2)}
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs md:text-sm">
                      <div>
                        <p className="text-slate-600">Datum</p>
                        <p className="font-semibold">
                          {format(new Date(expense.expense_date || expense.created_date), 'dd.MM.yy', { locale: de })}
                        </p>
                      </div>
                      {expense.supplier && (
                        <div>
                          <p className="text-slate-600">Lieferant</p>
                          <p className="font-semibold truncate">{expense.supplier}</p>
                        </div>
                      )}
                    </div>
                    {expense.notes && (
                      <p className="text-xs md:text-sm text-slate-700 bg-slate-50 p-2 rounded line-clamp-2">
                        {expense.notes}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Neue Ausgabe erfassen</DialogTitle>
          </DialogHeader>
          <ExpenseForm
            onSave={handleSave}
            onCancel={() => setShowDialog(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ExpenseForm({ onSave, onCancel }) {
  const [formData, setFormData] = useState({
    category: "ersatzteile",
    description: "",
    amount: 0,
    expense_date: new Date().toISOString().split('T')[0],
    supplier: "",
    notes: ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Kategorie *</Label>
          <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ersatzteile">Ersatzteile</SelectItem>
              <SelectItem value="lohn">Lohn/Gehalt</SelectItem>
              <SelectItem value="miete">Miete</SelectItem>
              <SelectItem value="strom">Strom/Energie</SelectItem>
              <SelectItem value="versicherung">Versicherung</SelectItem>
              <SelectItem value="werbung">Werbung</SelectItem>
              <SelectItem value="reparatur">Reparatur</SelectItem>
              <SelectItem value="sonstiges">Sonstiges</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Betrag (€) *</Label>
          <Input
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value) || 0})}
            required
          />
        </div>
      </div>

      <div>
        <Label>Beschreibung *</Label>
        <Input
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          required
          placeholder="z.B. Ersatzteile für Waschmaschine"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Datum</Label>
          <Input
            type="date"
            value={formData.expense_date}
            onChange={(e) => setFormData({...formData, expense_date: e.target.value})}
          />
        </div>
        <div>
          <Label>Lieferant/Empfänger</Label>
          <Input
            value={formData.supplier}
            onChange={(e) => setFormData({...formData, supplier: e.target.value})}
            placeholder="Name des Lieferanten"
          />
        </div>
      </div>

      <div>
        <Label>Notizen</Label>
        <Textarea
          value={formData.notes}
          onChange={(e) => setFormData({...formData, notes: e.target.value})}
          rows={3}
          placeholder="Zusätzliche Informationen..."
        />
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Abbrechen
        </Button>
        <Button type="submit" className="bg-slate-800 hover:bg-slate-700">
          Ausgabe erfassen
        </Button>
      </div>
    </form>
  );
}