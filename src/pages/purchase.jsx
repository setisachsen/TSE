
import React, { useState, useEffect } from "react";
import { Purchase } from "@/api/entities";
import { Product } from "@/api/entities";
import { Company } from "@/api/entities";
import { Supplier } from "@/api/entities"; // Added Supplier import
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Plus, X, Minus, ShoppingBag, Euro, User, Package, Printer } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export default function PurchasePage() {
    const [purchaseItems, setPurchaseItems] = useState([]);
    const [supplierName, setSupplierName] = useState("");
    const [supplierContact, setSupplierContact] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("cash");
    const [notes, setNotes] = useState("");
    const [company, setCompany] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [purchaseComplete, setPurchaseComplete] = useState(false);
    const [lastPurchase, setLastPurchase] = useState(null);
    const [nextArticleNumber, setNextArticleNumber] = useState(1000); // Initialize with a default starting number

    // New state variables for supplier management
    const [suppliers, setSuppliers] = useState([]);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [showSupplierDialog, setShowSupplierDialog] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            const [companyData, suppliersData] = await Promise.all([
                Company.list(),
                Supplier.list() // Fetch suppliers
            ]);
            if (companyData.length > 0) {
              setCompany(companyData[0]);
              // Check if next_article_number exists on the company object and update state
              if(companyData[0].next_article_number) {
                setNextArticleNumber(companyData[0].next_article_number);
              }
            }
            setSuppliers(suppliersData); // Set fetched suppliers
        };
        loadData();
    }, []);

    const addNewItem = () => {
        // Fünfstellige Artikelnummer mit führenden Nullen
        const articleNumber = String(nextArticleNumber).padStart(5, '0');
        const newItem = {
            id: Date.now(),
            article_number: articleNumber,
            name: "",
            description: "",
            quantity: 1,
            price: 0,
            total: 0
        };
        setPurchaseItems([...purchaseItems, newItem]);
        setNextArticleNumber(prev => prev + 1);
    };

    const updateItem = (id, field, value) => {
        setPurchaseItems(items => 
            items.map(item => {
                if (item.id === id) {
                    const updatedItem = { ...item, [field]: value };
                    if (field === 'quantity' || field === 'price') {
                        updatedItem.total = updatedItem.quantity * updatedItem.price;
                    }
                    return updatedItem;
                }
                return item;
            })
        );
    };

    const removeItem = (id) => {
        setPurchaseItems(items => items.filter(item => item.id !== id));
    };

    const totalAmount = purchaseItems.reduce((sum, item) => sum + item.total, 0);

    const handleCompletePurchase = async () => {
        if (purchaseItems.length === 0 || !supplierName) return;
        setIsProcessing(true);

        try {
            const purchaseData = {
                purchase_number: `A${Date.now()}`,
                supplier_name: supplierName,
                supplier_contact: supplierContact,
                items: purchaseItems.map(item => ({
                    article_number: item.article_number, // Include article number in purchase items
                    name: item.name,
                    description: item.description,
                    quantity: item.quantity,
                    price: item.price,
                    total: item.total
                })),
                total_amount: totalAmount,
                purchase_date: new Date().toISOString().split('T')[0],
                payment_method: paymentMethod,
                notes: notes
            };

            const purchase = await Purchase.create(purchaseData);

            // Artikel ins Inventar aufnehmen
            for (const item of purchaseItems) {
                if (item.name.trim()) {
                    await Product.create({
                        article_number: item.article_number, // Bereits fünfstellig formatiert
                        name: item.name,
                        description: item.description,
                        purchase_price: item.price,
                        sale_price: item.price * 1.3, // 30% Aufschlag als Standard
                        quantity: item.quantity,
                        supplier: supplierName,
                        status: "available",
                        qr_code: item.article_number // Nur die Zahl als QR
                    });
                }
            }
            
            // Artikelnummer-Zähler aktualisieren
            if (company) {
                await Company.update(company.id, { next_article_number: nextArticleNumber });
            }

            setLastPurchase(purchase);
            setPurchaseComplete(true);
            
            // Formular zurücksetzen
            setPurchaseItems([]);
            setSupplierName("");
            setSupplierContact("");
            setNotes("");
            setSelectedSupplier(null); // Reset selected supplier

        } catch (error) {
            console.error("Fehler beim Abschließen des Ankaufs:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleSupplierSelect = (supplierId) => {
        const supplier = suppliers.find(s => s.id === supplierId);
        if (supplier) {
            setSelectedSupplier(supplier);
            setSupplierName(supplier.name);
            setSupplierContact(supplier.contact || ""); // Use contact or empty string
        } else {
            // If user somehow deselects or clears the selection
            setSelectedSupplier(null);
            setSupplierName("");
            setSupplierContact("");
        }
    };

    return (
        <div className="h-screen flex flex-col bg-slate-50">
            <header className="p-4 border-b bg-white">
                <h1 className="text-2xl font-bold text-slate-900">Ankauf / Waren einkaufen</h1>
            </header>
            
            <div className="flex-1 grid md:grid-cols-[1fr_400px] gap-4 p-4 overflow-hidden">
                <div className="flex flex-col gap-4 overflow-y-auto">
                    <Card className="border-0 shadow-sm bg-white">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="w-5 h-5" /> Lieferanten-Informationen
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label>Lieferant auswählen oder neu anlegen</Label>
                                <div className="flex gap-2">
                                    <Select 
                                        value={selectedSupplier?.id} 
                                        onValueChange={handleSupplierSelect}
                                    >
                                        <SelectTrigger className="flex-1">
                                            <SelectValue placeholder="Lieferant wählen..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {suppliers.map(s => (
                                                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <Button type="button" onClick={() => setShowSupplierDialog(true)}>
                                        <Plus className="w-4 h-4 mr-2" />
                                        Neu
                                    </Button>
                                </div>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <Label>Lieferant/Verkäufer Name *</Label>
                                    <Input
                                        placeholder="Name des Verkäufers"
                                        value={supplierName}
                                        onChange={(e) => {
                                            setSupplierName(e.target.value);
                                            if (selectedSupplier) setSelectedSupplier(null); // Clear selected if user types
                                        }}
                                        required
                                    />
                                </div>
                                <div>
                                    <Label>Kontakt Information</Label>
                                    <Input
                                        placeholder="Telefon, E-Mail"
                                        value={supplierContact}
                                        onChange={(e) => {
                                            setSupplierContact(e.target.value);
                                            if (selectedSupplier) setSelectedSupplier(null); // Clear selected if user types
                                        }}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="flex-1 border-0 shadow-sm bg-white overflow-hidden flex flex-col">
                        <CardHeader className="border-b">
                            <div className="flex items-center justify-between">
                                <CardTitle className="flex items-center gap-2">
                                    <Package className="w-5 h-5" /> Artikel
                                </CardTitle>
                                <Button onClick={addNewItem} size="sm">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Artikel hinzufügen
                                </Button>
                            </div>
                        </CardHeader>
                        <ScrollArea className="flex-1">
                            <CardContent className="p-4">
                                {purchaseItems.length === 0 ? (
                                    <div className="text-center py-8">
                                        <Package className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                                        <p className="text-slate-500">Keine Artikel hinzugefügt</p>
                                        <Button onClick={addNewItem} className="mt-4">
                                            <Plus className="w-4 h-4 mr-2" />
                                            Ersten Artikel hinzufügen
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {purchaseItems.map((item) => (
                                            <Card key={item.id} className="border border-slate-200">
                                                <CardContent className="p-4">
                                                    <div className="space-y-4">
                                                        <div className="flex items-start justify-between">
                                                            <div className="flex-1 grid gap-4">
                                                                <div>
                                                                    <Label>Artikelnummer *</Label>
                                                                    <Input
                                                                        placeholder="Artikelnummer"
                                                                        value={item.article_number}
                                                                        onChange={(e) => updateItem(item.id, 'article_number', e.target.value)}
                                                                    />
                                                                </div>
                                                                <div>
                                                                    <Label>Artikelname *</Label>
                                                                    <Input
                                                                        placeholder="Artikelname"
                                                                        value={item.name}
                                                                        onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                                                                    />
                                                                </div>
                                                            </div>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => removeItem(item.id)}
                                                                className="text-red-500 hover:text-red-700 ml-2"
                                                            >
                                                                <X className="w-4 h-4" />
                                                            </Button>
                                                        </div>
                                                        <div>
                                                            <Label>Beschreibung</Label>
                                                            <Input
                                                                placeholder="Beschreibung"
                                                                value={item.description}
                                                                onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                                                            />
                                                        </div>
                                                        <div className="grid grid-cols-3 gap-4">
                                                            <div>
                                                                <Label>Menge</Label>
                                                                <Input
                                                                    type="number"
                                                                    min="1"
                                                                    value={item.quantity}
                                                                    onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 1)}
                                                                />
                                                            </div>
                                                            <div>
                                                                <Label>Preis pro Stück (€)</Label>
                                                                <Input
                                                                    type="number"
                                                                    step="0.01"
                                                                    min="0"
                                                                    value={item.price}
                                                                    onChange={(e) => updateItem(item.id, 'price', parseFloat(e.target.value) || 0)}
                                                                />
                                                            </div>
                                                            <div>
                                                                <Label>Gesamt</Label>
                                                                <div className="flex items-center h-10 px-3 border rounded-md bg-slate-50">
                                                                    <span className="font-semibold">€{item.total.toFixed(2)}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </ScrollArea>
                    </Card>
                </div>

                <Card className="hidden md:flex flex-col border-0 shadow-sm bg-white">
                    <CardHeader className="border-b">
                        <CardTitle className="flex items-center gap-2">
                            <ShoppingBag className="w-5 h-5" /> Ankauf Zusammenfassung
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 p-4 space-y-4 overflow-y-auto">
                        <div className="space-y-4">
                            <div>
                                <Label>Zahlungsart</Label>
                                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="cash">Bar</SelectItem>
                                        <SelectItem value="card">Karte</SelectItem>
                                        <SelectItem value="transfer">Überweisung</SelectItem>
                                        <SelectItem value="other">Sonstiges</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            
                            <div>
                                <Label>Notizen</Label>
                                <Textarea
                                    placeholder="Zusätzliche Notizen zum Ankauf..."
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    rows={3}
                                />
                            </div>

                            <div className="border-t pt-4">
                                <div className="flex justify-between items-center text-sm text-slate-600 mb-2">
                                    <span>Artikel:</span>
                                    <span>{purchaseItems.length}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm text-slate-600 mb-4">
                                    <span>Gesamtmenge:</span>
                                    <span>{purchaseItems.reduce((sum, item) => sum + item.quantity, 0)} Stück</span>
                                </div>
                                <div className="flex justify-between items-center text-xl font-bold">
                                    <span>Gesamtbetrag:</span>
                                    <span>€{totalAmount.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                    <div className="p-4 border-t mt-auto">
                        <Button 
                            className="w-full bg-blue-600 hover:bg-blue-700 text-lg py-6"
                            disabled={purchaseItems.length === 0 || !supplierName || isProcessing}
                            onClick={handleCompletePurchase}
                        >
                            {isProcessing ? "Verarbeite..." : "Ankauf abschließen"}
                        </Button>
                        <p className="text-center text-sm text-slate-500 mt-2">
                            Artikel werden automatisch ins Inventar aufgenommen
                        </p>
                    </div>
                </Card>
            </div>

            <Dialog open={purchaseComplete} onOpenChange={setPurchaseComplete}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-blue-600">
                            <ShoppingBag className="w-6 h-6"/> Ankauf erfolgreich!
                        </DialogTitle>
                    </DialogHeader>
                    <div className="py-4 text-center">
                        <p>Ankauf <span className="font-bold">{lastPurchase?.purchase_number}</span> wurde erfolgreich abgeschlossen.</p>
                        <p className="text-slate-600 mt-2">Alle Artikel wurden ins Inventar aufgenommen.</p>
                    </div>
                    <DialogFooter>
                        <Button 
                            onClick={() => window.open(`/purchase-receipt?id=${lastPurchase.id}`, '_blank')}
                            variant="outline"
                        >
                            <Printer className="w-4 h-4 mr-2" />
                            Beleg drucken
                        </Button>
                        <Button onClick={() => setPurchaseComplete(false)}>Schließen</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* New Supplier Dialog */}
            <Dialog open={showSupplierDialog} onOpenChange={setShowSupplierDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Neuer Lieferant</DialogTitle>
                    </DialogHeader>
                    <SupplierForm
                        onSave={async (data) => {
                            const newSupplier = await Supplier.create({
                                ...data,
                                supplier_number: `L${Date.now()}` // Simple supplier_number generation
                            });
                            setSuppliers([...suppliers, newSupplier]);
                            setSelectedSupplier(newSupplier);
                            setSupplierName(newSupplier.name);
                            setSupplierContact(newSupplier.contact || "");
                            setShowSupplierDialog(false);
                        }}
                        onCancel={() => setShowSupplierDialog(false)}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
}

function SupplierForm({ onSave, onCancel }) {
    const [formData, setFormData] = useState({
        name: "",
        contact: "",
        address: "",
        id_type: "none",
        id_number: "",
        notes: ""
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <Label>Name *</Label>
                <Input
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                />
            </div>
            <div>
                <Label>Kontakt (Telefon/E-Mail)</Label>
                <Input
                    value={formData.contact}
                    onChange={(e) => setFormData({...formData, contact: e.target.value})}
                />
            </div>
            <div>
                <Label>Adresse (optional)</Label>
                <Textarea
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    rows={2}
                />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label>Ausweis-Art (optional)</Label>
                    <Select value={formData.id_type} onValueChange={(value) => setFormData({...formData, id_type: value})}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">Keine Angabe</SelectItem>
                            <SelectItem value="ausweis">Personalausweis</SelectItem>
                            <SelectItem value="reisepass">Reisepass</SelectItem>
                            <SelectItem value="other">Sonstiges</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div>
                    <Label>Ausweis-Nummer (optional)</Label>
                    <Input
                        value={formData.id_number}
                        onChange={(e) => setFormData({...formData, id_number: e.target.value})}
                        placeholder="T1234567890"
                    />
                </div>
            </div>
            <div>
                <Label>Notizen</Label>
                <Textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    rows={2}
                />
            </div>
            <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={onCancel}>
                    Abbrechen
                </Button>
                <Button type="submit">Speichern</Button>
            </div>
        </form>
    );
}
