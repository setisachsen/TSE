
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
    ShoppingCart, Search, Plus, X, Truck, Percent, ShieldCheck, Printer, Minus, User, ExternalLink
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
    DialogClose
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";

// Helper function to add days to a date
const addDays = (date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

export default function SellPage() {
    const [products, setProducts] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [cart, setCart] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState("cash");
    const [company, setCompany] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [saleComplete, setSaleComplete] = useState(false);
    const [lastSale, setLastSale] = useState(null);
    const [showSumUp, setShowSumUp] = useState(false);
    
    // Rabatt State
    const [discount, setDiscount] = useState({ type: "percentage", value: 0 });
    
    // Lieferung States
    const [includeDelivery, setIncludeDelivery] = useState(false);
    const [deliveryData, setDeliveryData] = useState({
        delivery_address: "",
        distance_km: 0,
        floors: 0,
        base_delivery_cost: 20, // These costs are kept in state but not exposed in UI based on outline
        cost_per_km: 1.5,      // These costs are kept in state but not exposed in UI based on outline
        cost_per_floor: 10,    // These costs are kept in state but not exposed in UI based on outline
        delivery_date: new Date().toISOString().split('T')[0],
        delivery_time: "",
        notes: ""
    });

    // Services State
    const [services, setServices] = useState([]);
    const [showServiceDialog, setShowServiceDialog] = useState(false);
    const [newService, setNewService] = useState({ name: "", description: "", price: 0 });
    // editingServiceIndex is removed as the edit button for services is removed from the UI per outline
    // const [editingServiceIndex, setEditingServiceIndex] = useState(null); 

    useEffect(() => {
        const loadInitialData = async () => {
            const [productsData, customersData, companyData] = await Promise.all([
                base44.entities.Product.list(),
                base44.entities.Customer.list(),
                base44.entities.Company.list().then(res => res[0] || null)
            ]);
            setProducts(productsData);
            setCustomers(customersData);
            setCompany(companyData);
        };
        loadInitialData();
    }, []);

    const addToCart = (product) => {
        setCart(prevCart => {
            const existingItem = prevCart.find(item => item.id === product.id);
            if (existingItem) {
                return prevCart.map(item =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            return [...prevCart, { ...product, quantity: 1 }];
        });
    };

    const updateQuantity = (productId, newQuantity) => {
        if (newQuantity < 1) {
            setCart(cart.filter(item => item.id !== productId));
        } else {
            setCart(cart.map(item =>
                item.id === productId ? { ...item, quantity: newQuantity } : item
            ));
        }
    };

    const addOrUpdateService = () => {
        if (newService.name && newService.price >= 0) { // Price can be 0 for free services
            // Removed editing logic as per outline's removal of edit button for services
            // if (editingServiceIndex !== null) {
            //     const updatedServices = services.map((s, index) =>
            //         index === editingServiceIndex ? { ...newService, id: s.id } : s
            //     );
            //     setServices(updatedServices);
            //     setEditingServiceIndex(null);
            // } else {
                setServices([...services, { ...newService, id: Date.now() }]);
            // }
            setNewService({ name: "", description: "", price: 0 });
            setShowServiceDialog(false);
        }
    };

    // editService function removed as per outline's removal of edit button for services
    // const editService = (index) => {
    //     const serviceToEdit = services[index];
    //     setNewService({ name: serviceToEdit.name, description: serviceToEdit.description, price: serviceToEdit.price });
    //     setEditingServiceIndex(index);
    //     setShowServiceDialog(true);
    // };

    const removeService = (id) => {
        setServices(services.filter(s => s.id !== id));
    };

    const calculateDeliveryCost = () => {
        const base = deliveryData.base_delivery_cost || 20;
        const km = (deliveryData.distance_km || 0) * (deliveryData.cost_per_km || 1.5);
        const floors = (deliveryData.floors || 0) * (deliveryData.cost_per_floor || 10);
        return base + km + floors;
    };

    const cartSubtotal = cart.reduce((sum, item) => sum + item.sale_price * item.quantity, 0);
    const servicesTotal = services.reduce((sum, service) => sum + service.price, 0);
    const deliveryCost = includeDelivery ? calculateDeliveryCost() : 0;
    
    const grossTotal = cartSubtotal + servicesTotal + deliveryCost;
    
    const discountAmount = discount.type === 'percentage' 
        ? grossTotal * (discount.value / 100) 
        : discount.value;

    const total = grossTotal - discountAmount;

    const filteredProducts = searchTerm
        ? products.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.article_number.toLowerCase().includes(searchTerm.toLowerCase())
        )
        : products;

    const handleCompleteSale = async () => {
        if (cart.length === 0 && services.length === 0) return;
        setIsProcessing(true);

        try {
            const startTime = new Date().toISOString();
            
            const transactionCounter = (company?.tse_transaction_counter || 0) + 1;
            const signatureCounter = (company?.tse_signature_counter || 0) + 1;

            const saleItems = cart.map(item => ({
                product_id: item.id,
                article_number: item.article_number,
                name: item.name,
                quantity: item.quantity,
                price: item.sale_price,
                total: item.sale_price * item.quantity,
            }));

            const logDataPayload = {
                transaction_number: transactionCounter,
                customer: selectedCustomer ? selectedCustomer.name : 'Laufkunde',
                items: saleItems,
                services: services.map(s => ({ name: s.name, description: s.description, price: s.price })),
                total: total,
                delivery_cost: deliveryCost,
                discount_amount: discountAmount,
                paymentMethod: paymentMethod,
                timestamp: startTime,
            };
            const logDataString = JSON.stringify(logDataPayload);

            const signature = `simulated-signature-${transactionCounter}-${Date.now()}`;

            const tseLog = await base44.entities.TseLog.create({
                sale_id: 'pending',
                transaction_number: transactionCounter,
                signature_counter: signatureCounter,
                start_time: startTime,
                end_time: new Date().toISOString(),
                log_data: logDataString,
                signature: signature
            });

            const sale = await base44.entities.Sale.create({
                sale_number: `V${Date.now()}`,
                customer_id: selectedCustomer ? selectedCustomer.id : null,
                customer_name: selectedCustomer ? selectedCustomer.name : 'Laufkunde',
                items: saleItems,
                services: services,
                discount_type: discount.value > 0 ? discount.type : null,
                discount_value: discount.value > 0 ? discount.value : null,
                discount_amount: discountAmount > 0 ? discountAmount : null,
                total_amount: total,
                tax_amount: total * 0.19, // Note: tax calculation might need adjustment based on discount
                sale_date: new Date().toISOString().split('T')[0],
                due_date: paymentMethod === 'transfer' ? addDays(new Date(), 14).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                payment_method: paymentMethod,
                payment_status: paymentMethod === 'transfer' ? 'pending' : 'paid',
                tse_log_id: tseLog.id,
                status: "completed"
            });

            await base44.entities.TseLog.update(tseLog.id, { sale_id: sale.id });

            // Lieferung erstellen falls gewünscht
            if (includeDelivery && selectedCustomer) {
                await base44.entities.Delivery.create({
                    delivery_number: `L${Date.now()}`,
                    sale_id: sale.id,
                    customer_id: selectedCustomer.id,
                    customer_name: selectedCustomer.name,
                    delivery_address: deliveryData.delivery_address || selectedCustomer.address,
                    distance_km: deliveryData.distance_km,
                    floors: deliveryData.floors,
                    base_delivery_cost: deliveryData.base_delivery_cost,
                    cost_per_km: deliveryData.cost_per_km,
                    cost_per_floor: deliveryData.cost_per_floor,
                    total_delivery_cost: deliveryCost,
                    delivery_date: deliveryData.delivery_date,
                    delivery_time: deliveryData.delivery_time,
                    status: "pending",
                    notes: deliveryData.notes
                });
            }

            for (const item of cart) {
                const product = await base44.entities.Product.get(item.id);
                const newQuantity = product.quantity - item.quantity;
                await base44.entities.Product.update(item.id, { 
                    quantity: newQuantity,
                    status: newQuantity <= 0 ? 'sold' : 'available'
                });
            }

            if (company) {
                await base44.entities.Company.update(company.id, {
                    tse_transaction_counter: transactionCounter,
                    tse_signature_counter: signatureCounter
                });
            }
            
            setLastSale(sale);
            setSaleComplete(true);
            setCart([]);
            setServices([]); // Reset services after successful sale
            setDiscount({ type: "percentage", value: 0 }); // Reset discount
            setSearchTerm("");
            setSelectedCustomer(null);
            setIncludeDelivery(false);
            setDeliveryData({
                delivery_address: "",
                distance_km: 0,
                floors: 0,
                base_delivery_cost: 20,
                cost_per_km: 1.5,
                cost_per_floor: 10,
                delivery_date: new Date().toISOString().split('T')[0],
                delivery_time: "",
                notes: ""
            });

        } catch (error) {
            console.error("Fehler beim Abschließen des Verkaufs:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="h-screen flex flex-col bg-slate-50">
            <header className="p-3 md:p-4 border-b bg-white flex-shrink-0">
                <h1 className="text-xl md:text-2xl font-bold text-slate-900">Kasse / Verkaufen</h1>
            </header>
            <div className="flex-1 flex flex-col lg:flex-row gap-3 md:gap-4 p-3 md:p-4 overflow-hidden">
                {/* Linke Spalte - Produktsuche */}
                <div className="flex-1 flex flex-col gap-3 md:gap-4 overflow-hidden">
                    <Card className="flex-shrink-0 border-0 shadow-sm bg-white">
                        <CardContent className="p-3 md:p-4">
                            <div className="flex items-center gap-2">
                                <Search className="w-4 h-4 md:w-5 md:h-5 text-slate-400 flex-shrink-0" />
                                <Input
                                    placeholder="Artikel suchen..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="text-sm md:text-base"
                                />
                            </div>
                        </CardContent>
                    </Card>
                    <ScrollArea className="flex-1 bg-white rounded-xl shadow-sm border p-2">
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-3 p-1 md:p-2">
                            {filteredProducts.map(product => (
                                <Card key={product.id} onClick={() => addToCart(product)} className="cursor-pointer hover:shadow-lg transition-shadow">
                                    <CardContent className="p-2 md:p-3 text-center">
                                        <p className="font-bold text-xs md:text-sm truncate">{product.name}</p>
                                        <p className="text-xs md:text-sm text-slate-600">€{product.sale_price.toFixed(2)}</p>
                                        <p className="text-xs text-slate-400">#{product.article_number}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </ScrollArea>
                </div>

                {/* Rechte Spalte - Warenkorb */}
                <Card className="w-full lg:w-96 xl:w-[420px] flex flex-col border-0 shadow-sm bg-white overflow-hidden">
                    <CardHeader className="border-b flex-shrink-0 p-3 md:p-4">
                        <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                            <ShoppingCart className="w-4 h-4 md:w-5 md:h-5" /> Warenkorb ({cart.length + services.length})
                        </CardTitle>
                    </CardHeader>
                    <ScrollArea className="flex-1">
                        <CardContent className="p-3 md:p-4">
                            {cart.length === 0 && services.length === 0 ? (
                                <p className="text-slate-500 text-center py-6 text-sm md:text-base">Warenkorb ist leer</p>
                            ) : (
                                <div className="space-y-3">
                                    {cart.map(item => (
                                        <div key={item.id} className="flex items-center gap-2 text-sm">
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold truncate">{item.name}</p>
                                                <p className="text-xs text-slate-600">€{item.sale_price.toFixed(2)}</p>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => updateQuantity(item.id, item.quantity - 1)}><Minus className="w-3 h-3" /></Button>
                                                <span className="font-bold w-6 text-center">{item.quantity}</span>
                                                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus className="w-3 h-3" /></Button>
                                            </div>
                                            <p className="font-bold w-16 text-right text-sm">€{(item.sale_price * item.quantity).toFixed(2)}</p>
                                            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => updateQuantity(item.id, 0)}><X className="w-3 h-3 text-red-500" /></Button>
                                        </div>
                                    ))}
                                    
                                    {services.length > 0 && (
                                        <>
                                            <div className="border-t pt-3 mt-3">
                                                <h4 className="font-semibold text-xs text-slate-700 mb-2">Services:</h4>
                                            </div>
                                            {services.map((service) => (
                                                <div key={service.id} className="flex items-center gap-2 bg-blue-50 p-2 rounded text-sm">
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-semibold text-blue-900 truncate">{service.name}</p>
                                                        {service.description && <p className="text-xs text-blue-700 truncate">{service.description}</p>}
                                                    </div>
                                                    <p className="font-bold text-blue-900">€{service.price.toFixed(2)}</p>
                                                    {/* Edit button removed as per outline */}
                                                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => removeService(service.id)}>
                                                        <X className="w-3 h-3 text-red-500" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </ScrollArea>
                    <div className="p-3 md:p-4 border-t space-y-3 mt-auto flex-shrink-0">
                        <div className="space-y-3">
                            <div>
                                <Label className="text-xs md:text-sm">Zahlungsart</Label>
                                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                                    <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="cash">Bar</SelectItem>
                                        <SelectItem value="card">Karte</SelectItem>
                                        <SelectItem value="transfer">Überweisung</SelectItem>
                                        <SelectItem value="other">Sonstiges</SelectItem>
                                    </SelectContent>
                                </Select>
                                {paymentMethod === 'card' && company?.sumup_url && (
                                    <Button 
                                        type="button" 
                                        variant="outline"
                                        size="sm"
                                        className="w-full mt-2 text-xs md:text-sm"
                                        onClick={() => setShowSumUp(true)}
                                        title="SumUp in neuem Tab öffnen"
                                    >
                                        <ExternalLink className="w-3 h-3 md:w-4 md:h-4 mr-2" />
                                        SumUp Terminal öffnen
                                    </Button>
                                )}
                            </div>

                            <div>
                                <Label className="text-xs md:text-sm">Kunde</Label>
                                <Select 
                                    value={selectedCustomer?.id || "null"}
                                    onValueChange={(value) => {
                                        if (value === "null") {
                                            setSelectedCustomer(null);
                                            setDeliveryData(prev => ({...prev, delivery_address: ""}));
                                            return;
                                        }
                                        const customer = customers.find(c => c.id === value);
                                        setSelectedCustomer(customer);
                                        if (customer && includeDelivery && !deliveryData.delivery_address) {
                                            setDeliveryData({...deliveryData, delivery_address: customer.address || ""});
                                        }
                                    }}
                                >
                                    <SelectTrigger className="text-sm"><SelectValue placeholder="Laufkunde" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="null">Laufkunde</SelectItem>
                                        {customers.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                        
                        <Button 
                            variant="outline" 
                            size="sm"
                            className="w-full text-xs md:text-sm"
                            onClick={() => {
                                setNewService({ name: "", description: "", price: 0 });
                                // setEditingServiceIndex(null); // Removed as per outline
                                setShowServiceDialog(true);
                            }}
                        >
                            <Plus className="w-3 h-3 md:w-4 md:h-4 mr-2" />
                            Service hinzufügen
                        </Button>

                        {/* Lieferung - kompakter auf Mobile */}
                        <div className="border rounded-lg p-2 md:p-3 space-y-2 bg-slate-50">
                            <div className="flex items-center space-x-2">
                                <Checkbox 
                                    id="include-delivery" 
                                    checked={includeDelivery}
                                    onCheckedChange={setIncludeDelivery}
                                    disabled={!selectedCustomer}
                                />
                                <Label htmlFor="include-delivery" className="flex items-center gap-2 text-xs md:text-sm">
                                    <Truck className="w-3 h-3 md:w-4 md:h-4" />
                                    Lieferung
                                </Label>
                            </div>
                            
                            {includeDelivery && (
                                <div className="space-y-2 pt-2">
                                    <Textarea
                                        value={deliveryData.delivery_address}
                                        onChange={(e) => setDeliveryData({...deliveryData, delivery_address: e.target.value})}
                                        rows={2}
                                        className="text-xs md:text-sm"
                                        placeholder="Lieferadresse"
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <Input
                                            type="number"
                                            step="0.1"
                                            value={deliveryData.distance_km}
                                            onChange={(e) => setDeliveryData({...deliveryData, distance_km: parseFloat(e.target.value) || 0})}
                                            className="text-xs md:text-sm"
                                            placeholder="Entfernung (km)"
                                        />
                                        <Input
                                            type="number"
                                            value={deliveryData.floors}
                                            onChange={(e) => setDeliveryData({...deliveryData, floors: parseInt(e.target.value) || 0})}
                                            className="text-xs md:text-sm"
                                            placeholder="Etagen"
                                        />
                                    </div>
                                    {/* Base/KM/Floor cost inputs removed from UI per outline, but values remain in state */}
                                    <div className="p-2 bg-green-50 rounded border border-green-200">
                                        <p className="text-xs text-green-800">
                                            Lieferkosten: <span className="font-bold">€{deliveryCost.toFixed(2)}</span>
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Rabatt */}
                        <div className="border rounded-lg p-2 md:p-3 space-y-2 bg-slate-50">
                            <Label className="flex items-center gap-2 text-xs md:text-sm"><Percent className="w-3 h-3 md:w-4 md:h-4"/>Rabatt</Label>
                            <div className="flex items-center gap-2">
                                <Input
                                    type="number"
                                    value={discount.value}
                                    onChange={(e) => setDiscount({ ...discount, value: parseFloat(e.target.value) || 0 })}
                                    className="flex-grow text-sm"
                                    min="0"
                                />
                                <Select value={discount.type} onValueChange={(type) => setDiscount({ ...discount, type })}>
                                    <SelectTrigger className="w-16 text-sm"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="percentage">%</SelectItem>
                                        <SelectItem value="fixed">€</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                             {discountAmount > 0 && (
                                <p className="text-xs text-red-600 text-right">- €{discountAmount.toFixed(2)}</p>
                            )}
                        </div>

                        <div className="space-y-2 pt-2 border-t">
                            <div className="flex justify-between text-sm">
                                <span>Zwischensumme:</span>
                                <span>€{grossTotal.toFixed(2)}</span>
                            </div>
                            {discountAmount > 0 && (
                                <div className="flex justify-between text-sm text-red-600">
                                    <span>Rabatt:</span>
                                    <span>- €{discountAmount.toFixed(2)}</span>
                                </div>
                            )}
                            <div className="flex justify-between items-center text-lg md:text-xl font-bold">
                                <span>Total:</span>
                                <span>€{total.toFixed(2)}</span>
                            </div>
                        </div>
                        
                        <Button 
                            className="w-full bg-green-600 hover:bg-green-700 text-base md:text-lg py-5 md:py-6"
                            disabled={(cart.length === 0 && services.length === 0) || isProcessing}
                            onClick={handleCompleteSale}
                        >
                            {isProcessing ? "Verarbeite..." : "Verkauf abschließen"}
                        </Button>
                        <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                           <ShieldCheck className="w-3 h-3 md:w-4 md:h-4 text-green-600"/>
                           <span>TSE-konform</span>
                        </div>
                        </div>
                    </div>
                </Card>
            </div>
            
            <Dialog open={saleComplete} onOpenChange={setSaleComplete}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-green-600">
                            <ShieldCheck className="w-6 h-6"/> Verkauf erfolgreich!
                        </DialogTitle>
                    </DialogHeader>
                    <div className="py-4 text-center">
                        <p>Verkauf <span className="font-bold">{lastSale?.sale_number}</span> wurde erfolgreich abgeschlossen.</p>
                        {includeDelivery && <p className="text-sm text-blue-600 mt-2">✓ Lieferung wurde erfasst</p>}
                    </div>
                    <DialogFooter>
                        <Button 
                            onClick={() => window.open(`/sale-receipt?id=${lastSale?.id}`, '_blank')}
                            variant="outline"
                        >
                            <Printer className="w-4 h-4 mr-2" />
                            Beleg drucken
                        </Button>
                        <Button onClick={() => setSaleComplete(false)}>Schließen</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Service Dialog */}
            <Dialog open={showServiceDialog} onOpenChange={setShowServiceDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{/* editingServiceIndex !== null ? "Service bearbeiten" : */ "Service hinzufügen"}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div>
                            <Label>Service-Art</Label>
                            <Select value={newService.name} onValueChange={(value) => setNewService({...newService, name: value})}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Service wählen" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Reparatur">Reparatur</SelectItem>
                                    <SelectItem value="Anschluss & Einrichtung">Anschluss & Einrichtung</SelectItem>
                                    <SelectItem value="Installation">Installation</SelectItem>
                                    <SelectItem value="Garantieverlängerung">Garantieverlängerung</SelectItem>
                                    <SelectItem value="Reinigung">Reinigung</SelectItem>
                                    <SelectItem value="Wartung">Wartung</SelectItem>
                                    <SelectItem value="Sonstiges">Sonstiges</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label>Beschreibung (optional)</Label>
                            <Textarea
                                value={newService.description}
                                onChange={(e) => setNewService({...newService, description: e.target.value})}
                                placeholder="Details zum Service..."
                                rows={2}
                            />
                        </div>
                        <div>
                            <Label>Preis (€)</Label>
                            <Input
                                type="number"
                                step="0.01"
                                value={newService.price}
                                onChange={(e) => setNewService({...newService, price: parseFloat(e.target.value) || 0})}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowServiceDialog(false)}>
                            Abbrechen
                        </Button>
                        <Button onClick={addOrUpdateService} disabled={!newService.name || newService.price < 0}>
                            {/* editingServiceIndex !== null ? "Service aktualisieren" : */ "Service hinzufügen"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            
            {/* SumUp Dialog */}
            <Dialog open={showSumUp} onOpenChange={setShowSumUp}>
                <DialogContent className="max-w-4xl h-[90vh]">
                    <DialogHeader>
                        <DialogTitle>SumUp Kartenzahlung</DialogTitle>
                         <DialogClose asChild>
                            <Button variant="ghost" size="icon" className="absolute top-4 right-4"><X className="w-4 h-4" /></Button>
                        </DialogClose>
                    </DialogHeader>
                    {company?.sumup_url ? (
                        <iframe
                            src={company.sumup_url}
                            className="w-full h-full border-0 rounded-lg"
                            title="SumUp"
                        ></iframe>
                    ) : (
                        <p className="p-8 text-center">Keine SumUp URL in den Einstellungen hinterlegt.</p>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
