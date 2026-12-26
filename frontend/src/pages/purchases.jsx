
import React, { useEffect, useState } from "react";
import API from "../services/api";

function Purchases() {
    const [suppliers, setSuppliers] = useState([]);
    const [medicines, setMedicines] = useState([]);
    const [purchases, setPurchases] = useState([]);

    const [supplierId, setSupplierId] = useState("");
    const [medicineId, setMedicineId] = useState("");
    const [batchNumber, setBatchNumber] = useState("");
    const [quantity, setQuantity] = useState("");
    const [expiryDate, setExpiryDate] = useState("");
    const [purchasePrice, setPurchasePrice] = useState("");
    const [sellingPrice, setSellingPrice] = useState("");

    // LOAD SUPPLIERS AND MEDICINES
    const fetchOptions = async () => {
        try {
            const response = await API.get("/purchases/options");

            setSuppliers(response.data.suppliers);
            setMedicines(response.data.medicines);
        } catch (error) {
            console.error(error);
            alert("Unable to load suppliers and medicines!");
        }
    };

    // LOAD PURCHASE HISTORY
    const fetchPurchases = async () => {
        try {
            const response = await API.get("/purchases");
            setPurchases(response.data);
        } catch (error) {
            console.error(error);
            alert("Unable to load purchases!");
        }
    };

    useEffect(() => {
        fetchOptions();
        fetchPurchases();
    }, []);

    // CLEAR FORM
    const clearForm = () => {
        setSupplierId("");
        setMedicineId("");
        setBatchNumber("");
        setQuantity("");
        setExpiryDate("");
        setPurchasePrice("");
        setSellingPrice("");
    };

    // ADD PURCHASE
    const handleSubmit = async (event) => {
        event.preventDefault();

        const purchaseData = {
            supplier_id: Number(supplierId),
            medicine_id: Number(medicineId),
            batch_number: batchNumber,
            quantity: Number(quantity),
            expiry_date: expiryDate,
            purchase_price: Number(purchasePrice),
            selling_price: Number(sellingPrice)
        };

        try {
            const response = await API.post("/purchases", purchaseData);

            alert(
                response.data.message +
                "\nTotal Amount: ₹" +
                response.data.total_amount
            );

            clearForm();
            fetchPurchases();

        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Unable to add purchase!"
            );
        }
    };

    const totalAmount =
        Number(quantity || 0) * Number(purchasePrice || 0);

    return (
        <div className="section">

            <h2>Purchase Management</h2>

            <h3>Add New Purchase</h3>

            <form onSubmit={handleSubmit}>

                <select
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    required
                >
                    <option value="">Select Supplier</option>

                    {suppliers.map((supplier) => (
                        <option
                            key={supplier.supplier_id}
                            value={supplier.supplier_id}
                        >
                            {supplier.supplier_name}
                        </option>
                    ))}
                </select>

                <select
                    value={medicineId}
                    onChange={(e) => setMedicineId(e.target.value)}
                    required
                >
                    <option value="">Select Medicine</option>

                    {medicines.map((medicine) => (
                        <option
                            key={medicine.medicine_id}
                            value={medicine.medicine_id}
                        >
                            {medicine.medicine_name}
                        </option>
                    ))}
                </select>

                <input
                    type="text"
                    placeholder="Batch Number"
                    value={batchNumber}
                    onChange={(e) => setBatchNumber(e.target.value)}
                    required
                />

                <input
                    type="number"
                    placeholder="Quantity"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                />

                <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    required
                />

                <input
                    type="number"
                    placeholder="Purchase Price"
                    min="0"
                    step="0.01"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    required
                />

                <input
                    type="number"
                    placeholder="Selling Price"
                    min="0"
                    step="0.01"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    required
                />

                <button type="submit">
                    Add Purchase
                </button>

                <button type="button" onClick={clearForm}>
                    Clear
                </button>

            </form>

            <h3>Purchase Total</h3>

            <h2>₹{totalAmount.toFixed(2)}</h2>

            <h3>Purchase History</h3>

            <table border="1" cellPadding="10" width="100%">

                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Date</th>
                        <th>Supplier</th>
                        <th>Medicine</th>
                        <th>Batch Number</th>
                        <th>Quantity</th>
                        <th>Purchase Price</th>
                        <th>Selling Price</th>
                        <th>Expiry Date</th>
                        <th>Total</th>
                    </tr>
                </thead>

                <tbody>
                    {purchases.length === 0 ? (
                        <tr>
                            <td colSpan="10" align="center">
                                No purchases available
                            </td>
                        </tr>
                    ) : (
                        purchases.map((purchase) => (
                            <tr key={purchase.purchase_id}>
                                <td>{purchase.purchase_id}</td>
                                <td>
                                    {purchase.purchase_date
                                        ? new Date(purchase.purchase_date).toLocaleDateString("en-IN")
                                        : ""}
                                </td>
                                <td>{purchase.supplier_name}</td>
                                <td>{purchase.medicine_name}</td>
                                <td>{purchase.batch_number}</td>
                                <td>{purchase.quantity}</td>
                                <td>₹{purchase.purchase_price}</td>
                                <td>₹{purchase.selling_price}</td>
                                <td>
                                    {purchase.expiry_date
                                        ? String(purchase.expiry_date).slice(0, 10)
                                        : ""}
                                </td>
                                <td>
                                    ₹{(
                                        Number(purchase.quantity) *
                                        Number(purchase.purchase_price)
                                    ).toFixed(2)}
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>

            </table>

        </div>
    );
}

export default Purchases;
