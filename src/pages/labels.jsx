import React, { useState, useEffect } from "react";
import { Product } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Printer, Search, Package } from "lucide-react";
import Label from "../components/labels/Label";

export default function Labels() {
  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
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

  const handleSelectProduct = (productId) => {
    setSelectedProducts((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };
  
  const selectAll = () => {
      setSelectedProducts(filteredProducts.map(p => p.id));
  };
  
  const deselectAll = () => {
      setSelectedProducts([]);
  };

  const filteredProducts = products.filter(product =>
    (product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.article_number.toLowerCase().includes(searchTerm.toLowerCase())) &&
    product.status === 'available'
  );
  
  const productsToPrint = selectedProducts.map(id => products.find(p => p.id === id)).filter(Boolean);

  return (
    <>
      <div className="p-6 space-y-6 bg-slate-50 min-h-screen print:hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Etiketten Drucken</h1>
            <p className="text-slate-600 mt-1">Wählen Sie Artikel aus, für die Sie Etiketten drucken möchten.</p>
          </div>
          <Button onClick={() => window.print()} disabled={productsToPrint.length === 0}>
            <Printer className="w-4 h-4 mr-2" />
            Drucken ({productsToPrint.length} Etiketten)
          </Button>
        </div>

        <div className="grid lg:grid-cols-[1fr_2fr] gap-6">
            <Card className="border-0 shadow-sm bg-white">
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <Search className="w-5 h-5 text-slate-400" />
                        <Input
                          placeholder="Artikel suchen..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex justify-between items-center mb-4">
                        <p className="text-sm text-slate-600">{filteredProducts.length} Artikel gefunden</p>
                        <div className="flex gap-2">
                           <Button variant="link" className="p-0 h-auto" onClick={selectAll}>Alle</Button>
                           <Button variant="link" className="p-0 h-auto" onClick={deselectAll}>Keine</Button>
                        </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto space-y-2 pr-2">
                        {loading ? <p>Lade...</p> : filteredProducts.map(product => (
                            <div key={product.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-100">
                                <Checkbox
                                    id={`product-${product.id}`}
                                    checked={selectedProducts.includes(product.id)}
                                    onCheckedChange={() => handleSelectProduct(product.id)}
                                />
                                <label htmlFor={`product-${product.id}`} className="flex-1 text-sm font-medium leading-none cursor-pointer">
                                    <p className="font-bold">{product.name}</p>
                                    <p className="text-xs text-slate-500">{product.article_number}</p>
                                </label>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
            
            <Card className="border-0 shadow-sm bg-white">
                <CardHeader>
                    <CardTitle>Druckvorschau</CardTitle>
                </CardHeader>
                <CardContent>
                    {productsToPrint.length === 0 ? (
                        <div className="text-center py-12">
                            <Package className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-slate-900">Keine Etiketten ausgewählt</h3>
                            <p className="text-slate-600">Wählen Sie links Artikel aus, um eine Vorschau zu sehen.</p>
                        </div>
                    ) : (
                        <div className="max-h-[30rem] overflow-y-auto space-y-2 p-1 bg-slate-100 rounded-lg">
                           {productsToPrint.map(p => <Label key={p.id} product={p} />)}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
      <div className="hidden print:block">
        <div className="flex flex-wrap gap-0">
          {productsToPrint.map(p => <Label key={p.id} product={p} />)}
        </div>
      </div>
    </>
  );
}