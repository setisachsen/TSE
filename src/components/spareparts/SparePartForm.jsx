import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SparePartForm({ sparePart, onSave, onCancel }) {
  const [company, setCompany] = useState(null);
  const [nextPartNumber, setNextPartNumber] = useState(1);
  
  const generatePartNumber = (num) => `ET-${String(num).padStart(5, '0')}`;
  
  const [formData, setFormData] = useState(sparePart || {
    part_number: generatePartNumber(1),
    name: "",
    description: "",
    compatible_with: "",
    category: "",
    purchase_price: 0,
    sale_price: 0,
    quantity: 0,
    min_quantity: 5,
    location: "",
    supplier: "",
    supplier_part_number: "",
    status: "available"
  });

  useEffect(() => {
    const loadCompany = async () => {
      const companies = await base44.entities.Company.list();
      if (companies.length > 0) {
        setCompany(companies[0]);
        const nextNum = companies[0].next_spare_part_number || 1;
        setNextPartNumber(nextNum);
        if (!sparePart) {
          setFormData(prev => ({
            ...prev,
            part_number: generatePartNumber(nextNum)
          }));
        }
      }
    };
    loadCompany();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Update status based on quantity
    let status = 'available';
    if (formData.quantity === 0) {
      status = 'out_of_stock';
    } else if (formData.quantity <= formData.min_quantity) {
      status = 'low_stock';
    }
    
    const dataToSave = { ...formData, status };
    
    await onSave(dataToSave);
    
    // Update next part number if creating new
    if (!sparePart && company) {
      await base44.entities.Company.update(company.id, {
        next_spare_part_number: nextPartNumber + 1
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Ersatzteilnummer *</Label>
          <Input
            value={formData.part_number}
            onChange={(e) => setFormData({...formData, part_number: e.target.value})}
            required
            placeholder="ET-00001"
          />
          <p className="text-xs text-slate-500 mt-1">Format: ET-xxxxx</p>
        </div>
        <div>
          <Label>Bezeichnung *</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            required
            placeholder="z.B. Heizstab 2000W"
          />
        </div>
      </div>

      <div>
        <Label>Beschreibung</Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          rows={2}
          placeholder="Detaillierte Beschreibung des Ersatzteils..."
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Kompatibel mit</Label>
          <Input
            value={formData.compatible_with}
            onChange={(e) => setFormData({...formData, compatible_with: e.target.value})}
            placeholder="z.B. Bosch WAE123, Siemens WM14..."
          />
          <p className="text-xs text-slate-500 mt-1">Gerätetypen/Modellnummern</p>
        </div>
        <div>
          <Label>Kategorie</Label>
          <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Kategorie wählen" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Motor">Motor</SelectItem>
              <SelectItem value="Pumpe">Pumpe</SelectItem>
              <SelectItem value="Heizung">Heizung</SelectItem>
              <SelectItem value="Thermostat">Thermostat</SelectItem>
              <SelectItem value="Dichtung">Dichtung</SelectItem>
              <SelectItem value="Filter">Filter</SelectItem>
              <SelectItem value="Schlauch">Schlauch</SelectItem>
              <SelectItem value="Kabel">Kabel</SelectItem>
              <SelectItem value="Steuerung">Steuerung</SelectItem>
              <SelectItem value="Tür/Deckel">Tür/Deckel</SelectItem>
              <SelectItem value="Korb/Schublade">Korb/Schublade</SelectItem>
              <SelectItem value="Lampe/Beleuchtung">Lampe/Beleuchtung</SelectItem>
              <SelectItem value="Sonstiges">Sonstiges</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div>
          <Label>Einkaufspreis (€)</Label>
          <Input
            type="number"
            step="0.01"
            value={formData.purchase_price}
            onChange={(e) => setFormData({...formData, purchase_price: parseFloat(e.target.value) || 0})}
          />
        </div>
        <div>
          <Label>Verkaufspreis (€)</Label>
          <Input
            type="number"
            step="0.01"
            value={formData.sale_price}
            onChange={(e) => setFormData({...formData, sale_price: parseFloat(e.target.value) || 0})}
          />
        </div>
        <div>
          <Label>Lagerort</Label>
          <Input
            value={formData.location}
            onChange={(e) => setFormData({...formData, location: e.target.value})}
            placeholder="z.B. Regal A3"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Bestand (Stück) *</Label>
          <Input
            type="number"
            value={formData.quantity}
            onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
            required
          />
        </div>
        <div>
          <Label>Mindestbestand</Label>
          <Input
            type="number"
            value={formData.min_quantity}
            onChange={(e) => setFormData({...formData, min_quantity: parseInt(e.target.value) || 5})}
          />
          <p className="text-xs text-slate-500 mt-1">Warnung bei Unterschreitung</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Lieferant</Label>
          <Input
            value={formData.supplier}
            onChange={(e) => setFormData({...formData, supplier: e.target.value})}
            placeholder="Name des Lieferanten"
          />
        </div>
        <div>
          <Label>Lieferanten-Artikelnummer</Label>
          <Input
            value={formData.supplier_part_number}
            onChange={(e) => setFormData({...formData, supplier_part_number: e.target.value})}
            placeholder="Original-Teilenummer"
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Abbrechen
        </Button>
        <Button type="submit" className="bg-slate-800 hover:bg-slate-700">
          {sparePart ? 'Aktualisieren' : 'Ersatzteil erstellen'}
        </Button>
      </div>
    </form>
  );
}