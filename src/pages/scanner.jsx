import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScanLine, Search, Package, AlertTriangle, Camera, X } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function Scanner() {
    const [scanInput, setScanInput] = useState("");
    const [scannedProduct, setScannedProduct] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [company, setCompany] = useState(null);
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [stream, setStream] = useState(null);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    
    useEffect(() => {
        loadCompany();
        return () => {
            stopCamera();
        };
    }, []);

    const loadCompany = async () => {
        const companies = await base44.entities.Company.list();
        if (companies.length > 0) {
            setCompany(companies[0]);
        }
    };

    const handleSearch = async (articleNumber) => {
        const searchValue = articleNumber || scanInput;
        if (!searchValue) return;
        setLoading(true);
        setError("");
        setScannedProduct(null);

        try {
            const results = await base44.entities.Product.filter({ article_number: searchValue });
            if (results.length > 0) {
                setScannedProduct(results[0]);
                setScanInput("");
            } else {
                setError(`Kein Artikel mit der Nummer "${searchValue}" gefunden.`);
            }
        } catch (e) {
            setError("Fehler bei der Artikelsuche.");
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    facingMode: "environment",
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                } 
            });
            
            setStream(mediaStream);
            setIsCameraActive(true);
            setError("");
            
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
                videoRef.current.onloadedmetadata = () => {
                    videoRef.current.play().catch(err => {
                        console.error("Video play error:", err);
                        setError("Kamera konnte nicht gestartet werden.");
                    });
                };
            }
        } catch (err) {
            setError("Kamera-Zugriff wurde verweigert oder nicht unterstützt. Bitte erlauben Sie den Kamera-Zugriff in Ihren Browser-Einstellungen.");
            console.error("Kamera-Fehler:", err);
            setIsCameraActive(false);
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setIsCameraActive(false);
    };

    const captureAndScan = async () => {
        if (!videoRef.current || !canvasRef.current) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        setError("Hinweis: Echte QR-Code-Erkennung erfordert zusätzliche Bibliotheken (z.B. jsQR). Bitte geben Sie die Artikelnummer manuell ein oder verwenden Sie einen USB-Scanner.");
    };
    
    const getStatusColor = (status) => {
        switch (status) {
          case 'available': return 'bg-green-100 text-green-800';
          case 'sold': return 'bg-red-100 text-red-800';
          case 'reserved': return 'bg-yellow-100 text-yellow-800';
          default: return 'bg-gray-100 text-gray-800';
        }
    };

    const scannerType = company?.scanner_type || "camera";
    const showCamera = scannerType === "camera" || scannerType === "both";

    return (
        <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">QR Scanner</h1>
                <p className="text-slate-600 mt-1">Artikelinformationen schnell abrufen</p>
            </div>
            
            {/* Manuelle Eingabe - IMMER verfügbar */}
            <Card className="border-0 shadow-sm bg-white">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ScanLine className="w-5 h-5"/>
                        Artikelnummer eingeben
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex gap-2">
                        <Input
                            placeholder="Artikelnummer eingeben (z.B. 00492)"
                            value={scanInput}
                            onChange={(e) => setScanInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                            className="flex-1"
                            autoFocus
                        />
                        <Button onClick={() => handleSearch()} disabled={loading}>
                            {loading ? "Suche..." : <Search className="w-4 h-4" />}
                        </Button>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                        {scannerType === "usb" || scannerType === "both" 
                            ? "Für USB-Scanner: Scannen Sie den QR-Code, die Nummer wird automatisch eingefügt" 
                            : "Geben Sie die Artikelnummer manuell ein"}
                    </p>
                </CardContent>
            </Card>

            {showCamera && (
                <Card className="border-0 shadow-sm bg-white">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Camera className="w-5 h-5"/>
                            Kamera-Scanner
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {!isCameraActive ? (
                            <Button onClick={startCamera} className="w-full">
                                <Camera className="w-4 h-4 mr-2" />
                                Kamera aktivieren
                            </Button>
                        ) : (
                            <div className="space-y-4">
                                <div className="relative bg-black rounded-lg overflow-hidden" style={{ minHeight: '300px' }}>
                                    <video
                                        ref={videoRef}
                                        autoPlay
                                        playsInline
                                        muted
                                        className="w-full h-auto"
                                        style={{ maxHeight: '500px', objectFit: 'contain' }}
                                    />
                                    <canvas ref={canvasRef} className="hidden" />
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={stopCamera}
                                        className="absolute top-2 right-2 bg-black/50 text-white hover:bg-black/70"
                                    >
                                        <X className="w-4 h-4" />
                                    </Button>
                                    
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <div className="border-4 border-green-400 rounded-lg" style={{ width: '250px', height: '250px' }}>
                                            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white"></div>
                                            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white"></div>
                                            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white"></div>
                                            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white"></div>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button onClick={captureAndScan} className="flex-1">
                                        <ScanLine className="w-4 h-4 mr-2" />
                                        QR-Code scannen
                                    </Button>
                                    <Button onClick={stopCamera} variant="outline">
                                        Beenden
                                    </Button>
                                </div>
                                <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
                                    <p className="text-sm text-blue-700">
                                        💡 <strong>Tipp:</strong> Richten Sie die Kamera auf den QR-Code im grünen Rahmen und klicken Sie auf "Scannen"
                                    </p>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {error && (
                <Card className="border-red-200 bg-red-50 shadow-sm">
                    <CardContent className="p-4 flex items-center gap-4">
                        <AlertTriangle className="w-8 h-8 text-red-500 flex-shrink-0" />
                        <div>
                           <p className="font-bold text-red-800">Hinweis</p>
                           <p className="text-red-700 text-sm">{error}</p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {scannedProduct && (
                 <Card className="border-0 shadow-sm bg-white">
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg font-bold text-slate-900">{scannedProduct.name}</CardTitle>
                          <p className="text-sm text-slate-600 mt-1">#{scannedProduct.article_number}</p>
                        </div>
                        <Badge className={getStatusColor(scannedProduct.status)}>
                          {scannedProduct.status === 'available' ? 'Verfügbar' : 
                           scannedProduct.status === 'sold' ? 'Verkauft' : 'Reserviert'}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-slate-600">Einkaufspreis</p>
                          <p className="font-semibold">€{scannedProduct.purchase_price?.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-slate-600">Verkaufspreis</p>
                          <p className="font-semibold">€{scannedProduct.sale_price?.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-slate-600">Bestand</p>
                          <p className="font-semibold">{scannedProduct.quantity} Stück</p>
                        </div>
                        <div>
                          <p className="text-slate-600">Kategorie</p>
                          <p className="font-semibold">{scannedProduct.category || '-'}</p>
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-4 border-t">
                        <Button variant="outline" onClick={() => setScannedProduct(null)}>
                          Neuer Scan
                        </Button>
                        <Button asChild>
                            <Link to={createPageUrl('sell')}>Zur Kasse</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
            )}
            
            {!scannedProduct && !error && !loading && !isCameraActive && (
                 <Card className="border-0 shadow-sm bg-white">
                    <CardContent className="text-center py-12">
                      <Package className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">
                        Bereit zum Scannen
                      </h3>
                      <p className="text-slate-600 text-sm">
                        Geben Sie eine Artikelnummer ein{showCamera && " oder aktivieren Sie die Kamera"}
                      </p>
                    </CardContent>
                  </Card>
            )}

        </div>
    );
}