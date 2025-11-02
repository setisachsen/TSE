
import React, { useState, useEffect } from "react";
import { Delivery } from "@/api/entities";
import { Sale } from "@/api/entities";
import { Customer } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Truck, Plus, Edit, MapPin, TrendingUp, Navigation } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { format } from "date-fns";
import { de } from "date-fns/locale";

export default function Deliveries() {
  const [deliveries, setDeliveries] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingDelivery, setEditingDelivery] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDeliveries();
    loadCustomers();
  }, []);

  const loadDeliveries = async () => {
    setLoading(true);
    const data = await Delivery.list("-created_date");
    setDeliveries(data);
    setLoading(false);
  };

  const loadCustomers = async () => {
    const data = await Customer.list();
    setCustomers(data);
  };

  const handleEdit = (delivery) => {
    setEditingDelivery(delivery);
    setShowDialog(true);
  };

  const handleSave = async (deliveryData) => {
    // Lieferkosten berechnen
    // FIX: Changed 'baseContent' to 'baseCost' for consistency and correctness
    const baseCost = deliveryData.base_delivery_cost || 20;
    const kmCost = (deliveryData.distance_km || 0) * (deliveryData.cost_per_km || 1.5);
    const floorCost = (deliveryData.floors || 0) * (deliveryData.cost_per_floor || 10);
    const totalCost = baseCost + kmCost + floorCost;

    const dataToSave = {
      ...deliveryData,
      total_delivery_cost: totalCost,
      delivery_number: deliveryData.delivery_number || `L${Date.now()}`
    };

    if (editingDelivery) {
      await Delivery.update(editingDelivery.id, dataToSave);
    } else {
      const newDelivery = await Delivery.create(dataToSave);
      
      // Tracking-Link generieren
      const trackingUrl = `${window.location.origin}/customer-tracking?tracking=${newDelivery.delivery_number}`;
      
      alert(`Lieferung erstellt!\n\nTracking-Link für Kunden:\n${trackingUrl}\n\nSenden Sie diesen Link per SMS oder E-Mail an den Kunden.`);
    }
    setShowDialog(false);
    setEditingDelivery(null);
    loadDeliveries();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'in_transit': return 'bg-blue-100 text-blue-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Lieferungen</h1>
          <p className="text-slate-600 mt-1">Verwalten Sie Lieferungen mit Etagen- und Kilometerberechnung</p>
        </div>
        <Button 
          onClick={() => setShowDialog(true)}
          className="bg-slate-800 hover:bg-slate-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Neue Lieferung
        </Button>
      </div>

      <div className="grid gap-6">
        {loading ? (
          <div className="text-center py-12">
            <Truck className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600">Lade Lieferungen...</p>
          </div>
        ) : deliveries.length === 0 ? (
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="text-center py-12">
              <Truck className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                Keine Lieferungen vorhanden
              </h3>
              <p className="text-slate-600 mb-4">
                Fügen Sie Ihre erste Lieferung hinzu.
              </p>
              <Button onClick={() => setShowDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Lieferung hinzufügen
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {deliveries.map((delivery) => (
              <Card key={delivery.id} className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg font-bold text-slate-900">
                        {delivery.customer_name}
                      </CardTitle>
                      <p className="text-sm text-slate-600 mt-1">#{delivery.delivery_number}</p>
                    </div>
                    <Badge className={getStatusColor(delivery.status)}>
                      {delivery.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                    <span className="text-slate-700">{delivery.delivery_address}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-slate-600">Entfernung</p>
                      <p className="font-semibold">{delivery.distance_km} km</p>
                    </div>
                    <div>
                      <p className="text-slate-600">Etagen</p>
                      <p className="font-semibold">{delivery.floors || 0} St.</p>
                    </div>
                    <div>
                      <p className="text-slate-600">Lieferkosten</p>
                      <p className="font-semibold text-green-600">€{delivery.total_delivery_cost?.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-slate-600">Lieferdatum</p>
                      <p className="font-semibold">
                        {delivery.delivery_date ? format(new Date(delivery.delivery_date), 'dd.MM.yy', { locale: de }) : '-'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 pt-4 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(delivery)}
                      className="flex-1"
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Bearbeiten
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(`/delivery-tracking?id=${delivery.id}`, '_blank')}
                      className="flex-1"
                    >
                      <Navigation className="w-4 h-4 mr-1" />
                      GPS
                    </Button>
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
            <DialogTitle>
              {editingDelivery ? 'Lieferung bearbeiten' : 'Neue Lieferung'}
            </DialogTitle>
          </DialogHeader>
          <DeliveryForm
            delivery={editingDelivery}
            customers={customers}
            onSave={handleSave}
            onCancel={() => {
              setShowDialog(false);
              setEditingDelivery(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DeliveryForm({ delivery, customers, onSave, onCancel }) {
  const [formData, setFormData] = useState(delivery || {
    customer_name: "",
    customer_id: "",
    delivery_address: "",
    distance_km: 0,
    floors: 0,
    base_delivery_cost: 20,
    cost_per_km: 1.5,
    cost_per_floor: 10,
    delivery_date: new Date().toISOString().split('T')[0],
    delivery_time: "",
    status: "pending",
    notes: ""
  });

  const calculateTotal = () => {
    const base = formData.base_delivery_cost || 20;
    const km = (formData.distance_km || 0) * (formData.cost_per_km || 1.5);
    const floors = (formData.floors || 0) * (formData.cost_per_floor || 10);
    return base + km + floors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Kunde wählen</Label>
          <Select 
            value={formData.customer_id} 
            onValueChange={(value) => {
              const customer = customers.find(c => c.id === value);
              setFormData({
                ...formData, 
                customer_id: value,
                customer_name: customer?.name || "",
                delivery_address: customer?.address || formData.delivery_address
              });
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Kunde auswählen" />
            </SelectTrigger>
            <SelectContent>
              {customers.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Kundenname *</Label>
          <Input
            value={formData.customer_name}
            onChange={(e) => setFormData({...formData, customer_name: e.target.value})}
            required
          />
        </div>
      </div>

      <div>
        <Label>Lieferadresse *</Label>
        <Textarea
          value={formData.delivery_address}
          onChange={(e) => setFormData({...formData, delivery_address: e.target.value})}
          required
          rows={2}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Entfernung (km)</Label>
          <Input
            type="number"
            step="0.1"
            value={formData.distance_km}
            onChange={(e) => setFormData({...formData, distance_km: parseFloat(e.target.value) || 0})}
          />
        </div>
        <div>
          <Label>Anzahl Etagen</Label>
          <Input
            type="number"
            value={formData.floors}
            onChange={(e) => setFormData({...formData, floors: parseInt(e.target.value) || 0})}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div>
          <Label>Basis-Lieferkosten (€)</Label>
          <Input
            type="number"
            step="0.01"
            value={formData.base_delivery_cost}
            onChange={(e) => setFormData({...formData, base_delivery_cost: parseFloat(e.target.value) || 20})}
          />
        </div>
        <div>
          <Label>Kosten pro km (€)</Label>
          <Input
            type="number"
            step="0.01"
            value={formData.cost_per_km}
            onChange={(e) => setFormData({...formData, cost_per_km: parseFloat(e.target.value) || 1.5})}
          />
        </div>
        <div>
          <Label>Kosten pro Etage (€)</Label>
          <Input
            type="number"
            step="0.01"
            value={formData.cost_per_floor}
            onChange={(e) => setFormData({...formData, cost_per_floor: parseFloat(e.target.value) || 10})}
          />
        </div>
      </div>

      <div className="p-4 rounded-lg bg-green-50 border border-green-200">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-green-900">Gesamte Lieferkosten:</span>
          <span className="text-2xl font-bold text-green-600">€{calculateTotal().toFixed(2)}</span>
        </div>
        <p className="text-xs text-green-700 mt-1">
          Basis: €{formData.base_delivery_cost} + 
          {formData.distance_km}km × €{formData.cost_per_km} + 
          {formData.floors} Etagen × €{formData.cost_per_floor}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Lieferdatum</Label>
          <Input
            type="date"
            value={formData.delivery_date}
            onChange={(e) => setFormData({...formData, delivery_date: e.target.value})}
          />
        </div>
        <div>
          <Label>Lieferzeit</Label>
          <Input
            type="time"
            value={formData.delivery_time}
            onChange={(e) => setFormData({...formData, delivery_time: e.target.value})}
          />
        </div>
      </div>

      <div>
        <Label>Status</Label>
        <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value})}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Ausstehend</SelectItem>
            <SelectItem value="in_transit">Unterwegs</SelectItem>
            <SelectItem value="delivered">Zugestellt</SelectItem>
            <SelectItem value="cancelled">Abgebrochen</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label>Notizen</Label>
        <Textarea
          value={formData.notes}
          onChange={(e) => setFormData({...formData, notes: e.target.value})}
          rows={3}
        />
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Abbrechen
        </Button>
        <Button type="submit" className="bg-slate-800 hover:bg-slate-700">
          {delivery ? 'Aktualisieren' : 'Erstellen'}
        </Button>
      </div>
    </form>
  );
}
