import React, { useState, useEffect } from "react";
import { Customer } from "@/api/entities";
import { Company } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Printer, ArrowLeft, User, Mail, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format } from "date-fns";
import { de } from "date-fns/locale";

export default function CustomerCard() {
  const [customer, setCustomer] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const customerId = urlParams.get('id');
      
      if (customerId) {
        try {
          const [customerData, companyData] = await Promise.all([
            Customer.get(customerId),
            Company.list()
          ]);
          setCustomer(customerData);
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
    return <div className="p-6">Lade Kundenkarte...</div>;
  }

  if (!customer) {
    return <div className="p-6">Kunde nicht gefunden.</div>;
  }

  return (
    <>
      <div className="p-6 bg-slate-50 min-h-screen print:hidden">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button asChild variant="outline">
              <Link to={createPageUrl('customers')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Zurück
              </Link>
            </Button>
            <h1 className="text-2xl font-bold">Kundenkarte - {customer.name}</h1>
          </div>
          <Button onClick={() => window.print()}>
            <Printer className="w-4 h-4 mr-2" />
            Drucken
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-center min-h-screen bg-slate-100 print:bg-white print:min-h-0">
        <style>{`
          @media print {
            @page {
              size: 85.6mm 53.98mm;
              margin: 0;
            }
            body {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .print-card {
              width: 85.6mm;
              height: 53.98mm;
              page-break-after: avoid;
            }
          }
        `}</style>

        <div className="print-card" style={{ width: '85.6mm', height: '53.98mm' }}>
          <div className="w-full h-full border-4 border-slate-800 rounded-lg overflow-hidden shadow-2xl bg-white print:shadow-none print:border-2">
            {/* Header mit Gradient */}
            <div className="bg-gradient-to-r from-slate-800 to-slate-600 text-white px-3 py-2 flex items-center justify-between" style={{ height: '30%' }}>
              <div className="flex-1">
                {company?.logo_url ? (
                  <img src={company.logo_url} alt="Logo" className="h-6 mb-1 brightness-0 invert" />
                ) : (
                  <div className="w-6 h-6 bg-white rounded mb-1"></div>
                )}
                <h2 className="text-sm font-bold leading-tight">{company?.name || 'Handelsunternehmen'}</h2>
              </div>
              <div className="bg-white text-slate-800 px-2 py-1 rounded font-bold text-xs">
                {customer.customer_number}
              </div>
            </div>

            {/* Customer Info */}
            <div className="px-3 py-2 bg-white" style={{ height: '70%' }}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-700 to-slate-500 flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 truncate">{customer.name}</h3>
                  <p className="text-[10px] text-slate-500">
                    Seit {format(new Date(customer.created_date), 'dd.MM.yy', { locale: de })}
                  </p>
                </div>
              </div>

              <div className="space-y-1 text-[10px]">
                {customer.phone && (
                  <div className="flex items-center gap-1 text-slate-700">
                    <Phone className="w-3 h-3 text-slate-400 flex-shrink-0" />
                    <span className="truncate">{customer.phone}</span>
                  </div>
                )}
                {customer.email && (
                  <div className="flex items-center gap-1 text-slate-700">
                    <Mail className="w-3 h-3 text-slate-400 flex-shrink-0" />
                    <span className="truncate">{customer.email}</span>
                  </div>
                )}
                {customer.address && (
                  <div className="flex items-start gap-1 text-slate-700">
                    <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0 mt-0.5" />
                    <span className="text-[9px] line-clamp-2">{customer.address}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}