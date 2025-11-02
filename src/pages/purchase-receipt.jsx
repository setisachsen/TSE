import React, { useState, useEffect } from "react";
import { Purchase } from "@/api/entities";
import { Company } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Printer, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format } from "date-fns";
import { de } from "date-fns/locale";

export default function PurchaseReceipt() {
  const [purchase, setPurchase] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const purchaseId = urlParams.get('id');
      
      if (purchaseId) {
        try {
          const [purchaseData, companyData] = await Promise.all([
            Purchase.get(purchaseId),
            Company.list()
          ]);
          setPurchase(purchaseData);
          if (companyData.length > 0) setCompany(companyData[0]);
        } catch (error) {
          console.error("Fehler beim Laden der Daten:", error);
        }
      }
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading) {
    return <div className="p-6">Lade Kaufbeleg...</div>;
  }

  if (!purchase) {
    return <div className="p-6">Kaufbeleg nicht gefunden.</div>;
  }

  return (
    <>
      <div className="p-6 bg-slate-50 min-h-screen print:hidden">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button asChild variant="outline">
              <Link to={createPageUrl('purchase')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Zurück
              </Link>
            </Button>
            <h1 className="text-2xl font-bold">Kaufbeleg #{purchase.purchase_number}</h1>
          </div>
          <Button onClick={() => window.print()}>
            <Printer className="w-4 h-4 mr-2" />
            Drucken
          </Button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-8 bg-white print:p-0 print:max-w-none">
        <style>{`
          @media print {
            @page {
              size: A4;
              margin: 20mm;
            }
            body {
              -webkit-print-color-adjust: exact;
            }
          }
        `}</style>

        <div className="space-y-8">
          {/* Header */}
          <div className="flex justify-between items-start">
            <div>
              {company?.logo_url && (
                <img src={company.logo_url} alt="Logo" className="h-16 mb-4" />
              )}
              <h2 className="text-2xl font-bold text-slate-900">{company?.name || 'Ihr Unternehmen'}</h2>
              {company?.address && <p className="text-slate-600 whitespace-pre-line">{company.address}</p>}
              {company?.phone && <p className="text-slate-600">Tel: {company.phone}</p>}
              {company?.email && <p className="text-slate-600">E-Mail: {company.email}</p>}
            </div>
            <div className="text-right">
              <h1 className="text-3xl font-bold text-slate-900 mb-2">ANKAUFSBELEG</h1>
              <p className="text-lg font-semibold">#{purchase.purchase_number}</p>
              <p className="text-slate-600">
                Datum: {format(new Date(purchase.created_date), 'dd.MM.yyyy', { locale: de })}
              </p>
            </div>
          </div>

          {/* Supplier Info */}
          <div className="border-t border-b border-slate-200 py-6">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">Verkäufer/Lieferant:</h3>
                <p className="font-bold text-lg">{purchase.supplier_name}</p>
                {purchase.supplier_contact && (
                  <p className="text-slate-600">{purchase.supplier_contact}</p>
                )}
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">Zahlungsart:</h3>
                <p className="text-slate-700">
                  {purchase.payment_method === 'cash' && 'Barzahlung'}
                  {purchase.payment_method === 'card' && 'Kartenzahlung'}
                  {purchase.payment_method === 'transfer' && 'Überweisung'}
                  {purchase.payment_method === 'other' && 'Sonstiges'}
                </p>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div>
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-300">
                  <th className="text-left py-3 px-2">Art.-Nr.</th>
                  <th className="text-left py-3 px-2">Artikel</th>
                  <th className="text-center py-3 px-2">Menge</th>
                  <th className="text-right py-3 px-2">Preis/Stk.</th>
                  <th className="text-right py-3 px-2">Gesamt</th>
                </tr>
              </thead>
              <tbody>
                {purchase.items?.map((item, index) => (
                  <tr key={index} className="border-b border-slate-200">
                    <td className="py-3 px-2">{item.article_number || '-'}</td>
                    <td className="py-3 px-2">
                      <div>
                        <p className="font-semibold">{item.name}</p>
                        {item.description && <p className="text-sm text-slate-600">{item.description}</p>}
                      </div>
                    </td>
                    <td className="text-center py-3 px-2">{item.quantity}</td>
                    <td className="text-right py-3 px-2">€{item.price?.toFixed(2)}</td>
                    <td className="text-right py-3 px-2 font-semibold">€{item.total?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total */}
          <div className="flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between items-center text-2xl font-bold border-t-2 border-slate-300 pt-4">
                <span>Gesamtbetrag:</span>
                <span>€{purchase.total_amount?.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {purchase.notes && (
            <div className="border-t border-slate-200 pt-6">
              <h3 className="font-semibold text-slate-900 mb-2">Notizen:</h3>
              <p className="text-slate-700 whitespace-pre-line">{purchase.notes}</p>
            </div>
          )}

          {/* Template Text */}
          {company?.purchase_template && (
            <div className="border-t border-slate-200 pt-6">
              <p className="text-sm text-slate-600 whitespace-pre-line">{company.purchase_template}</p>
            </div>
          )}

          {/* Signature Field */}
          <div className="border-t border-slate-200 pt-12 mt-12">
            <div className="grid md:grid-cols-2 gap-12">
              <div>
                <div className="border-t border-slate-400 pt-2">
                  <p className="text-center text-sm text-slate-700">Unterschrift Verkäufer</p>
                </div>
              </div>
              <div>
                <div className="border-t border-slate-400 pt-2">
                  <p className="text-center text-sm text-slate-700">Unterschrift {company?.name}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-xs text-slate-500 border-t border-slate-200 pt-6 mt-8">
            <p>Dieser Beleg wurde elektronisch erstellt und ist ohne Unterschrift gültig.</p>
            {company?.tax_number && <p className="mt-1">Steuernummer: {company.tax_number}</p>}
          </div>
        </div>
      </div>
    </>
  );
}