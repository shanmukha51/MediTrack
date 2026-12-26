
import React, { useEffect, useState } from "react";
import API from "../services/api";

function Sales() {
    const [medicines, setMedicines] = useState([]);
    const [sales, setSales] = useState([]);

    const [medicineId, setMedicineId] = useState("");
    const [quantity, setQuantity] = useState("");

    // LOAD MEDICINES AND STOCK
    const fetchMedicines = async () => {
        try {
            const response = await API.get("/sales/options");
            setMedicines(response.data);
        } catch (error) {
            console.error(error);
            alert("Unable to load medicines!");
        }
    };

    // LOAD SALES HISTORY
    const fetchSales = async () => {
        try {
            const response = await API.get("/sales");
            setSales(response.data);
        } catch (error) {
            console.error(error);
            alert("Unable to load sales history!");
        }
    };

    useEffect(() => {
        fetchMedicines();
        fetchSales();
    }, []);

    // SELECTED MEDICINE
    const selectedMedicine = medicines.find(
        (medicine) => medicine.medicine_id === Number(medicineId)
    );

    const availableStock = Number(
        selectedMedicine?.available_stock || 0
    );

    // ESTIMATED TOTAL
    const estimatedTotal = Number(quantity || 0) *
        Number(selectedMedicine?.selling_price || 0);

    // COMPLETE SALE
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!medicineId || !quantity || Number(quantity) <= 0) {
            alert("Please select a medicine and enter a valid quantity.");
            return;
        }

        if (Number(quantity) > availableStock) {
            alert(`Insufficient stock! Available stock: ${availableStock}`);
            return;
        }

        try {
            const response = await API.post("/sales", {
                medicine_id: Number(medicineId),
                quantity: Number(quantity)
            });

            alert(
                response.data.message +
                "\nTotal Amount: ₹" +
                response.data.total_amount
            );

            setMedicineId("");
            setQuantity("");

            fetchMedicines();
            fetchSales();

        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ||
                "Unable to complete sale!"
            );
            fetchMedicines();
        }
    };

    return (
        <div className="section">

            <h2>Sales Management</h2>

            <h3>New Sale</h3>

            <form onSubmit={handleSubmit}>

                <select
                    value={medicineId}
                    onChange={(e) => {
                        setMedicineId(e.target.value);
                        setQuantity("");
                    }}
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
                    type="number"
                    placeholder="Available Stock"
                    value={availableStock}
                    readOnly
                />

                <input
                    type="number"
                    placeholder="Quantity"
                    min="1"
                    max={availableStock}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                />

                <button
                    type="submit"
                    disabled={
                        !medicineId ||
                        availableStock === 0 ||
                        !quantity ||
                        Number(quantity) > availableStock
                    }
                >
                    Complete Sale
                </button>

            </form>

            <h3>Estimated Total</h3>

            <h2>₹{estimatedTotal.toFixed(2)}</h2>

            <h3>Sales History</h3>

            <table border="1" cellPadding="10" width="100%">

                <thead>
                    <tr>
                        <th>Sale ID</th>
                        <th>Date</th>
                        <th>Medicine</th>
                        <th>Quantity</th>
                        <th>Total Amount</th>
                    </tr>
                </thead>

                <tbody>

                    {sales.length === 0 ? (
                        <tr>
                            <td colSpan="5" align="center">
                                No sales available
                            </td>
                        </tr>
                    ) : (
                        sales.map((sale) => (
                            <tr key={sale.sale_id}>
                                <td>{sale.sale_id}</td>

                                <td>
                                    {new Date(sale.sale_date).toLocaleString("en-IN")}
                                </td>

                                <td>{sale.medicines}</td>

                                <td>{sale.total_quantity}</td>

                                <td>
                                    ₹{Number(sale.total_amount).toFixed(2)}
                                </td>
                            </tr>
                        ))
                    )}

                </tbody>

            </table>

        </div>
    );
}

export default Sales;
