
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function EmployeeForm({ employee, onSave, onCancel }) {
  const [formData, setFormData] = useState(employee || {
    employee_number: `MA${Date.now()}`,
    name: "",
    username: "",
    password_hash: "",
    title: "",
    email: "",
    phone: "",
    role: "employee",
    active: true,
    hire_date: new Date().toISOString().split('T')[0],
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
          <Label>Name *</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            required
          />
        </div>
        <div>
          <Label>Mitarbeiternummer</Label>
          <Input
            value={formData.employee_number}
            onChange={(e) => setFormData({...formData, employee_number: e.target.value})}
            disabled
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Benutzername *</Label>
          <Input
            value={formData.username}
            onChange={(e) => setFormData({...formData, username: e.target.value})}
            required
            placeholder="z.B. m.mueller"
          />
        </div>
        <div>
          <Label>Passwort {employee ? '(leer lassen für keine Änderung)' : '*'}</Label>
          <Input
            type="password"
            value={formData.password_hash}
            onChange={(e) => setFormData({...formData, password_hash: e.target.value})}
            required={!employee}
            placeholder="Sicheres Passwort"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Position/Titel</Label>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
            placeholder="z.B. Verkäufer, Filialleiter"
          />
        </div>
        <div>
          <Label>Rolle</Label>
          <Select value={formData.role} onValueChange={(value) => setFormData({...formData, role: value})}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">Administrator</SelectItem>
              <SelectItem value="manager">Manager</SelectItem>
              <SelectItem value="cashier">Kassierer</SelectItem>
              <SelectItem value="employee">Mitarbeiter</SelectItem>
              <SelectItem value="fahrer">Fahrer</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>E-Mail *</Label>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            required
          />
        </div>
        <div>
          <Label>Telefon</Label>
          <Input
            value={formData.phone}
            onChange={(e) => setFormData({...formData, phone: e.target.value})}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Einstellungsdatum</Label>
          <Input
            type="date"
            value={formData.hire_date}
            onChange={(e) => setFormData({...formData, hire_date: e.target.value})}
          />
        </div>
        <div className="flex items-center space-x-3 pt-8">
          <input
            type="checkbox"
            id="active"
            checked={formData.active}
            onChange={(e) => setFormData({...formData, active: e.target.checked})}
            className="rounded border-slate-300"
          />
          <Label htmlFor="active">Aktiver Mitarbeiter</Label>
        </div>
      </div>

      <div>
        <Label>Notizen</Label>
        <Textarea
          value={formData.notes}
          onChange={(e) => setFormData({...formData, notes: e.target.value})}
          rows={3}
        />
      </div>

      <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
        <h4 className="font-bold text-amber-800 text-sm">⚠️ Sicherheitshinweis</h4>
        <p className="text-xs text-amber-700 mt-1">
          Die Passwörter werden im System gespeichert. Verwenden Sie starke Passwörter und teilen Sie diese nicht mit unbefugten Personen.
        </p>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Abbrechen
        </Button>
        <Button type="submit" className="bg-slate-800 hover:bg-slate-700">
          {employee ? 'Aktualisieren' : 'Erstellen'}
        </Button>
      </div>
    </form>
  );
}
