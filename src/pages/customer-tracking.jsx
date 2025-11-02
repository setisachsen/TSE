import React, { useState, useEffect } from "react";
import { Delivery } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Package, Clock, Truck, CheckCircle, Navigation } from "lucide-react";
import { format } from "date-fns";
import { de } from "date-fns/locale";

export default function CustomerTracking() {
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadDelivery = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const trackingNumber = urlParams.get('tracking');
      
      if (!trackingNumber) {
        setError("Keine Tracking-Nummer angegeben");
        setLoading(false);
        return;
      }

      try {
        const results = await Delivery.filter({ delivery_number: trackingNumber });
        if (results.length > 0) {
          setDelivery(results[0]);
          
          // Auto-refresh alle 10 Sekunden wenn unterwegs
          if (results[0].status === 'in_transit') {
            const interval = setInterval(async () => {
              const updated = await Delivery.filter({ delivery_number: trackingNumber });
              if (updated.length > 0) {
                setDelivery(updated[0]);
              }
            }, 10000);
            
            return () => clearInterval(interval);
          }
        } else {
          setError("Lieferung nicht gefunden");
        }
      } catch (err) {
        setError("Fehler beim Laden der Lieferung");
        console.error(err);
      }
      setLoading(false);
    };

    loadDelivery();
  }, []);

  const getStatusInfo = (status) => {
    switch (status) {
      case 'pending':
        return {
          color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
          icon: <Package className="w-6 h-6" />,
          text: 'Ihre Lieferung wird vorbereitet',
          description: 'Wir bereiten Ihre Bestellung für den Versand vor.'
        };
      case 'in_transit':
        return {
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          icon: <Truck className="w-6 h-6" />,
          text: 'Ihre Lieferung ist unterwegs',
          description: 'Unser Fahrer ist auf dem Weg zu Ihnen.'
        };
      case 'delivered':
        return {
          color: 'bg-green-100 text-green-800 border-green-200',
          icon: <CheckCircle className="w-6 h-6" />,
          text: 'Lieferung zugestellt',
          description: 'Ihre Bestellung wurde erfolgreich zugestellt.'
        };
      case 'cancelled':
        return {
          color: 'bg-red-100 text-red-800 border-red-200',
          icon: <Package className="w-6 h-6" />,
          text: 'Lieferung abgebrochen',
          description: 'Diese Lieferung wurde storniert.'
        };
      default:
        return {
          color: 'bg-gray-100 text-gray-800 border-gray-200',
          icon: <Package className="w-6 h-6" />,
          text: 'Status unbekannt',
          description: ''
        };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-0 shadow-lg">
          <CardContent className="p-8 text-center">
            <Truck className="w-12 h-12 text-blue-600 mx-auto mb-4 animate-bounce" />
            <p className="text-slate-600">Lieferung wird geladen...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !delivery) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-0 shadow-lg">
          <CardContent className="p-8 text-center">
            <Package className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">Lieferung nicht gefunden</h2>
            <p className="text-slate-600">{error || "Bitte überprüfen Sie Ihre Tracking-Nummer."}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusInfo = getStatusInfo(delivery.status);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="container mx-auto p-4 md:p-6 max-w-3xl">
        <div className="text-center mb-6">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Lieferungs-Tracking</h1>
          <p className="text-slate-600">Verfolgen Sie Ihre Lieferung in Echtzeit</p>
        </div>

        <Card className={`border-2 ${statusInfo.color} mb-6`}>
          <CardContent className="p-6 md:p-8 text-center">
            <div className="flex justify-center mb-4">
              {statusInfo.icon}
            </div>
            <h2 className="text-xl md:text-2xl font-bold mb-2">{statusInfo.text}</h2>
            <p className="text-sm md:text-base">{statusInfo.description}</p>
            {delivery.status === 'in_transit' && (
              <p className="text-xs mt-2 opacity-75">
                <Clock className="w-3 h-3 inline mr-1" />
                Aktualisiert alle 10 Sekunden
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg mb-6">
          <CardHeader>
            <CardTitle>Lieferdetails</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-600 mb-1">Tracking-Nummer</p>
                <p className="font-bold font-mono">{delivery.delivery_number}</p>
              </div>
              <div>
                <p className="text-slate-600 mb-1">Empfänger</p>
                <p className="font-bold">{delivery.customer_name}</p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-600 mb-1 flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  Lieferadresse
                </p>
                <p className="font-medium">{delivery.delivery_address}</p>
              </div>
              {delivery.delivery_date && (
                <div>
                  <p className="text-slate-600 mb-1">Lieferdatum</p>
                  <p className="font-bold">
                    {format(new Date(delivery.delivery_date), 'dd. MMMM yyyy', { locale: de })}
                  </p>
                </div>
              )}
              {delivery.delivery_time && (
                <div>
                  <p className="text-slate-600 mb-1">Lieferzeit</p>
                  <p className="font-bold">{delivery.delivery_time} Uhr</p>
                </div>
              )}
            </div>

            {delivery.notes && (
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-sm text-slate-700">{delivery.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {delivery.current_latitude && delivery.current_longitude && delivery.status === 'in_transit' && (
          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Navigation className="w-5 h-5" />
                Live-Position des Fahrers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-white/10 backdrop-blur rounded-lg">
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="font-semibold">Breitengrad:</span> {delivery.current_latitude.toFixed(6)}
                  </p>
                  <p>
                    <span className="font-semibold">Längengrad:</span> {delivery.current_longitude.toFixed(6)}
                  </p>
                  {delivery.last_location_update && (
                    <p className="text-xs opacity-90 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Zuletzt aktualisiert: {format(new Date(delivery.last_location_update), 'HH:mm:ss', { locale: de })}
                    </p>
                  )}
                </div>
              </div>
              
              <a
                href={`https://www.google.com/maps?q=${delivery.current_latitude},${delivery.current_longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full bg-white text-blue-600 hover:bg-blue-50 transition-colors py-3 px-4 rounded-lg font-semibold text-center"
              >
                <MapPin className="w-5 h-5 inline mr-2" />
                In Google Maps öffnen
              </a>
            </CardContent>
          </Card>
        )}

        <div className="mt-8 text-center text-sm text-slate-600">
          <p>Bei Fragen zu Ihrer Lieferung kontaktieren Sie uns bitte.</p>
        </div>
      </div>
    </div>
  );
}