
import React, { useEffect, useState } from "react";
import API from "../services/api";

function Suppliers() {
    const [suppliers, setSuppliers] = useState([]);

    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [address, setAddress] = useState("");

    const [editId, setEditId] = useState(null);

    // GET ALL SUPPLIERS
    const fetchSuppliers = async () => {
        try {
            const response = await API.get("/suppliers");
            setSuppliers(response.data);
        } catch (error) {
            console.error(error);
            alert("Unable to load suppliers!");
        }
    };

    useEffect(() => {
        fetchSuppliers();
    }, []);

    // CLEAR FORM
    const clearForm = () => {
        setName("");
        setPhone("");
        setEmail("");
        setAddress("");
        setEditId(null);
    };

    // ADD OR UPDATE SUPPLIER
    const handleSubmit = async (event) => {
        event.preventDefault();

        const supplierData = {
            supplier_name: name,
            phone: phone,
            email: email,
            address: address
        };

        try {
            if (editId) {
                await API.put(`/suppliers/${editId}`, supplierData);
                alert("Supplier updated successfully!");
            } else {
                await API.post("/suppliers", supplierData);
                alert("Supplier added successfully!");
            }

            clearForm();
            fetchSuppliers();

        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Operation failed!");
        }
    };

    // EDIT SUPPLIER
    const editSupplier = (supplier) => {
        setEditId(supplier.supplier_id);
        setName(supplier.supplier_name);
        setPhone(supplier.phone || "");
        setEmail(supplier.email || "");
        setAddress(supplier.address || "");
    };

    // DELETE SUPPLIER
    const deleteSupplier = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this supplier?"
        );

        if (!confirmDelete) return;

        try {
            await API.delete(`/suppliers/${id}`);
            alert("Supplier deleted successfully!");
            fetchSuppliers();

        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Unable to delete supplier!");
        }
    };

    return (
        <div className="section">

            <h2>Supplier Management</h2>

            <h3>{editId ? "Edit Supplier" : "Add New Supplier"}</h3>

            <form onSubmit={handleSubmit}>

                <input
                    type="text"
                    placeholder="Supplier Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

                <input
                    type="tel"
                    placeholder="Phone Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                />

                <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <input
                    type="text"
                    placeholder="Address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                />

                <button type="submit">
                    {editId ? "Update Supplier" : "Add Supplier"}
                </button>

                {editId && (
                    <button type="button" onClick={clearForm}>
                        Cancel
                    </button>
                )}

            </form>

            <h3>Supplier List</h3>

            <table border="1" cellPadding="10" width="100%">

                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Supplier Name</th>
                        <th>Phone</th>
                        <th>Email</th>
                        <th>Address</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>

                    {suppliers.length === 0 ? (
                        <tr>
                            <td colSpan="6" align="center">
                                No suppliers available
                            </td>
                        </tr>
                    ) : (
                        suppliers.map((supplier) => (
                            <tr key={supplier.supplier_id}>
                                <td>{supplier.supplier_id}</td>
                                <td>{supplier.supplier_name}</td>
                                <td>{supplier.phone}</td>
                                <td>{supplier.email}</td>
                                <td>{supplier.address}</td>

                                <td>
                                    <button
                                        onClick={() => editSupplier(supplier)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => deleteSupplier(supplier.supplier_id)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}

                </tbody>

            </table>

        </div>
    );
}

export default Suppliers;
