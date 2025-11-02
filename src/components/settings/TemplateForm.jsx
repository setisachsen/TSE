import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function TemplateForm({ company, onSave }) {
  const [formData, setFormData] = useState({
    invoice_template: company.invoice_template || "",
    purchase_template: company.purchase_template || "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onSave({ ...company, ...formData });
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <Label>Rechnungsvorlage</Label>
        <Textarea
          value={formData.invoice_template}
          onChange={(e) => setFormData({...formData, invoice_template: e.target.value})}
          rows={6}
          placeholder="Standard-Text für Verkaufsrechnungen, z.B. Zahlungsbedingungen, Fußzeile..."
        />
      </div>

      <div>
        <Label>Ankaufs-Beleg Vorlage</Label>
        <Textarea
          value={formData.purchase_template}
          onChange={(e) => setFormData({...formData, purchase_template: e.target.value})}
          rows={6}
          placeholder="Standard-Text für Ankaufs-Belege, z.B. rechtliche Hinweise, Bestätigungen..."
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={loading} className="bg-slate-800 hover:bg-slate-700">
          {loading ? 'Speichern...' : 'Vorlagen speichern'}
        </Button>
      </div>
    </form>
  );
}