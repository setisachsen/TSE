
import React, { useState, useEffect } from "react";
import { Product } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Package, Edit, QrCode } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import ProductForm from "../components/products/ProductForm";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    const data = await Product.list("-created_date");
    setProducts(data);
    setLoading(false);
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.article_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowDialog(true);
  };

  const handleSave = async (productData) => {
    if (editingProduct) {
      await Product.update(editingProduct.id, productData);
    } else {
      await Product.create(productData);
    }
    setShowDialog(false);
    setEditingProduct(null);
    loadProducts();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'sold': return 'bg-red-100 text-red-800';
      case 'reserved': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Artikel Verwaltung</h1>
          <p className="text-slate-600 mt-1">Verwalten Sie Ihr Inventar</p>
        </div>
        <Button 
          onClick={() => setShowDialog(true)}
          className="bg-slate-800 hover:bg-slate-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Neuer Artikel
        </Button>
      </div>

      <Card className="border-0 shadow-sm bg-white">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Search className="w-5 h-5 text-slate-400" />
            <Input
              placeholder="Artikel suchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-6">
        {loading ? (
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600">Lade Artikel...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="text-center py-12">
              <Package className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                Keine Artikel gefunden
              </h3>
              <p className="text-slate-600 mb-4">
                {searchTerm ? 'Keine Artikel entsprechen Ihrer Suche.' : 'Fügen Sie Ihren ersten Artikel hinzu.'}
              </p>
              <Button onClick={() => setShowDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Artikel hinzufügen
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <Card key={product.id} className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg font-bold text-slate-900">{product.name}</CardTitle>
                      <p className="text-sm text-slate-600 mt-1">#{product.article_number}</p>
                    </div>
                    <Badge className={getStatusColor(product.status)}>
                      {product.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-slate-600">Einkaufspreis</p>
                      <p className="font-semibold">€{product.purchase_price?.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-slate-600">Verkaufspreis</p>
                      <p className="font-semibold">€{product.sale_price?.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-slate-600">Bestand</p>
                      <p className="font-semibold">{product.quantity} Stück</p>
                    </div>
                    <div>
                      <p className="text-slate-600">Kategorie</p>
                      <p className="font-semibold">{product.category || '-'}</p>
                    </div>
                     <div>
                      <p className="text-slate-600">Einbau-Art</p>
                      <p className="font-semibold">{product.installation_type || '-'}</p>
                    </div>
                  </div>
                  
                  {(product.serial_number || product.fd_number) && (
                    <div className="pt-2 border-t text-sm space-y-1">
                      {product.serial_number && (
                        <div>
                          <p className="text-slate-600">Seriennummer</p>
                          <p className="font-mono text-xs">{product.serial_number}</p>
                        </div>
                      )}
                      {product.fd_number && (
                        <div>
                          <p className="text-slate-600">FD-Nummer</p>
                          <p className="font-mono text-xs">{product.fd_number}</p>
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div className="flex gap-2 pt-4 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(product)}
                      className="flex-1"
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Bearbeiten
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="px-3"
                    >
                      <QrCode className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? 'Artikel bearbeiten' : 'Neuer Artikel'}
            </DialogTitle>
          </DialogHeader>
          <ProductForm
            product={editingProduct}
            onSave={handleSave}
            onCancel={() => {
              setShowDialog(false);
              setEditingProduct(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
