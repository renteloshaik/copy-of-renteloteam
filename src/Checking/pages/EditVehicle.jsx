// src/pages/EditVehicle.jsx
import React, { useEffect, useState } from "react";
import { supabase } from "../../zoomcarClient";
import VehicleForm from "../components/VehicleForm";
import { useNavigate, useParams } from "react-router-dom";

export default function EditVehicle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initial, setInitial] = useState(null);
  const [fetchError, setFetchError] = useState(null);

  useEffect(() => {
    if (!id) {
      setFetchError("No vehicle ID provided in URL.");
      return;
    }

    const fetchVehicle = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("vehicle_pricing")
        .select("*")
        .eq("id", id)
        .single();
      setLoading(false);

      if (error) setFetchError(error.message || "Vehicle not found");
      else setInitial(data);
    };

    fetchVehicle();
  }, [id]);

  const handleUpdate = async (payload) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("vehicle_pricing")
        .update(payload)
        .eq("id", id)
        .select("*")
        .single();
      setLoading(false);

      if (error) return { error };
      navigate("/vehicles");
      return { success: true, data };
    } catch (err) {
      setLoading(false);
      return { error: { message: err.message || "Update failed" } };
    }
  };

  if (fetchError) {
    return (
      <div className="p-6 mt-14">
        <div className="bg-red-100 p-4 rounded text-red-800">{fetchError}</div>
      </div>
    );
  }

  if (!initial) {
    return (
      <div className="p-6 mt-14">
        <div className="text-gray-500">Loading vehicle data...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 mt-14">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Edit Vehicle</h1>
        <div className="bg-white p-4 rounded shadow">
          <VehicleForm
            initialData={initial}
            onSubmit={handleUpdate}
            submitLabel="Update Vehicle"
            isLoading={loading}
          />
        </div>
      </div>
    </div>
  );
}
