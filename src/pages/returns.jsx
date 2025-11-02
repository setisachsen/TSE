import React, { useState, useEffect } from "react";
import { Return } from "@/api/entities";
import { Sale } from "@/api/entities";
import { Product } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { RotateCcw, Plus, AlertTriangle, Wrench, Trash2, ShoppingCart } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { format } from "date-fns";
import { de } from "date-fns/locale";

export default function Returns() {
  const [returns, setReturns] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReturns();
  }, []);

  const loadReturns = async () => {
    setLoading(true);
    const data = await Return.list("-created_date");
    setReturns(data);
    setLoading(false);
  };

  const handleSave = async (returnData) => {
    await Return.create({
      ...returnData,
      return_number: `R${Date.now()}`,
      return_date: new Date().toISOString().split('T')[0],
      status: "pending"
    });
    
    setShowDialog(false);
    loadReturns();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processed': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'dispose': return <Trash2 className="w-4 h-4" />;
      case 'repair': return <Wrench className="w-4 h-4" />;
      case 'resell': return <ShoppingCart className="w-4 h-4" />;
      default: return null;
    }
  };

  return (
    <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Rücknahmen & Defekte</h1>
          <p className="text-slate-600 mt-1">Artikel-Rücknahmen verwalten und bearbeiten</p>
        </div>
        <Button 
          onClick={() => setShowDialog(true)}
          className="bg-slate-800 hover:bg-slate-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Neue Rücknahme
        </Button>
      </div>

      <div className="grid gap-6">
        {loading ? (
          <div className="text-center py-12">
            <RotateCcw className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600">Lade Rücknahmen...</p>
          </div>
        ) : returns.length === 0 ? (
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="text-center py-12">
              <RotateCcw className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                Keine Rücknahmen vorhanden
              </h3>
              <p className="text-slate-600 mb-4">
                Erfassen Sie defekte oder zurückgegebene Artikel.
              </p>
              <Button onClick={() => setShowDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Rücknahme erfassen
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {returns.map((returnItem) => (
              <Card key={returnItem.id} className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg font-bold text-slate-900">
                        {returnItem.product_name}
                      </CardTitle>
                      <p className="text-sm text-slate-600 mt-1">#{returnItem.return_number}</p>
                      {returnItem.article_number && (
                        <p className="text-xs text-slate-500">Art.-Nr: {returnItem.article_number}</p>
                      )}
                    </div>
                    <Badge className={getStatusColor(returnItem.status)}>
                      {returnItem.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 text-sm">
                    <AlertTriangle className="w-4 h-4 text-orange-500" />
                    <span className="font-semibold">
                      {returnItem.reason === 'defect' && 'Defekt'}
                      {returnItem.reason === 'wrong_item' && 'Falscher Artikel'}
                      {returnItem.reason === 'customer_request' && 'Kundenanfrage'}
                      {returnItem.reason === 'other' && 'Sonstiges'}
                    </span>
                  </div>

                  {returnItem.defect_description && (
                    <div className="text-sm text-slate-700 bg-slate-50 p-3 rounded">
                      {returnItem.defect_description}
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-sm">
                    {getActionIcon(returnItem.action)}
                    <span className="font-semibold">
                      {returnItem.action === 'dispose' && 'Entsorgen'}
                      {returnItem.action === 'repair' && 'Reparieren'}
                      {returnItem.action === 'resell' && 'Wieder verkaufen'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {returnItem.customer_name && (
                      <div>
                        <p className="text-slate-600">Kunde</p>
                        <p className="font-semibold">{returnItem.customer_name}</p>
                      </div>
                    )}
                    {returnItem.refund_amount && (
                      <div>
                        <p className="text-slate-600">Erstattung</p>
                        <p className="font-semibold text-red-600">€{returnItem.refund_amount.toFixed(2)}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-slate-600">Datum</p>
                      <p className="font-semibold">
                        {format(new Date(returnItem.created_date), 'dd.MM.yy', { locale: de })}
                      </p>
                    </div>
                    {returnItem.repair_cost && (
                      <div>
                        <p className="text-slate-600">Reparatur</p>
                        <p className="font-semibold text-orange-600">€{returnItem.repair_cost.toFixed(2)}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Neue Rücknahme erfassen</DialogTitle>
          </DialogHeader>
          <ReturnForm
            onSave={handleSave}
            onCancel={() => setShowDialog(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ReturnForm({ onSave, onCancel }) {
  const [formData, setFormData] = useState({
    product_name: "",
    article_number: "",
    customer_name: "",
    reason: "defect",
    defect_description: "",
    action: "repair",
    refund_amount: 0,
    refund_method: "cash",
    repair_cost: 0,
    new_sale_price: 0,
    notes: ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Artikelname *</Label>
          <Input
            value={formData.product_name}
            onChange={(e) => setFormData({...formData, product_name: e.target.value})}
            required
          />
        </div>
        <div>
          <Label>Artikelnummer</Label>
          <Input
            value={formData.article_number}
            onChange={(e) => setFormData({...formData, article_number: e.target.value})}
            placeholder="01234"
          />
        </div>
      </div>

      <div>
        <Label>Kundenname</Label>
        <Input
          value={formData.customer_name}
          onChange={(e) => setFormData({...formData, customer_name: e.target.value})}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Grund der Rücknahme *</Label>
          <Select value={formData.reason} onValueChange={(value) => setFormData({...formData, reason: value})}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="defect">Defekt</SelectItem>
              <SelectItem value="wrong_item">Falscher Artikel</SelectItem>
              <SelectItem value="customer_request">Kundenanfrage</SelectItem>
              <SelectItem value="other">Sonstiges</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Maßnahme *</Label>
          <Select value={formData.action} onValueChange={(value) => setFormData({...formData, action: value})}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dispose">Entsorgen</SelectItem>
              <SelectItem value="repair">Reparieren</SelectItem>
              <SelectItem value="resell">Wieder verkaufen</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label>Beschreibung des Defekts / Details</Label>
        <Textarea
          value={formData.defect_description}
          onChange={(e) => setFormData({...formData, defect_description: e.target.value})}
          rows={3}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Rückerstattungsbetrag (€)</Label>
          <Input
            type="number"
            step="0.01"
            value={formData.refund_amount}
            onChange={(e) => setFormData({...formData, refund_amount: parseFloat(e.target.value) || 0})}
          />
        </div>
        <div>
          <Label>Rückerstattungsmethode</Label>
          <Select value={formData.refund_method} onValueChange={(value) => setFormData({...formData, refund_method: value})}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cash">Bar</SelectItem>
              <SelectItem value="card">Karte</SelectItem>
              <SelectItem value="transfer">Überweisung</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {formData.action === 'repair' && (
        <div className="grid md:grid-cols-2 gap-4 p-4 bg-amber-50 rounded-lg border border-amber-200">
          <div>
            <Label>Reparaturkosten (€)</Label>
            <Input
              type="number"
              step="0.01"
              value={formData.repair_cost}
              onChange={(e) => setFormData({...formData, repair_cost: parseFloat(e.target.value) || 0})}
            />
          </div>
          <div>
            <Label>Neuer Verkaufspreis (€)</Label>
            <Input
              type="number"
              step="0.01"
              value={formData.new_sale_price}
              onChange={(e) => setFormData({...formData, new_sale_price: parseFloat(e.target.value) || 0})}
            />
          </div>
        </div>
      )}

      <div>
        <Label>Notizen</Label>
        <Textarea
          value={formData.notes}
          onChange={(e) => setFormData({...formData, notes: e.target.value})}
          rows={2}
        />
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Abbrechen
        </Button>
        <Button type="submit" className="bg-slate-800 hover:bg-slate-700">
          Rücknahme erfassen
        </Button>
      </div>
    </form>
  );
}