// src/pages/VehicleSelection.jsx
import React, { useEffect, useState, useMemo } from "react";
import { supabase } from "../../zoomcarClient";
import { Link } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const durations = [
  { label: "6hr", keyPrice: "final_price_6hr", keyKm: "free_km_6hr", keyDiscount: "discount_6hr", hours: 6 },
  { label: "12hr", keyPrice: "final_price_12hr", keyKm: "free_km_12hr", keyDiscount: "discount_12hr", hours: 12 },
  { label: "18hr", keyPrice: "final_price_18hr", keyKm: "free_km_18hr", keyDiscount: "discount_18hr", hours: 18 },
  { label: "24hr", keyPrice: "final_price_24hr", keyKm: "free_km_24hr", keyDiscount: "discount_24hr", hours: 24 },
];

const generateTimes = () => {
  const times = [];
  for (let h = 0; h < 24; h++) {
    times.push(`${h.toString().padStart(2, "0")}:00`);
    times.push(`${h.toString().padStart(2, "0")}:30`);
  }
  return times;
};
const timeOptions = generateTimes();

function diffHoursMinutes(start, end) {
  if (!start || !end) return { hours: 0, minutes: 0 };
  const diff = Math.max(0, (end - start) / 1000);
  const hours = Math.floor(diff / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  return { hours, minutes };
}

export default function VehicleSelection() {
  const [vehicles, setVehicles] = useState([]);
  const [filterModel, setFilterModel] = useState("");
  const [filterLocation, setFilterLocation] = useState("");
  const [pickupDate, setPickupDate] = useState(new Date());
  const [pickupTime, setPickupTime] = useState("10:00");
  const [dropDate, setDropDate] = useState(new Date());
  const [dropTime, setDropTime] = useState("16:00");
  const [loading, setLoading] = useState(false);
  const [showFilter, setShowFilter] = useState(true);

  useEffect(() => {
    const fetchVehicles = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("vehicle_pricing")
        .select("*")
        .order("id", { ascending: false });
      setLoading(false);
      if (error) console.error(error.message);
      else setVehicles(data || []);
    };
    fetchVehicles();
  }, []);

  const models = useMemo(() => [...new Set(vehicles.map((v) => v.vehicle_model).filter(Boolean))], [vehicles]);
  const locations = useMemo(() => [...new Set(vehicles.map((v) => v.vehicle_location).filter(Boolean))], [vehicles]);

  const filteredVehicles = useMemo(
    () =>
      vehicles.filter(
        (v) =>
          (!filterModel || v.vehicle_model === filterModel) &&
          (!filterLocation || v.vehicle_location === filterLocation)
      ),
    [vehicles, filterModel, filterLocation]
  );

  const pickupDateTime = useMemo(() => {
    const [h, m] = pickupTime.split(":").map(Number);
    const d = new Date(pickupDate);
    d.setHours(h, m, 0, 0);
    return d;
  }, [pickupDate, pickupTime]);

  const dropDateTime = useMemo(() => {
    const [h, m] = dropTime.split(":").map(Number);
    const d = new Date(dropDate);
    d.setHours(h, m, 0, 0);
    return d;
  }, [dropDate, dropTime]);

  const duration = useMemo(() => diffHoursMinutes(pickupDateTime, dropDateTime), [pickupDateTime, dropDateTime]);

  // Determine tier based on duration
  const selectedTier = useMemo(() => {
    return durations.reduce((acc, d) => {
      const totalHours = duration.hours + duration.minutes / 60;
      return totalHours <= d.hours && !acc ? d : acc;
    }, durations[durations.length - 1]);
  }, [duration]);

  return (
    <div className="p-4 max-w-6xl mx-auto mt-14">
      <div className="flex flex-col md:flex-row items-center justify-between mb-4 gap-4">
        <h1 className="text-xl font-bold">Vehicles</h1>
        <Link to="/add" className="bg-green-600 text-white px-3 py-1 rounded">+ Add Vehicle</Link>
      </div>

      <div className="mb-6">
        {showFilter && (
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-4">
            <div className="flex flex-col">
              <label className="mb-1 font-semibold">Model</label>
              <select value={filterModel} onChange={(e) => setFilterModel(e.target.value)} className="p-2 border rounded">
                <option value="">All Models</option>
                {models.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div className="flex flex-col">
              <label className="mb-1 font-semibold">Location</label>
              <select value={filterLocation} onChange={(e) => setFilterLocation(e.target.value)} className="p-2 border rounded">
                <option value="">All Locations</option>
                {locations.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div className="flex flex-col">
              <label className="mb-1 font-semibold">Pick Up Date</label>
              <DatePicker selected={pickupDate} onChange={setPickupDate} dateFormat="dd-MM-yyyy" className="p-2 border rounded" minDate={new Date()} />
            </div>
            <div className="flex flex-col">
              <label className="mb-1 font-semibold">Pick Up Time</label>
              <select value={pickupTime} onChange={(e) => setPickupTime(e.target.value)} className="p-2 border rounded">
                {timeOptions.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="flex flex-col">
              <label className="mb-1 font-semibold">Drop Off Date</label>
              <DatePicker selected={dropDate} onChange={setDropDate} dateFormat="dd-MM-yyyy" className="p-2 border rounded" minDate={pickupDate} />
            </div>
            <div className="flex flex-col">
              <label className="mb-1 font-semibold">Drop Off Time</label>
              <select value={dropTime} onChange={(e) => setDropTime(e.target.value)} className="p-2 border rounded">
                {timeOptions.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>

      {loading ? <div>Loading...</div> : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredVehicles.map((v) => {
            const price = v[selectedTier.keyPrice] ?? "-";
            const freeKm = v[selectedTier.keyKm] ?? "-";
            const discount = v[selectedTier.keyDiscount] ?? 0;
            return (
              <div key={v.id} className="border rounded-lg p-4 shadow hover:shadow-lg transition bg-white">
                {v.vehicle_image ? (
                  <img src={v.vehicle_image} alt={v.vehicle_model} className="w-full h-40 object-cover rounded mb-3" />
                ) : (
                  <div className="w-full h-40 bg-gray-200 rounded mb-3 flex items-center justify-center text-gray-500">No Image</div>
                )}
                <h2 className="text-lg font-semibold">{v.vehicle_model}</h2>
                <p className="text-sm">No: {v.vehicle_number}</p>
                <p className="text-sm">Location: {v.vehicle_location || "N/A"}</p>
                <p className="text-sm">Free KM: {freeKm}</p>
                <p className="text-sm">Discount: {discount}%</p>
                <p className="text-sm font-semibold">Final Price: ₹{price}</p>
                <div className="flex gap-2 mt-3">
                  <Link to={`/edit/${v.id}`} className="px-3 py-1 bg-yellow-500 rounded text-white text-sm">Edit</Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
