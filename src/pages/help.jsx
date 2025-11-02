
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  HelpCircle, ShoppingCart, ShoppingBag, Package, Users,
  Truck, RotateCcw, QrCode, Settings, TrendingDown, FileText, Server, Database, Shield
} from "lucide-react";

export default function Help() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="p-4 md:p-6 space-y-4 md:space-y-6 max-w-5xl mx-auto">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Hilfe & Anleitungen</h1>
          <p className="text-slate-600 mt-1 text-sm md:text-base">Alles was Sie über die HandelsApp wissen müssen</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow">
            <CardHeader>
              <ShoppingCart className="w-8 h-8 text-green-600 mb-2" />
              <CardTitle className="text-lg">Verkaufen</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                Artikel scannen, Services hinzufügen und TSE-konforme Verkäufe durchführen.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow">
            <CardHeader>
              <ShoppingBag className="w-8 h-8 text-blue-600 mb-2" />
              <CardTitle className="text-lg">Ankaufen</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                Waren einkaufen, Lieferanten verwalten und automatisch Artikel ins Inventar aufnehmen.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow">
            <CardHeader>
              <Truck className="w-8 h-8 text-purple-600 mb-2" />
              <CardTitle className="text-lg">Lieferungen</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                GPS-Tracking, Etagen- und Kilometerberechnung für präzise Lieferkosten.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="border-0 shadow-sm bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="w-6 h-6" />
              Häufig gestellte Fragen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger className="text-left">Wie verkaufe ich einen Artikel?</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm">
                    <p><strong>1.</strong> Gehen Sie zu "Artikel Verkaufen"</p>
                    <p><strong>2.</strong> Suchen Sie den Artikel oder scannen Sie den QR-Code mit dem Scanner</p>
                    <p><strong>3.</strong> Artikel wird in den Warenkorb gelegt</p>
                    <p><strong>4.</strong> Optional: Kunde auswählen, Services hinzufügen, Lieferung erstellen</p>
                    <p><strong>5.</strong> Zahlungsart wählen (Bar, Karte, Überweisung)</p>
                    <p><strong>6.</strong> "Verkauf abschließen" klicken</p>
                    <p><strong>7.</strong> Beleg wird automatisch TSE-konform protokolliert und kann gedruckt werden</p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2">
                <AccordionTrigger className="text-left">Wie funktioniert die 5-stellige Artikelnummer?</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm">
                    <p>Jeder Artikel erhält automatisch eine 5-stellige Nummer mit führenden Nullen (z.B. 00492).</p>
                    <p><strong>Beim Ankauf:</strong> System vergibt automatisch die nächste Nummer</p>
                    <p><strong>Manuell änderbar:</strong> Sie können die Nummer in der Artikel-Verwaltung anpassen</p>
                    <p><strong>QR-Code:</strong> Die Nummer wird automatisch als QR-Code gespeichert</p>
                    <p><strong>Wichtig:</strong> Immer nur Zahlen verwenden, keine Buchstaben</p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-3">
                <AccordionTrigger className="text-left">Wie kaufe ich Waren an?</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm">
                    <p><strong>1.</strong> "Artikel Ankaufen" öffnen</p>
                    <p><strong>2.</strong> Lieferanten auswählen oder neu anlegen (Name, Kontakt, optional Ausweis)</p>
                    <p><strong>3.</strong> "Artikel hinzufügen" - pro Artikel: Name, Beschreibung, Menge, Preis</p>
                    <p><strong>4.</strong> System generiert automatisch 5-stellige Artikelnummern</p>
                    <p><strong>5.</strong> Zahlungsart und Notizen hinzufügen</p>
                    <p><strong>6.</strong> "Ankauf abschließen" - Artikel werden automatisch ins Inventar aufgenommen</p>
                    <p><strong>7.</strong> Ankaufsbeleg kann als A4 mit Unterschriftsfeld gedruckt werden</p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-4">
                <AccordionTrigger className="text-left">Wie erstelle ich eine Lieferung?</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm">
                    <p><strong>Option 1 - Beim Verkauf:</strong></p>
                    <p>• Beim Verkauf Checkbox "Lieferung hinzufügen" aktivieren</p>
                    <p>• Lieferadresse, Entfernung (km) und Etagen eingeben</p>
                    <p>• Basis-Kosten, Kosten pro km und Kosten pro Etage anpassen</p>
                    <p>• System berechnet automatisch: Basis + (km × €/km) + (Etagen × €/Etage)</p>

                    <p className="pt-2"><strong>Option 2 - Nachträglich:</strong></p>
                    <p>• Unter "Lieferungen" → "Neue Lieferung"</p>
                    <p>• Kunde und Lieferdaten eingeben</p>

                    <p className="pt-2"><strong>GPS-Tracking für Fahrer:</strong></p>
                    <p>• Fahrer öffnet Tracking-Link auf Smartphone</p>
                    <p>• "GPS-Tracking starten" klicken</p>
                    <p>• Position wird automatisch an Kunde und Zentrale gesendet</p>
                    <p>• Bei Ankunft "Als zugestellt markieren"</p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-5">
                <AccordionTrigger className="text-left">Wie funktionieren Geräte-Kategorien?</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm">
                    <p><strong>Geräte-Abkürzungen:</strong></p>
                    <ul className="space-y-1 ml-4 list-disc">
                      <li>• <strong>WMFL</strong> - Waschmaschine Frontlader</li>
                      <li>• <strong>WMTL</strong> - Waschmaschine Toplader</li>
                      <li>• <strong>EBH</strong> - Einbauherd</li>
                      <li>• <strong>SH</strong> - Standherd</li>
                      <li>• <strong>GSP</strong> - Geschirrspüler</li>
                      <li>• <strong>MW</strong> - Mikrowelle</li>
                      <li>• <strong>KGF</strong> - Kühlgefrierkombination</li>
                      <li>• <strong>KS</strong> - Kühlschrank</li>
                      <li>• <strong>GFS</strong> - Gefrierschrank</li>
                      <li>• <strong>GH</strong> - Gasherd</li>
                      <li>• <strong>GFT</strong> - Gefriertruhe</li>
                    </ul>
                    <p className="pt-2"><strong>Einbau-Kategorien:</strong></p>
                    <ul className="space-y-1 ml-4 list-disc">
                      <li>• <strong>EB</strong> - Einbau</li>
                      <li>• <strong>UB</strong> - Unterbau</li>
                    </ul>
                    <p className="pt-2">Diese Kategorien helfen bei der Organisation und schnellen Suche Ihrer Artikel.</p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-6">
                <AccordionTrigger className="text-left">Wie scanne ich QR-Codes?</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm">
                    <p><strong>Option 1 - Smartphone/Tablet Kamera:</strong></p>
                    <p>• QR Scanner öffnen</p>
                    <p>• Kamera auf QR-Code richten</p>
                    <p>• Artikelnummer wird automatisch erkannt</p>

                    <p className="pt-2"><strong>Option 2 - Scanner-Gerät:</strong></p>
                    <p>• USB-Scanner anschließen</p>
                    <p>• QR-Code scannen</p>
                    <p>• Nummer wird automatisch ins Suchfeld eingefügt</p>

                    <p className="pt-2"><strong>Option 3 - Manuelle Eingabe:</strong></p>
                    <p>• 5-stellige Nummer in das Suchfeld eingeben</p>
                    <p>• Enter drücken oder auf Suchen klicken</p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-7">
                <AccordionTrigger className="text-left">Wie storniere ich einen Verkauf?</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm">
                    <p><strong>Wichtig:</strong> Stornierungen benötigen ein Passwort (Manager-Berechtigung)</p>
                    <p><strong>1.</strong> Unter "Berichte" den Verkauf finden</p>
                    <p><strong>2.</strong> "Stornieren" klicken</p>
                    <p><strong>3.</strong> Storno-Passwort eingeben (in Einstellungen festgelegt)</p>
                    <p><strong>4.</strong> Grund der Stornierung angeben</p>
                    <p><strong>5.</strong> Bestätigen - Artikel werden automatisch zurück ins Lager gebucht</p>
                    <p><strong>6.</strong> Stornierung wird TSE-konform protokolliert</p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-8">
                <AccordionTrigger className="text-left">Wie verwalte ich Ausgaben?</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm">
                    <p>Unter "Ausgaben" können Sie alle Betriebskosten erfassen:</p>
                    <ul className="space-y-1 ml-4">
                      <li>• <strong>Ersatzteile</strong> - Für Reparaturen</li>
                      <li>• <strong>Lohn/Gehalt</strong> - Mitarbeiterkosten</li>
                      <li>• <strong>Miete</strong> - Ladenmiete</li>
                      <li>• <strong>Strom/Energie</strong> - Nebenkosten</li>
                      <li>• <strong>Versicherung</strong> - Alle Versicherungen</li>
                      <li>• <strong>Werbung</strong> - Marketing-Ausgaben</li>
                      <li>• <strong>Reparatur</strong> - Werkstatt-Kosten</li>
                      <li>• <strong>Sonstiges</strong> - Andere Ausgaben</li>
                    </ul>
                    <p className="pt-2">Diese Ausgaben werden automatisch vom Gewinn abgezogen in den Berichten.</p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-9">
                <AccordionTrigger className="text-left">Wie funktioniert EC-Zahlung mit SumUp?</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm">
                    <p><strong>Bluetooth-Verbindung:</strong></p>
                    <p>1. SumUp App auf Smartphone/Tablet öffnen</p>
                    <p>2. EC-Kartenlesegerät via Bluetooth koppeln</p>
                    <p>3. Betrag in SumUp App eingeben</p>
                    <p>4. Parallel auch in HandelsApp als "Karte" buchen</p>

                    <p className="pt-2"><strong>Geschäftskonto einrichten:</strong></p>
                    <p>• Unter Einstellungen → Firmenprofil</p>
                    <p>• IBAN, BIC und Kontoinhaber eingeben</p>
                    <p>• Optional: SumUp API Key für automatische Integration</p>

                    <p className="pt-2"><strong>Hinweis:</strong> Vollautomatische Integration erfordert Backend-Funktionen. Kontaktieren Sie base44-Support für individuelle Lösung.</p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-10">
                <AccordionTrigger className="text-left">Wie funktionieren Rücknahmen?</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm">
                    <p><strong>1.</strong> Unter "Rücknahmen" → "Neue Rücknahme"</p>
                    <p><strong>2.</strong> Artikel und Kunde erfassen</p>
                    <p><strong>3.</strong> Grund wählen:</p>
                    <ul className="ml-4">
                      <li>• Defekt</li>
                      <li>• Falscher Artikel</li>
                      <li>• Kundenanfrage</li>
                      <li>• Sonstiges</li>
                    </ul>
                    <p><strong>4.</strong> Maßnahme festlegen:</p>
                    <ul className="ml-4">
                      <li>• <strong>Entsorgen</strong> - Artikel wird aus Bestand entfernt</li>
                      <li>• <strong>Reparieren</strong> - Reparaturkosten und neuen Preis angeben</li>
                      <li>• <strong>Wieder verkaufen</strong> - Artikel bleibt im Bestand</li>
                    </ul>
                    <p><strong>5.</strong> Optional: Rückerstattungsbetrag und -methode angeben</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
                <AccordionItem value="item-11">
                <AccordionTrigger className="text-left">Wie installiere ich die App auf einem eigenen Server? (Self-Hosting)</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4 text-sm">
                    <div>
                        <h4 className="font-semibold flex items-center gap-2"><Server className="w-4 h-4"/> Server-Anforderungen:</h4>
                        <ul className="list-disc ml-6 mt-1">
                            <li>Node.js (Version 18 oder neuer)</li>
                            <li>Ein Server mit SSH-Zugang (z.B. ein VPS von DigitalOcean, Hetzner, etc.)</li>
                            <li>Ein Prozess-Manager wie `pm2` wird empfohlen, um die App am Laufen zu halten.</li>
                        </ul>
                    </div>
                     <div>
                        <h4 className="font-semibold flex items-center gap-2"><Database className="w-4 h-4"/> Datenbank-Setup:</h4>
                        <ul className="list-disc ml-6 mt-1">
                            <li>Diese App nutzt standardmäßig die integrierte base44-Datenbank.</li>
                            <li>Für eine externe SQL-Datenbank (PostgreSQL, MySQL): Aktivieren Sie Backend-Funktionen in den Projekteinstellungen und kontaktieren Sie den base44-Support für eine individuelle Konfiguration der Verbindungszeichenfolge. Die App muss dann angepasst werden, um die SQL-Verbindung zu nutzen.</li>
                            <li><strong>Benötigte Tabellen:</strong> Wenn Sie eine externe Datenbank manuell einrichten, müssen Sie für jede "Entity" eine Tabelle erstellen. Die Spalten entsprechen den "properties" der Entity.</li>
                        </ul>
                        
                        <div className="mt-4 p-3 bg-slate-50 border rounded-md">
                            <p className="font-semibold mb-2">📋 Vollständige Liste der benötigten Datenbank-Tabellen:</p>
                            <p className="text-xs mb-2">Hinweis: Alle Tabellen benötigen die Standard-Spalten `id` (VARCHAR/UUID PRIMARY KEY), `created_date` (DATETIME/TIMESTAMP), `updated_date` (DATETIME/TIMESTAMP), `created_by` (VARCHAR).</p>
                            
                            <details className="mb-2">
                                <summary className="cursor-pointer font-semibold text-blue-800">1. Company (Firmenprofil)</summary>
                                <code className="text-xs block whitespace-pre-wrap mt-1">
{`CREATE TABLE Company (
  id VARCHAR(255) PRIMARY KEY,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by VARCHAR(255),
  name VARCHAR(255) NOT NULL,
  app_name VARCHAR(255),
  address TEXT,
  phone VARCHAR(50),
  email VARCHAR(255),
  tax_number VARCHAR(100),
  tax_exempt_19 BOOLEAN DEFAULT FALSE,
  logo_url TEXT,
  invoice_template TEXT,
  purchase_template TEXT,
  tse_transaction_counter INT DEFAULT 0,
  tse_signature_counter INT DEFAULT 0,
  next_article_number INT DEFAULT 1000,
  storno_password VARCHAR(255),
  bank_account_holder VARCHAR(255),
  bank_iban VARCHAR(50),
  bank_bic VARCHAR(50),
  sumup_api_key VARCHAR(255),
  sumup_url TEXT
);`}
                                </code>
                            </details>
                            
                            <details className="mb-2">
                                <summary className="cursor-pointer font-semibold text-blue-800">2. Product (Artikel/Waren)</summary>
                                <code className="text-xs block whitespace-pre-wrap mt-1">
{`CREATE TABLE Product (
  id VARCHAR(255) PRIMARY KEY,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by VARCHAR(255),
  article_number VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  serial_number VARCHAR(255),
  fd_number VARCHAR(255),
  purchase_price DECIMAL(10, 2),
  sale_price DECIMAL(10, 2),
  quantity INT DEFAULT 1,
  category VARCHAR(100),
  installation_type VARCHAR(50) DEFAULT 'Keine',
  supplier VARCHAR(255),
  qr_code VARCHAR(255),
  status VARCHAR(50) DEFAULT 'available',
  images JSON
);`}
                                </code>
                            </details>
                            
                            <details className="mb-2">
                                <summary className="cursor-pointer font-semibold text-blue-800">3. Sale (Verkäufe)</summary>
                                <code className="text-xs block whitespace-pre-wrap mt-1">
{`CREATE TABLE Sale (
  id VARCHAR(255) PRIMARY KEY,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by VARCHAR(255),
  sale_number VARCHAR(100) NOT NULL,
  customer_id VARCHAR(255),
  customer_name VARCHAR(255),
  items JSON NOT NULL,
  services JSON,
  discount_type VARCHAR(50),
  discount_value DECIMAL(10, 2),
  discount_amount DECIMAL(10, 2),
  total_amount DECIMAL(10, 2) NOT NULL,
  tax_amount DECIMAL(10, 2),
  sale_date DATE,
  due_date DATE,
  payment_method VARCHAR(50),
  payment_status VARCHAR(50) DEFAULT 'paid',
  notes TEXT,
  tse_log_id VARCHAR(255),
  status VARCHAR(50) DEFAULT 'completed',
  cancelled_at TIMESTAMP,
  cancelled_by VARCHAR(255),
  cancellation_reason TEXT
);`}
                                </code>
                            </details>
                            
                            <details className="mb-2">
                                <summary className="cursor-pointer font-semibold text-blue-800">4. Purchase (Ankäufe)</summary>
                                <code className="text-xs block whitespace-pre-wrap mt-1">
{`CREATE TABLE Purchase (
  id VARCHAR(255) PRIMARY KEY,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by VARCHAR(255),
  purchase_number VARCHAR(100) NOT NULL,
  supplier_name VARCHAR(255) NOT NULL,
  supplier_contact VARCHAR(255),
  items JSON NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  purchase_date DATE,
  payment_method VARCHAR(50),
  notes TEXT
);`}
                                </code>
                            </details>
                            
                            <details className="mb-2">
                                <summary className="cursor-pointer font-semibold text-blue-800">5. Customer (Kunden)</summary>
                                <code className="text-xs block whitespace-pre-wrap mt-1">
{`CREATE TABLE Customer (
  id VARCHAR(255) PRIMARY KEY,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by VARCHAR(255),
  customer_number VARCHAR(100),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  address TEXT,
  notes TEXT
);`}
                                </code>
                            </details>
                            
                            <details className="mb-2">
                                <summary className="cursor-pointer font-semibold text-blue-800">6. Employee (Mitarbeiter)</summary>
                                <code className="text-xs block whitespace-pre-wrap mt-1">
{`CREATE TABLE Employee (
  id VARCHAR(255) PRIMARY KEY,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by VARCHAR(255),
  employee_number VARCHAR(100),
  name VARCHAR(255) NOT NULL,
  username VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255),
  title VARCHAR(255),
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  role VARCHAR(50) DEFAULT 'employee',
  active BOOLEAN DEFAULT TRUE,
  hire_date DATE,
  notes TEXT
);`}
                                </code>
                            </details>
                            
                            <details className="mb-2">
                                <summary className="cursor-pointer font-semibold text-blue-800">7. Delivery (Lieferungen)</summary>
                                <code className="text-xs block whitespace-pre-wrap mt-1">
{`CREATE TABLE Delivery (
  id VARCHAR(255) PRIMARY KEY,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by VARCHAR(255),
  delivery_number VARCHAR(100),
  sale_id VARCHAR(255),
  customer_id VARCHAR(255),
  customer_name VARCHAR(255) NOT NULL,
  delivery_address TEXT NOT NULL,
  distance_km DECIMAL(10, 2),
  floors INT DEFAULT 0,
  base_delivery_cost DECIMAL(10, 2) DEFAULT 20,
  cost_per_km DECIMAL(10, 2) DEFAULT 1.5,
  cost_per_floor DECIMAL(10, 2) DEFAULT 10,
  total_delivery_cost DECIMAL(10, 2),
  delivery_date DATE,
  delivery_time VARCHAR(50),
  status VARCHAR(50) DEFAULT 'pending',
  driver_name VARCHAR(255),
  current_latitude DECIMAL(10, 8),
  current_longitude DECIMAL(11, 8),
  last_location_update TIMESTAMP,
  notes TEXT
);`}
                                </code>
                            </details>
                            
                            <details className="mb-2">
                                <summary className="cursor-pointer font-semibold text-blue-800">8. TseLog (TSE-Protokoll)</summary>
                                <code className="text-xs block whitespace-pre-wrap mt-1">
{`CREATE TABLE TseLog (
  id VARCHAR(255) PRIMARY KEY,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by VARCHAR(255),
  sale_id VARCHAR(255) NOT NULL,
  transaction_number INT NOT NULL,
  signature_counter INT,
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  log_data TEXT NOT NULL,
  signature TEXT NOT NULL
);`}
                                </code>
                            </details>
                            
                            <details className="mb-2">
                                <summary className="cursor-pointer font-semibold text-blue-800">9. Return (Rücknahmen)</summary>
                                <code className="text-xs block whitespace-pre-wrap mt-1">
{`CREATE TABLE \`Return\` (
  id VARCHAR(255) PRIMARY KEY,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by VARCHAR(255),
  return_number VARCHAR(100),
  sale_id VARCHAR(255),
  product_id VARCHAR(255),
  article_number VARCHAR(50),
  product_name VARCHAR(255) NOT NULL,
  customer_id VARCHAR(255),
  customer_name VARCHAR(255),
  return_date DATE,
  reason VARCHAR(50) NOT NULL,
  defect_description TEXT,
  action VARCHAR(50) NOT NULL,
  refund_amount DECIMAL(10, 2),
  refund_method VARCHAR(50),
  status VARCHAR(50) DEFAULT 'pending',
  notes TEXT,
  repair_cost DECIMAL(10, 2),
  new_sale_price DECIMAL(10, 2)
);`}
                                </code>
                            </details>
                            
                            <details className="mb-2">
                                <summary className="cursor-pointer font-semibold text-blue-800">10. Supplier (Lieferanten)</summary>
                                <code className="text-xs block whitespace-pre-wrap mt-1">
{`CREATE TABLE Supplier (
  id VARCHAR(255) PRIMARY KEY,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by VARCHAR(255),
  supplier_number VARCHAR(100),
  name VARCHAR(255) NOT NULL,
  contact VARCHAR(255),
  address TEXT,
  id_type VARCHAR(50) DEFAULT 'none',
  id_number VARCHAR(100),
  notes TEXT
);`}
                                </code>
                            </details>
                            
                            <details className="mb-2">
                                <summary className="cursor-pointer font-semibold text-blue-800">11. Expense (Ausgaben)</summary>
                                <code className="text-xs block whitespace-pre-wrap mt-1">
{`CREATE TABLE Expense (
  id VARCHAR(255) PRIMARY KEY,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by VARCHAR(255),
  expense_number VARCHAR(100),
  category VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  expense_date DATE,
  supplier VARCHAR(255),
  receipt_url TEXT,
  notes TEXT
);`}
                                </code>
                            </details>
                            
                            <details className="mb-2">
                                <summary className="cursor-pointer font-semibold text-blue-800">12. Appointment (Termine)</summary>
                                <code className="text-xs block whitespace-pre-wrap mt-1">
{`CREATE TABLE Appointment (
  id VARCHAR(255) PRIMARY KEY,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by VARCHAR(255),
  title VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time VARCHAR(50),
  customer_name VARCHAR(255),
  notes TEXT,
  status VARCHAR(50) DEFAULT 'planned'
);`}
                                </code>
                            </details>
                            
                            <details className="mb-2">
                                <summary className="cursor-pointer font-semibold text-blue-800">13. User (Benutzer)</summary>
                                <code className="text-xs block whitespace-pre-wrap mt-1">
{`CREATE TABLE User (
  id VARCHAR(255) PRIMARY KEY,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by VARCHAR(255),
  full_name VARCHAR(255),
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(50) DEFAULT 'user',
  title VARCHAR(255)
);`}
                                </code>
                            </details>
                            
                           <p className="text-xs mt-2 p-2 bg-amber-50 rounded-md border border-amber-200">
                               <strong>Wichtig:</strong> Die genaue SQL-Syntax (z.B. VARCHAR vs. TEXT, TIMESTAMP vs. DATETIME) kann je nach SQL-Datenbank-System (MySQL, PostgreSQL, SQL Server, etc.) variieren. Passen Sie die Datentypen entsprechend an.
                           </p>
                        </div>
                    </div>
                    <div>
                        <h4 className="font-semibold">Installationsschritte:</h4>
                        <ol className="list-decimal ml-6 mt-1 space-y-1">
                            <li>Laden Sie den Quellcode der App aus Ihrem base44-Projekt herunter.</li>
                            <li>Verbinden Sie sich per SSH mit Ihrem Server.</li>
                            <li>Laden Sie den Quellcode auf den Server hoch (z.B. mit `scp` oder `git`).</li>
                            <li>Navigieren Sie in das Projektverzeichnis: `cd /pfad/zur/app`.</li>
                            <li>Installieren Sie die Abhängigkeiten: `npm install`.</li>
                            <li>Erstellen Sie die Produktionsversion der App: `npm run build`.</li>
                            <li>Starten Sie die App (z.B. mit pm2): `pm2 start npm --name "handels-app" -- start`.</li>
                            <li>Richten Sie einen Reverse-Proxy (z.B. Nginx) ein, um Anfragen an den App-Port (standardmäßig 3000) weiterzuleiten und SSL zu konfigurieren.</li>
                        </ol>
                    </div>
                    <p className="text-xs p-2 bg-amber-50 rounded-md border border-amber-200"><strong>Hinweis:</strong> Self-Hosting erfordert technisches Wissen über Serveradministration. Die einfachste Methode ist, die App direkt auf der base44-Plattform zu betreiben.</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-12">
                <AccordionTrigger className="text-left">Wie funktioniert der Finanzamt-Export (GoBD/KassenSichV)?</AccordionTrigger>
                <AccordionContent>
                   <div className="space-y-2 text-sm">
                    <p>Die Seite "Finanzamt-Export" dient zur Bereitstellung von Daten gemäß den Anforderungen der GoBD und der Kassensicherungsverordnung.</p>
                    <p><strong>1.</strong> Öffnen Sie die Seite <strong>"Finanzamt-Export"</strong> über das Menü.</p>
                    <p><strong>2.</strong> Wählen Sie den gewünschten Zeitraum für den Export aus.</p>
                    <p><strong>3.</strong> Sie können zwei Haupt-Exporte durchführen:</p>
                    <ul className="list-disc ml-6 mt-1 space-y-1">
                      <li><strong>TSE-Protokolldaten:</strong> Enthält alle Transaktions-Logs der Technischen Sicherheitseinrichtung (TSE). Dies ist ein crucial Teil der KassenSichV. Die Daten werden als CSV-Datei exportiert.</li>
                      <li><strong>Alle Verkaufsdaten:</strong> Ein detaillierter Export aller Verkäufe im gewählten Zeitraum, ebenfalls als CSV-Datei.</li>
                    </ul>
                    <p className="pt-2">Diese CSV-Dateien können Sie Ihrem Steuerberater zur Verfügung stellen oder bei einer Betriebsprüfung vorlegen. Sie sind so formatiert, dass sie in gängige Programme wie Excel oder spezielle Prüfsoftware importiert werden können.</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">💡 Tipps für effizientes Arbeiten</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-blue-800">
            <p>✓ Nutzen Sie QR-Codes für schnelles Scannen</p>
            <p>✓ Drucken Sie Etiketten direkt nach dem Ankauf</p>
            <p>✓ Erfassen Sie Ausgaben regelmäßig für genaue Gewinnberichte</p>
            <p>✓ Verwenden Sie Geräte-Kategorien für bessere Organisation</p>
            <p>✓ GPS-Tracking informiert Kunden in Echtzeit über Lieferungen</p>
            <p>✓ Services können auch ohne Artikelverkauf angeboten werden</p>
            <p>✓ Alle Verkäufe sind TSE-konform und revisionssicher</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-6 h-6" />
              Systemanforderungen
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-slate-600">
            <p>✓ <strong>Browser:</strong> Chrome, Firefox, Safari, Edge (aktuelle Version)</p>
            <p>✓ <strong>Geräte:</strong> PC, Laptop, Tablet, Smartphone</p>
            <p>✓ <strong>GPS:</strong> Smartphone mit GPS für Lieferungs-Tracking</p>
            <p>✓ <strong>Scanner:</strong> USB-Scanner oder Smartphone-Kamera</p>
            <p>✓ <strong>Drucker:</strong> Für Belege, Etiketten und Kundenkarten</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
