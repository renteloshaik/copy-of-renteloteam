// src/components/VehicleCard.jsx
import React from "react";
import { Link } from "react-router-dom";

const VehicleCard = ({ vehicle }) => {
  return (
    <div className="border rounded-lg p-4 shadow-sm hover:shadow-md transition duration-300 bg-white w-full sm:w-[48%] lg:w-[30%]">
      <h2 className="text-xl font-semibold text-gray-800">{vehicle.vehicle_model}</h2>
      <p className="text-gray-500 text-sm mb-2">{vehicle.vehicle_number}</p>

      <p className="text-gray-600">
        <span className="font-medium">Location:</span> {vehicle.vehicle_location || "N/A"}
      </p>

      <div className="flex justify-between mt-2 text-sm text-gray-600">
        <p><span className="font-medium">Mileage:</span> {vehicle.mileage || "N/A"} km/l</p>
        <p><span className="font-medium">Free KM:</span> {vehicle.free_km_limit || "N/A"} km</p>
      </div>

      <p className="text-sm text-gray-600 mt-1">
        <span className="font-medium">Extra KM:</span> ₹{vehicle.extra_km_charges || "N/A"}/km
      </p>

      <div className="mt-3">
        <p className="text-gray-700 font-semibold mb-1">Rental Pricing (Incl. GST):</p>
        <ul className="text-sm text-gray-600 space-y-1">
          {vehicle.final_price_6hr && <li>✅ 6 Hours: ₹{vehicle.final_price_6hr}</li>}
          {vehicle.final_price_12hr && <li>✅ 12 Hours: ₹{vehicle.final_price_12hr}</li>}
          {vehicle.final_price_18hr && <li>✅ 18 Hours: ₹{vehicle.final_price_18hr}</li>}
          {vehicle.final_price_24hr && <li>✅ 24 Hours: ₹{vehicle.final_price_24hr}</li>}
        </ul>
      </div>

      {vehicle.remarks && (
        <p className="mt-3 text-xs italic text-gray-500">Note: {vehicle.remarks}</p>
      )}

      <div className="mt-4">
        <Link
          to={`/edit/${vehicle.id}`}
          className="bg-yellow-500 text-white px-3 py-1 rounded text-sm"
        >
          Edit
        </Link>
      </div>
    </div>
  );
};

export default VehicleCard;
