import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function UserForm({ user, onSave }) {
  const [formData, setFormData] = useState({
    full_name: user.full_name || "",
    title: user.title || ""
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onSave(formData);
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Voller Name</Label>
          <Input
            value={formData.full_name}
            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            required
          />
        </div>
        <div>
          <Label>Jobbezeichnung / Rolle</Label>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="z.B. Verkäufer, Geschäftsführer"
          />
        </div>
      </div>
       <div>
          <Label>E-Mail</Label>
          <Input
            value={user.email}
            disabled
            className="bg-slate-100"
          />
        </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={loading} className="bg-slate-800 hover:bg-slate-700">
          {loading ? 'Speichern...' : 'Profil speichern'}
        </Button>
      </div>
    </form>
  );
}