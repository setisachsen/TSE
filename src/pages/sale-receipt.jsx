import React, { useState, useEffect } from "react";
import { Sale } from "@/api/entities";
import { Company } from "@/api/entities";
import { useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

export default function SaleReceipt() {
    const [searchParams] = useSearchParams();
    const saleId = searchParams.get("id");
    const [sale, setSale] = useState(null);
    const [company, setCompany] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!saleId) {
            setError("Keine Verkaufs-ID vorhanden.");
            setLoading(false);
            return;
        }

        const fetchData = async () => {
            try {
                const [saleData, companyData] = await Promise.all([
                    Sale.get(saleId),
                    Company.list().then(res => res[0] || null)
                ]);
                setSale(saleData);
                setCompany(companyData);
            } catch (err) {
                setError("Fehler beim Laden der Daten: " + err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [saleId]);

    const handlePrint = () => {
        window.print();
    };

    if (loading) {
        return <div className="p-8 text-center">Lade Beleg...</div>;
    }

    if (error) {
        return <div className="p-8 text-center text-red-600">Fehler: {error}</div>;
    }

    if (!sale) {
        return <div className="p-8 text-center">Beleg nicht gefunden.</div>;
    }

    return (
        <div className="bg-slate-100 min-h-screen p-4 sm:p-8 print:bg-white print:p-0">
            <style jsx="true" global="true">{`
                @media print {
                    .no-print {
                        display: none !important;
                    }
                    @page {
                        size: A4;
                        margin: 20mm;
                    }
                    body {
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                }
            `}</style>
            
            <div className="max-w-4xl mx-auto mb-8 flex justify-end gap-2 no-print">
                 <Button onClick={handlePrint}>
                    <Printer className="w-4 h-4 mr-2" />
                    Drucken / PDF Speichern
                </Button>
            </div>

            <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-lg print:shadow-none print:rounded-none">
                <header className="flex justify-between items-start mb-8 border-b pb-4">
                    <div>
                        <h1 className="text-2xl font-bold">{company?.name || 'Ihr Unternehmen'}</h1>
                        <p className="text-sm text-slate-600" dangerouslySetInnerHTML={{ __html: company?.address?.replace(/\n/g, '<br />') }}></p>
                        <p className="text-sm text-slate-600">{company?.phone}</p>
                        <p className="text-sm text-slate-600">{company?.email}</p>
                    </div>
                    {company?.logo_url && <img src={company.logo_url} alt="Logo" className="max-h-20" />}
                </header>

                <div className="grid md:grid-cols-2 gap-8 mb-8">
                    <div>
                        <h2 className="font-semibold text-slate-500 text-sm">KUNDE</h2>
                        <p className="font-bold">{sale.customer_name}</p>
                    </div>
                    <div className="text-left md:text-right">
                        <h2 className="font-semibold text-slate-500 text-sm">RECHNUNG {sale.sale_number}</h2>
                        <p className="font-bold">Datum: {format(new Date(sale.sale_date), 'dd. MMMM yyyy', { locale: de })}</p>
                    </div>
                </div>

                <div className="mb-8">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50">
                                <th className="p-2 font-semibold">Art.-Nr.</th>
                                <th className="p-2 font-semibold">Beschreibung</th>
                                <th className="p-2 font-semibold text-right">Menge</th>
                                <th className="p-2 font-semibold text-right">Einzelpreis</th>
                                <th className="p-2 font-semibold text-right">Gesamt</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sale.items?.map((item, index) => (
                                <tr key={`item-${index}`} className="border-b">
                                    <td className="p-2">{item.article_number}</td>
                                    <td className="p-2">{item.name}</td>
                                    <td className="p-2 text-right">{item.quantity}</td>
                                    <td className="p-2 text-right">€{item.price.toFixed(2)}</td>
                                    <td className="p-2 text-right">€{item.total.toFixed(2)}</td>
                                </tr>
                            ))}
                            {sale.services?.map((service, index) => (
                                <tr key={`service-${index}`} className="border-b">
                                    <td className="p-2">SERVICE</td>
                                    <td className="p-2">{service.name}</td>
                                    <td className="p-2 text-right">1</td>
                                    <td className="p-2 text-right">€{service.price.toFixed(2)}</td>
                                    <td className="p-2 text-right">€{service.price.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="mb-8">
                    <div className="flex justify-end">
                        <div className="w-full md:w-1/2">
                            <div className="flex justify-between font-bold text-lg">
                                <span>Gesamtbetrag</span>
                                <span>€{sale.total_amount?.toFixed(2)}</span>
                            </div>
                            {!company?.tax_exempt_19 && (
                                <div className="flex justify-between text-sm text-slate-600">
                                    <span>(inkl. €{sale.tax_amount?.toFixed(2)} MwSt.)</span>
                                    <span></span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {sale.payment_method === 'transfer' && company && (
                    <div className="mt-8 p-4 border-t border-dashed">
                        <h3 className="text-lg font-semibold mb-2">Zahlungsinformationen für Überweisung</h3>
                        <p className="text-sm mb-4">Bitte überweisen Sie den Gesamtbetrag von <strong>€{sale.total_amount?.toFixed(2)}</strong> unter Angabe der Rechnungsnummer <strong>{sale.sale_number}</strong> an das folgende Konto:</p>
                        <div className="text-sm space-y-1 bg-slate-50 p-3 rounded-md">
                            <p><strong>Kontoinhaber:</strong> {company.bank_account_holder || 'Nicht angegeben'}</p>
                            <p><strong>IBAN:</strong> {company.bank_iban || 'Nicht angegeben'}</p>
                            <p><strong>BIC:</strong> {company.bank_bic || 'Nicht angegeben'}</p>
                        </div>
                    </div>
                )}

                <div className="mt-8 border-t pt-4 text-center text-sm text-slate-500">
                    <p>{company?.invoice_template || 'Vielen Dank für Ihren Einkauf!'}</p>
                    <p className="mt-2">Zahlungsart: {sale.payment_method}</p>
                </div>
            </div>
        </div>
    );
}