import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Printer, Tag, Image as ImageIcon, Plus, X, Upload } from "lucide-react";

const SIGN_TYPES = [
  { value: "SALE", label: "SALE", color: "#EF4444", bgColor: "#FEE2E2" },
  { value: "SUPER SALE", label: "SUPER SALE", color: "#DC2626", bgColor: "#FCA5A5" },
  { value: "MEGA SALE", label: "MEGA SALE", color: "#B91C1C", bgColor: "#DC2626" },
  { value: "ANGEBOT", label: "ANGEBOT", color: "#2563EB", bgColor: "#DBEAFE" },
  { value: "SONDERPREIS", label: "SONDERPREIS", color: "#16A34A", bgColor: "#BBF7D0" },
  { value: "REDUZIERT", label: "REDUZIERT", color: "#EA580C", bgColor: "#FED7AA" },
  { value: "NEU", label: "NEU", color: "#7C3AED", bgColor: "#E9D5FF" },
  { value: "AKTION", label: "AKTION", color: "#DB2777", bgColor: "#FBCFE8" }
];

const DEFAULT_STOCK_IMAGES = [
  "https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1603712725038-9c0e4f46ec97?w=400&h=300&fit=crop"
];

export default function SaleSignsPage() {
  const [products, setProducts] = useState([]);
  const [company, setCompany] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [signType, setSignType] = useState("SALE");
  const [customImage, setCustomImage] = useState("");
  const [useStockImage, setUseStockImage] = useState(true);
  const [selectedStockImage, setSelectedStockImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [productsData, companyData] = await Promise.all([
      base44.entities.Product.list("-created_date"),
      base44.entities.Company.list().then(res => res[0] || null)
    ]);
    setProducts(productsData.filter(p => p.status === 'available'));
    setCompany(companyData);

    const availableStockImages = companyData?.stock_images && companyData.stock_images.length > 0
      ? companyData.stock_images
      : DEFAULT_STOCK_IMAGES;

    if (selectedStockImage && availableStockImages.includes(selectedStockImage)) {
      // Keep current selection
    } else if (availableStockImages.length > 0) {
      setSelectedStockImage(availableStockImages[0]);
    } else {
      setSelectedStockImage('');
    }

    setLoading(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleAddStockImage = async () => {
    if (!newImageUrl.trim() || !company) return;

    const currentImages = company.stock_images || [];
    if (currentImages.includes(newImageUrl)) {
      console.warn("Image already exists.");
      setNewImageUrl("");
      return;
    }

    const updatedImages = [...currentImages, newImageUrl];

    await base44.entities.Company.update(company.id, {
      stock_images: updatedImages
    });

    setNewImageUrl("");
    loadData();
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file || !company) return;

    // Dateigröße prüfen (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("Datei ist zu groß. Maximum 5MB erlaubt.");
      return;
    }

    // Dateityp prüfen
    if (!file.type.startsWith('image/')) {
      alert("Bitte nur Bilddateien hochladen (JPG, PNG, etc.)");
      return;
    }

    setUploading(true);

    try {
      // Bild hochladen mit Core.UploadFile Integration
      const result = await base44.integrations.Core.UploadFile({ file });
      
      if (result.file_url) {
        const currentImages = company.stock_images || [];
        const updatedImages = [...currentImages, result.file_url];

        await base44.entities.Company.update(company.id, {
          stock_images: updatedImages
        });

        // Automatisch das neu hochgeladene Bild auswählen
        setSelectedStockImage(result.file_url);
        setUseStockImage(true);
        
        loadData();
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert("Fehler beim Hochladen des Bildes. Bitte versuchen Sie es erneut.");
    } finally {
      setUploading(false);
      // Input zurücksetzen
      event.target.value = '';
    }
  };

  const handleRemoveStockImage = async (imageUrlToRemove) => {
    if (!company) return;

    const currentImages = company.stock_images || [];
    const updatedImages = currentImages.filter(img => img !== imageUrlToRemove);

    await base44.entities.Company.update(company.id, {
      stock_images: updatedImages
    });

    if (selectedStockImage === imageUrlToRemove) {
      setSelectedStockImage(updatedImages[0] || '');
    }
    loadData();
  };

  const selectedSignType = SIGN_TYPES.find(t => t.value === signType);
  const displayImage = useStockImage ? selectedStockImage : customImage;

  const stockImages = company?.stock_images && company.stock_images.length > 0
    ? company.stock_images
    : DEFAULT_STOCK_IMAGES;

  return (
    <>
      <div className="p-6 space-y-6 bg-slate-50 min-h-screen print:hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Verkaufsaufsteller erstellen</h1>
            <p className="text-slate-600 mt-1">Professionelle A4-Aufsteller für Ihre Angebote</p>
          </div>
          <Button onClick={handlePrint} disabled={!selectedProduct}>
            <Printer className="w-4 h-4 mr-2" />
            A4 Drucken
          </Button>
        </div>

        <div className="grid lg:grid-cols-[1fr_600px] gap-6">
          {/* Einstellungen */}
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="w-5 h-5" />
                Aufsteller-Einstellungen
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Artikel auswählen *</Label>
                <Select value={selectedProduct?.id} onValueChange={(id) => setSelectedProduct(products.find(p => p.id === id))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Artikel wählen..." />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map(p => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} - €{p.sale_price?.toFixed(2)} (#{p.article_number})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Aufsteller-Typ</Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-2">
                  {SIGN_TYPES.map(type => (
                    <button
                      key={type.value}
                      onClick={() => setSignType(type.value)}
                      className={`p-3 rounded-lg border-2 transition-all font-bold text-sm ${
                        signType === type.value
                          ? 'border-slate-800 scale-105 shadow-lg'
                          : 'border-slate-200 hover:border-slate-400'
                      }`}
                      style={{
                        backgroundColor: type.bgColor,
                        color: type.color
                      }}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" />
                  Bild
                </Label>
                <div className="space-y-4 mt-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      id="stock-image"
                      checked={useStockImage}
                      onChange={() => setUseStockImage(true)}
                    />
                    <Label htmlFor="stock-image">Vorlagenbild verwenden</Label>
                  </div>

                  {useStockImage && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-3 gap-3">
                        {stockImages.map((img, idx) => (
                          <div key={idx} className="relative group">
                            <img
                              src={img}
                              alt={`Vorlage ${idx + 1}`}
                              className={`cursor-pointer rounded-lg border-4 hover:scale-105 transition-transform ${
                                selectedStockImage === img ? 'border-blue-500' : 'border-transparent'
                              }`}
                              onClick={() => setSelectedStockImage(img)}
                            />
                            {company?.stock_images && company.stock_images.includes(img) && (
                              <Button
                                size="icon"
                                variant="destructive"
                                className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveStockImage(img);
                                }}
                              >
                                <X className="w-3 h-3" />
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Bild hochladen */}
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <Label className="font-bold text-blue-800 mb-2 block">📤 Neues Bild hochladen</Label>
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center gap-2">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              disabled={uploading}
                              className="hidden"
                              id="image-upload"
                            />
                            <label htmlFor="image-upload" className="flex-1">
                              <Button 
                                type="button"
                                variant="outline" 
                                className="w-full"
                                disabled={uploading}
                                onClick={() => document.getElementById('image-upload').click()}
                              >
                                <Upload className="w-4 h-4 mr-2" />
                                {uploading ? 'Wird hochgeladen...' : 'Datei auswählen'}
                              </Button>
                            </label>
                          </div>
                          <p className="text-xs text-blue-700">
                            JPG, PNG oder andere Bildformate (max. 5MB)
                          </p>
                        </div>
                      </div>

                      {/* Oder URL hinzufügen */}
                      <div className="p-4 bg-slate-50 rounded-lg border">
                        <Label className="font-bold text-slate-700 mb-2 block">🔗 Oder Bild-URL hinzufügen</Label>
                        <div className="flex gap-2">
                          <Input
                            placeholder="https://example.com/bild.jpg"
                            value={newImageUrl}
                            onChange={(e) => setNewImageUrl(e.target.value)}
                            className="flex-1"
                          />
                          <Button onClick={handleAddStockImage} size="icon" disabled={!newImageUrl.trim()}>
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      id="custom-image"
                      checked={!useStockImage}
                      onChange={() => setUseStockImage(false)}
                    />
                    <Label htmlFor="custom-image">Eigene Bild-URL</Label>
                  </div>

                  {!useStockImage && (
                    <Input
                      placeholder="https://example.com/bild.jpg"
                      value={customImage}
                      onChange={(e) => setCustomImage(e.target.value)}
                    />
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Vorschau */}
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader>
              <CardTitle>Vorschau (A4)</CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedProduct ? (
                <div className="flex items-center justify-center h-[600px] bg-slate-100 rounded-lg">
                  <p className="text-slate-500">Wählen Sie einen Artikel aus</p>
                </div>
              ) : (
                <div className="sign-preview" style={{ transform: 'scale(0.7)', transformOrigin: 'top center' }}>
                  <SaleSignTemplate
                    product={selectedProduct}
                    signType={selectedSignType}
                    image={displayImage}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Druck-Version */}
      <div className="hidden print:block">
        {selectedProduct && (
          <SaleSignTemplate
            product={selectedProduct}
            signType={selectedSignType}
            image={displayImage}
          />
        )}
      </div>

      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          body {
            margin: 0;
            padding: 0;
          }
        }
      `}</style>
    </>
  );
}

function SaleSignTemplate({ product, signType, image }) {
  return (
    <div className="sale-sign" style={{
      width: '210mm',
      height: '297mm',
      backgroundColor: 'white',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'Arial, sans-serif',
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Header mit Typ */}
      <div style={{
        backgroundColor: signType.color,
        color: 'white',
        padding: '40px',
        textAlign: 'center',
        fontSize: '72px',
        fontWeight: 'bold',
        letterSpacing: '8px',
        textShadow: '4px 4px 8px rgba(0,0,0,0.3)',
        clipPath: 'polygon(0 0, 100% 0, 100% 85%, 0 100%)'
      }}>
        {signType.value}
      </div>

      {/* Bild */}
      {image && (
        <div style={{
          flex: '1',
          backgroundImage: `url(${image})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative',
          minHeight: '400px'
        }}>
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '100px',
            background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)'
          }}></div>
        </div>
      )}

      {/* Produktinfo */}
      <div style={{
        padding: '40px',
        backgroundColor: 'white',
        borderTop: `8px solid ${signType.color}`
      }}>
        <h2 style={{
          fontSize: '48px',
          fontWeight: 'bold',
          margin: '0 0 20px 0',
          color: '#1F2937'
        }}>
          {product.name}
        </h2>
        {product.description && (
          <p style={{
            fontSize: '24px',
            color: '#6B7280',
            margin: '0 0 30px 0',
            lineHeight: '1.5'
          }}>
            {product.description}
          </p>
        )}
        <div style={{
          fontSize: '96px',
          fontWeight: 'bold',
          color: signType.color,
          textAlign: 'center',
          padding: '30px',
          backgroundColor: signType.bgColor,
          borderRadius: '20px',
          marginTop: '20px'
        }}>
          €{product.sale_price?.toFixed(2)}
        </div>
      </div>

      {/* Footer mit Artikelnummer */}
      <div style={{
        padding: '20px 40px',
        backgroundColor: '#F3F4F6',
        borderTop: '2px solid #E5E7EB',
        textAlign: 'center',
        fontSize: '18px',
        color: '#6B7280'
      }}>
        Artikelnummer: #{product.article_number}
        {product.category && ` • ${product.category}`}
      </div>
    </div>
  );
}