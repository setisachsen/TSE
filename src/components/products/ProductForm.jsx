
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from "@/components/ui/select";

export default function ProductForm({ product, onSave, onCancel }) {
  // Fünfstellige Artikelnummer generieren
  const generateArticleNumber = () => String(Date.now()).slice(-5).padStart(5, '0');
  
  const [formData, setFormData] = useState(product || {
    article_number: generateArticleNumber(),
    name: "",
    description: "",
    serial_number: "",
    fd_number: "",
    purchase_price: 0,
    sale_price: 0,
    quantity: 1,
    category: "",
    installation_type: "Keine",
    supplier: "",
    status: "available",
    qr_code: generateArticleNumber()
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Artikelnummer (5-stellig, änderbar)</Label>
          <Input
            value={formData.article_number}
            onChange={(e) => {
              // Nur Zahlen erlauben und auf 5 Stellen begrenzen
              const value = e.target.value.replace(/\D/g, '').slice(0, 5);
              setFormData({...formData, article_number: value.padStart(5, '0'), qr_code: value.padStart(5, '0')});
            }}
            required
            placeholder="00492"
            maxLength={5}
          />
          <p className="text-xs text-slate-500 mt-1">Z.B. 00492 (immer 5-stellig, kann geändert werden)</p>
        </div>
        <div>
          <Label>Artikelname</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            required
          />
        </div>
      </div>

      <div>
        <Label>Beschreibung</Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          rows={3}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Seriennummer (optional)</Label>
          <Input
            value={formData.serial_number}
            onChange={(e) => setFormData({...formData, serial_number: e.target.value})}
            placeholder="z.B. SN123456789"
          />
          <p className="text-xs text-slate-500 mt-1">Seriennummer des Herstellers</p>
        </div>
        <div>
          <Label>FD-Nummer (optional)</Label>
          <Input
            value={formData.fd_number}
            onChange={(e) => setFormData({...formData, fd_number: e.target.value})}
            placeholder="z.B. FD20230815"
          />
          <p className="text-xs text-slate-500 mt-1">FD-Nummer zur Bestimmung des Baujahrs</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div>
          <Label>Einkaufspreis (€)</Label>
          <Input
            type="number"
            step="0.01"
            value={formData.purchase_price}
            onChange={(e) => setFormData({...formData, purchase_price: parseFloat(e.target.value)})}
          />
        </div>
        <div>
          <Label>Verkaufspreis (€)</Label>
          <Input
            type="number"
            step="0.01"
            value={formData.sale_price}
            onChange={(e) => setFormData({...formData, sale_price: parseFloat(e.target.value)})}
          />
        </div>
        <div>
          <Label>Bestand</Label>
          <Input
            type="number"
            value={formData.quantity}
            onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value)})}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div>
          <Label>Kategorie</Label>
          <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Kategorie wählen" />
            </SelectTrigger>
            <SelectContent>
                <SelectGroup>
                    <SelectLabel>Haushaltsgeräte</SelectLabel>
                    <SelectItem value="WMFL">WMFL - Waschmaschine Frontlader</SelectItem>
                    <SelectItem value="WMTL">WMTL - Waschmaschine Toplader</SelectItem>
                    <SelectItem value="EBH">EBH - Einbauherd</SelectItem>
                    <SelectItem value="SH">SH - Standherd</SelectItem>
                    <SelectItem value="GSP">GSP - Geschirrspüler</SelectItem>
                    <SelectItem value="MW">MW - Mikrowelle</SelectItem>
                    <SelectItem value="KGF">KGF - Kühlgefrierkombination</SelectItem>
                    <SelectItem value="KS">KS - Kühlschrank</SelectItem>
                    <SelectItem value="GFS">GFS - Gefrierschrank</SelectItem>
                    <SelectItem value="GH">GH - Gasherd</SelectItem>
                    <SelectItem value="GFT">GFT - Gefriertruhe</SelectItem>
                </SelectGroup>
                <SelectGroup>
                    <SelectLabel>Weitere Kategorien</SelectLabel>
                    <SelectItem value="elektronik">Elektronik</SelectItem>
                    <SelectItem value="schmuck">Schmuck</SelectItem>
                    <SelectItem value="uhren">Uhren</SelectItem>
                    <SelectItem value="werkzeug">Werkzeug</SelectItem>
                    <SelectItem value="musik">Musikinstrumente</SelectItem>
                    <SelectItem value="sport">Sport & Freizeit</SelectItem>
                    <SelectItem value="haushalt">Haushalt</SelectItem>
                    <SelectItem value="kleidung">Kleidung</SelectItem>
                    <SelectItem value="buecher">Bücher & Medien</SelectItem>
                    <SelectItem value="antik">Antiquitäten</SelectItem>
                    <SelectItem value="moebel">Möbel</SelectItem>
                    <SelectItem value="spielzeug">Spielzeug</SelectItem>
                    <SelectItem value="garten">Garten</SelectItem>
                    <SelectItem value="auto">Auto & Motorrad</SelectItem>
                    <SelectItem value="kunst">Kunst & Sammeln</SelectItem>
                    <SelectItem value="sonstiges">Sonstiges</SelectItem>
                </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Einbau-Art</Label>
          <Select value={formData.installation_type} onValueChange={(value) => setFormData({...formData, installation_type: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Einbau-Art wählen" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="Einbau">Einbau</SelectItem>
                <SelectItem value="Unterbau">Unterbau</SelectItem>
                <SelectItem value="Freistehend">Freistehend</SelectItem>
                <SelectItem value="Keine">Keine / Sonstiges</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Lieferant/Ankauf von</Label>
          <Input
            value={formData.supplier}
            onChange={(e) => setFormData({...formData, supplier: e.target.value})}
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
            <SelectItem value="available">Verfügbar</SelectItem>
            <SelectItem value="sold">Verkauft</SelectItem>
            <SelectItem value="reserved">Reserviert</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Abbrechen
        </Button>
        <Button type="submit" className="bg-slate-800 hover:bg-slate-700">
          {product ? 'Aktualisieren' : 'Erstellen'}
        </Button>
      </div>
    </form>
  );
}
