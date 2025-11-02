import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ExternalLink, CheckCircle } from "lucide-react";

export default function CompanyForm({ company, onSave }) {
  const [formData, setFormData] = useState(company || {
    name: "",
    app_name: "",
    address: "",
    phone: "",
    email: "",
    tax_number: "",
    logo_url: "",
    next_article_number: 1000,
    tax_exempt_19: false,
    storno_password: "",
    bank_account_holder: "",
    bank_iban: "",
    bank_bic: "",
    sumup_api_key: "",
    sumup_url: "",
    scanner_type: "camera",
    stock_images: []
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onSave(formData);
    setLoading(false);
    window.location.reload();
  };

  const testSumUpUrl = () => {
    if (formData.sumup_url) {
      window.open(formData.sumup_url, '_blank');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Firmenname *</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            required
          />
        </div>
         <div>
          <Label>App Name</Label>
          <Input
            value={formData.app_name}
            onChange={(e) => setFormData({...formData, app_name: e.target.value})}
            placeholder="Name für App-Header"
          />
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>E-Mail</Label>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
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

      <div>
        <Label>Adresse</Label>
        <Textarea
          value={formData.address}
          onChange={(e) => setFormData({...formData, address: e.target.value})}
          rows={3}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Steuernummer (optional)</Label>
          <Input
            value={formData.tax_number}
            onChange={(e) => setFormData({...formData, tax_number: e.target.value})}
            placeholder="DE123456789"
          />
        </div>
        <div>
          <Label>Nächste Artikelnummer</Label>
          <Input
            type="number"
            value={formData.next_article_number}
            onChange={(e) => setFormData({...formData, next_article_number: parseInt(e.target.value) || 0})}
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center space-x-3">
          <input
            type="checkbox"
            id="tax_exempt_19"
            checked={formData.tax_exempt_19 || false}
            onChange={(e) => setFormData({...formData, tax_exempt_19: e.target.checked})}
            className="rounded border-slate-300"
          />
          <Label htmlFor="tax_exempt_19" className="text-sm">
            Keine Ausweisung von Umsatzsteuer nach § 19 UStG (Kleinunternehmerregelung)
          </Label>
        </div>
      </div>
      
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Logo URL</Label>
          <Input
            value={formData.logo_url}
            onChange={(e) => setFormData({...formData, logo_url: e.target.value})}
            placeholder="https://..."
          />
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Sicherheitseinstellungen</h3>
        <div>
          <Label>Storno-Passwort *</Label>
          <Input
            type="password"
            value={formData.storno_password}
            onChange={(e) => setFormData({...formData, storno_password: e.target.value})}
            placeholder="Sicheres Passwort für Stornierungen"
          />
          <p className="text-xs text-slate-500 mt-1">Dieses Passwort wird benötigt, um Verkäufe zu stornieren</p>
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-2">💳 SumUp EC-Kartenzahlung Integration</h3>
        <p className="text-sm text-slate-600 mb-4">
          Verbinden Sie Ihre HandelsApp mit SumUp für schnelle und sichere Kartenzahlungen.
        </p>

        {/* SumUp Integration Status */}
        <div className="mb-6 p-4 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
          <div className="flex items-start gap-3">
            <div className="mt-1">
              {formData.sumup_url ? (
                <CheckCircle className="w-6 h-6 text-green-600" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-slate-300 flex items-center justify-center text-white text-xs font-bold">!</div>
              )}
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-blue-900 mb-2">
                {formData.sumup_url ? "✓ SumUp aktiviert" : "SumUp noch nicht konfiguriert"}
              </h4>
              {formData.sumup_url ? (
                <p className="text-sm text-blue-800">
                  SumUp ist aktiviert und wird in der Kasse angezeigt, wenn "Karte" als Zahlungsart gewählt wird.
                </p>
              ) : (
                <p className="text-sm text-blue-800">
                  Geben Sie unten Ihre SumUp URL ein, um die Integration zu aktivieren.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* SumUp Anleitung */}
        <div className="mb-4 p-4 rounded-lg bg-blue-50 border border-blue-200">
          <h4 className="font-bold text-blue-800 mb-3">📋 So richten Sie SumUp ein:</h4>
          <ol className="text-sm text-blue-700 space-y-2 list-decimal list-inside">
            <li>
              <strong>SumUp Account erstellen:</strong>{" "}
              <a href="https://sumup.de" target="_blank" className="underline">sumup.de</a> besuchen und registrieren
            </li>
            <li>
              <strong>SumUp Dashboard URL kopieren:</strong> Nach dem Login zu{" "}
              <a href="https://me.sumup.com/" target="_blank" className="underline">me.sumup.com</a> gehen
            </li>
            <li>
              <strong>URL hier eintragen:</strong> Die Dashboard-URL unten in das Feld "SumUp Login URL" einfügen
            </li>
            <li>
              <strong>Speichern:</strong> Formular speichern - SumUp ist dann in der Kasse verfügbar
            </li>
            <li>
              <strong>In der Kasse nutzen:</strong> Bei Kartenzahlung erscheint automatisch ein Button "SumUp Terminal öffnen"
            </li>
          </ol>
        </div>

        {/* SumUp URL Feld */}
        <div className="space-y-4">
          <div>
            <Label>SumUp Login URL *</Label>
            <div className="flex gap-2">
              <Input
                value={formData.sumup_url}
                onChange={(e) => setFormData({...formData, sumup_url: e.target.value})}
                placeholder="https://me.sumup.com/"
                className="flex-1"
              />
              {formData.sumup_url && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={testSumUpUrl}
                  title="SumUp in neuem Tab testen"
                >
                  <ExternalLink className="w-4 h-4" />
                </Button>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Standardmäßig: https://me.sumup.com/ - Wird in der Kasse in einem Popup geöffnet
            </p>
          </div>

          <div>
            <Label>SumUp API Key (optional)</Label>
            <Input
              type="password"
              value={formData.sumup_api_key}
              onChange={(e) => setFormData({...formData, sumup_api_key: e.target.value})}
              placeholder="sup_sk_..."
            />
            <p className="text-xs text-slate-500 mt-1">
              Nur für erweiterte Integrationen nötig - für Standard-Nutzung nicht erforderlich
            </p>
          </div>
        </div>

        {/* Workflow Erklärung */}
        <div className="mt-4 p-4 rounded-lg bg-green-50 border border-green-200">
          <h4 className="font-bold text-green-800 mb-2">✓ So funktioniert die Kartenzahlung in der Praxis:</h4>
          <ol className="text-sm text-green-700 space-y-2">
            <li>
              <strong>1. Artikel in Warenkorb:</strong> Kunde wählt Artikel in der Kasse aus
            </li>
            <li>
              <strong>2. Zahlungsart "Karte":</strong> Bei Zahlungsart wird "Karte" ausgewählt
            </li>
            <li>
              <strong>3. SumUp öffnen:</strong> Button "SumUp Terminal öffnen" erscheint automatisch
            </li>
            <li>
              <strong>4. Zahlung durchführen:</strong> SumUp Dashboard öffnet sich, Zahlung wird mit SumUp-Gerät durchgeführt
            </li>
            <li>
              <strong>5. Verkauf abschließen:</strong> Nach erfolgreicher Zahlung in SumUp, Verkauf in HandelsApp abschließen
            </li>
          </ol>
        </div>

        {/* Zusätzliche Hinweise */}
        <div className="mt-4 p-4 rounded-lg bg-amber-50 border border-amber-200">
          <h4 className="font-bold text-amber-800 text-sm mb-2">💡 Wichtige Hinweise:</h4>
          <ul className="text-xs text-amber-700 space-y-1 list-disc list-inside">
            <li>Die HandelsApp öffnet SumUp in einem Popup - Sie können zwischen beiden Apps wechseln</li>
            <li>SumUp verbindet sich per Bluetooth mit Ihrem Kartenlesegerät</li>
            <li>Stellen Sie sicher, dass Ihr SumUp-Gerät gekoppelt und verbunden ist</li>
            <li>Für automatische API-Integration kontaktieren Sie base44-Support</li>
          </ul>
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Geschäftskonto für Überweisungen</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label>Kontoinhaber</Label>
            <Input
              value={formData.bank_account_holder}
              onChange={(e) => setFormData({...formData, bank_account_holder: e.target.value})}
              placeholder="Firma GmbH"
            />
          </div>
          <div>
            <Label>IBAN</Label>
            <Input
              value={formData.bank_iban}
              onChange={(e) => setFormData({...formData, bank_iban: e.target.value})}
              placeholder="DE89 3704 0044 0532 0130 00"
            />
          </div>
          <div>
            <Label>BIC</Label>
            <Input
              value={formData.bank_bic}
              onChange={(e) => setFormData({...formData, bank_bic: e.target.value})}
              placeholder="COBADEFFXXX"
            />
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-3">
          Diese Kontodaten werden auf Rechnungen mit Zahlungsart "Überweisung" angezeigt
        </p>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={loading} className="bg-slate-800 hover:bg-slate-700">
          {loading ? 'Speichern...' : 'Speichern'}
        </Button>
      </div>
    </form>
  );
}