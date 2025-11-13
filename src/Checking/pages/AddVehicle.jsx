// src/pages/AddVehicle.jsx
import React, { useState } from "react";
import { supabase } from "../../zoomcarClient";
import VehicleForm from "../components/VehicleForm";
import { useNavigate } from "react-router-dom";

export default function AddVehicle() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleCreate = async (payload) => {
    setLoading(true);
    const { data, error } = await supabase.from("vehicle_pricing").insert([payload]).select("*").single();
    setLoading(false);
    if (error) return alert(error.message);
    navigate("/vehicles");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 mt-10">
      <h1 className="text-2xl font-bold mb-4 text-center">Add Vehicle</h1>
      <VehicleForm onSubmit={handleCreate} submitLabel="Create Vehicle" isLoading={loading}/>
    </div>
  );
}
