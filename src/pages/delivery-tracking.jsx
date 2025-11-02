import React, { useState, useEffect } from "react";
import { Delivery } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Navigation, Clock, Phone, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { de } from "date-fns/locale";

export default function DeliveryTracking() {
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locationSharing, setLocationSharing] = useState(false);
  const [watchId, setWatchId] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const deliveryId = urlParams.get('id');
      
      if (deliveryId) {
        try {
          const deliveryData = await Delivery.get(deliveryId);
          setDelivery(deliveryData);
        } catch (error) {
          console.error("Fehler beim Laden der Lieferung:", error);
        }
      }
      setLoading(false);
    };
    loadData();
  }, []);

  const startLocationSharing = () => {
    if ("geolocation" in navigator) {
      const id = navigator.geolocation.watchPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          if (delivery) {
            await Delivery.update(delivery.id, {
              current_latitude: latitude,
              current_longitude: longitude,
              last_location_update: new Date().toISOString(),
              status: "in_transit"
            });
            
            setDelivery(prev => ({
              ...prev,
              current_latitude: latitude,
              current_longitude: longitude,
              last_location_update: new Date().toISOString(),
              status: "in_transit"
            }));
          }
        },
        (error) => {
          console.error("GPS-Fehler:", error);
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        }
      );
      
      setWatchId(id);
      setLocationSharing(true);
    } else {
      alert("GPS wird von diesem Gerät nicht unterstützt.");
    }
  };

  const stopLocationSharing = () => {
    if (watchId) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
      setLocationSharing(false);
    }
  };

  const markAsDelivered = async () => {
    if (delivery) {
      await Delivery.update(delivery.id, { status: "delivered" });
      setDelivery({ ...delivery, status: "delivered" });
      stopLocationSharing();
    }
  };

  if (loading) {
    return <div className="p-6">Lade Lieferung...</div>;
  }

  if (!delivery) {
    return <div className="p-6">Lieferung nicht gefunden.</div>;
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'in_transit': return 'bg-blue-100 text-blue-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Live Lieferung</h1>
          <p className="text-slate-600 mt-1 text-sm md:text-base">#{delivery.delivery_number}</p>
        </div>

        <Card className="border-0 shadow-sm bg-white">
          <CardHeader>
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1 min-w-0">
                <CardTitle className="text-lg md:text-xl">{delivery.customer_name}</CardTitle>
                <p className="text-sm text-slate-600 mt-1 break-words">{delivery.delivery_address}</p>
              </div>
              <Badge className={getStatusColor(delivery.status)}>
                {delivery.status === 'pending' && 'Ausstehend'}
                {delivery.status === 'in_transit' && 'Unterwegs'}
                {delivery.status === 'delivered' && 'Zugestellt'}
                {delivery.status === 'cancelled' && 'Abgebrochen'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-600">Entfernung</p>
                <p className="font-semibold">{delivery.distance_km} km</p>
              </div>
              <div>
                <p className="text-slate-600">Etagen</p>
                <p className="font-semibold">{delivery.floors} St.</p>
              </div>
              <div>
                <p className="text-slate-600">Lieferkosten</p>
                <p className="font-semibold text-green-600">€{delivery.total_delivery_cost?.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-slate-600">Lieferdatum</p>
                <p className="font-semibold">
                  {delivery.delivery_date ? format(new Date(delivery.delivery_date), 'dd.MM.yy', { locale: de }) : '-'}
                </p>
              </div>
            </div>

            {delivery.current_latitude && delivery.current_longitude ? (
              <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                <div className="flex items-center gap-2 mb-3">
                  <Navigation className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-blue-900">Live GPS Position</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <p className="text-blue-800">
                    <span className="font-semibold">Latitude:</span> {delivery.current_latitude.toFixed(6)}
                  </p>
                  <p className="text-blue-800">
                    <span className="font-semibold">Longitude:</span> {delivery.current_longitude.toFixed(6)}
                  </p>
                  {delivery.last_location_update && (
                    <p className="text-blue-700 flex items-center gap-1 text-xs">
                      <Clock className="w-3 h-3" />
                      Zuletzt aktualisiert: {format(new Date(delivery.last_location_update), 'HH:mm:ss', { locale: de })}
                    </p>
                  )}
                  <a
                    href={`https://www.google.com/maps?q=${delivery.current_latitude},${delivery.current_longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold mt-2"
                  >
                    <MapPin className="w-4 h-4" />
                    In Google Maps öffnen
                  </a>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                  <p className="text-sm text-amber-800">
                    GPS-Tracking noch nicht gestartet
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {!locationSharing && delivery.status !== 'delivered' && (
                <Button 
                  onClick={startLocationSharing}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  GPS-Tracking starten
                </Button>
              )}

              {locationSharing && (
                <Button 
                  onClick={stopLocationSharing}
                  variant="outline"
                  className="w-full"
                >
                  GPS-Tracking stoppen
                </Button>
              )}

              {delivery.status === 'in_transit' && (
                <Button 
                  onClick={markAsDelivered}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  Als zugestellt markieren
                </Button>
              )}
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <h4 className="font-bold text-slate-800 text-sm mb-2">ℹ️ Hinweise zum GPS-Tracking:</h4>
              <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                <li>Aktivieren Sie die GPS-Funktion auf Ihrem Smartphone</li>
                <li>Erlauben Sie der App den Zugriff auf Ihren Standort</li>
                <li>Die Position wird automatisch alle paar Sekunden aktualisiert</li>
                <li>Kunde und Zentrale können Ihre Position in Echtzeit verfolgen</li>
                <li>Nach Zustellung wird das Tracking automatisch beendet</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}