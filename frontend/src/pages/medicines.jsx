
import React, { useEffect, useState } from "react";
import API from "../services/api";

function Medicines() {
    const [medicines, setMedicines] = useState([]);

    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [manufacturer, setManufacturer] = useState("");
    const [reorderLevel, setReorderLevel] = useState(10);

    const [editId, setEditId] = useState(null);

    // FETCH MEDICINES
    const fetchMedicines = async () => {
        try {
            const response = await API.get("/medicines");

            const sortedMedicines = [...response.data].sort(
                (a, b) => a.medicine_id - b.medicine_id
            );

            setMedicines(sortedMedicines);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchMedicines();
    }, []);

    // CLEAR FORM
    const clearForm = () => {
        setName("");
        setCategory("");
        setManufacturer("");
        setReorderLevel(10);
        setEditId(null);
    };

    // ADD OR UPDATE MEDICINE
    const handleSubmit = async (event) => {
        event.preventDefault();

        const medicineData = {
            medicine_name: name,
            category,
            manufacturer,
            reorder_level: Number(reorderLevel)
        };

        try {
            if (editId) {
                await API.put(`/medicines/${editId}`, medicineData);
                alert("Medicine updated successfully!");
            } else {
                await API.post("/medicines", medicineData);
                alert("Medicine added successfully!");
            }

            clearForm();
            fetchMedicines();

        } catch (error) {
            alert("Operation failed!");
            console.error(error);
        }
    };

    // EDIT MEDICINE
    const editMedicine = (medicine) => {
        setEditId(medicine.medicine_id);
        setName(medicine.medicine_name);
        setCategory(medicine.category || "");
        setManufacturer(medicine.manufacturer || "");
        setReorderLevel(medicine.reorder_level);
    };

    // DELETE MEDICINE
    const deleteMedicine = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this medicine?"
        );

        if (!confirmDelete) return;

        try {
            await API.delete(`/medicines/${id}`);
            alert("Medicine deleted successfully!");
            fetchMedicines();
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to delete medicine!"
            );
            console.error(error);
        }
    };

    return (
        <div className="section">

            <h2>Medicine Management</h2>

            <h3>{editId ? "Edit Medicine" : "Add New Medicine"}</h3>

            <form onSubmit={handleSubmit}>

                <input
                    type="text"
                    placeholder="Medicine Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

                <input
                    type="text"
                    placeholder="Category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                />

                <input
                    type="text"
                    placeholder="Manufacturer"
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                />

                <input
                    type="number"
                    placeholder="Reorder Level"
                    min="0"
                    value={reorderLevel}
                    onChange={(e) => setReorderLevel(e.target.value)}
                />

                <button type="submit">
                    {editId ? "Update Medicine" : "Add Medicine"}
                </button>

                {editId && (
                    <button type="button" onClick={clearForm}>
                        Cancel
                    </button>
                )}

            </form>

            <h3>Medicine List</h3>

            <table border="1" cellPadding="10" width="100%">

                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Medicine Name</th>
                        <th>Category</th>
                        <th>Manufacturer</th>
                        <th>Reorder Level</th>
                        <th>Stock</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {medicines.map((medicine) => (
                        <tr key={medicine.medicine_id}>
                            <td>{medicine.medicine_id}</td>
                            <td>{medicine.medicine_name}</td>
                            <td>{medicine.category}</td>
                            <td>{medicine.manufacturer}</td>
                            <td>{medicine.reorder_level}</td>
                            <td>{medicine.stock}</td>

                            <td>
                                <button
                                    onClick={() => editMedicine(medicine)}
                                >
                                    Edit
                                </button>

                                <button
                                    onClick={() =>
                                        deleteMedicine(medicine.medicine_id)
                                    }
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>

            </table>

        </div>
    );
}

export default Medicines;
