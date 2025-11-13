import React, { useState, useMemo } from "react";

export default function VehicleForm({ initialData = {}, onSubmit, submitLabel = "Save Vehicle", isLoading = false }) {
  const [form, setForm] = useState({
    vehicle_number: initialData.vehicle_number || "",
    vehicle_model: initialData.vehicle_model || "",
    vehicle_location: initialData.vehicle_location || "",
    mileage: initialData.mileage ?? "",
    extra_km_charges: initialData.extra_km_charges ?? "",
    price_6hr: initialData.price_6hr ?? "",
    free_km_6hr: initialData.free_km_6hr ?? "",
    discount_6hr: initialData.discount_6hr ?? 0,
    price_12hr: initialData.price_12hr ?? "",
    free_km_12hr: initialData.free_km_12hr ?? "",
    discount_12hr: initialData.discount_12hr ?? 0,
    price_18hr: initialData.price_18hr ?? "",
    free_km_18hr: initialData.free_km_18hr ?? "",
    discount_18hr: initialData.discount_18hr ?? 0,
    price_24hr: initialData.price_24hr ?? "",
    free_km_24hr: initialData.free_km_24hr ?? "",
    discount_24hr: initialData.discount_24hr ?? 0,
    gst_percentage: initialData.gst_percentage ?? 18,
    block_status: initialData.block_status || "active",
    remarks: initialData.remarks || "",
    daily_prices: initialData.daily_prices || Array.from({ length: 30 }, (_, i) => ({
      day: i + 1,
      base_price: 0,
      discount: 0,
      new_base: 0,
      final_price: 0,
      free_km: 0,
    })),
  });

  const num = (v) => {
    if (v === "" || v === null || v === undefined) return null;
    const n = Number(String(v).replace(/,/g, ""));
    return Number.isFinite(n) ? n : null;
  };

  const computeFinal = (base, gst, discount) => {
    const b = num(base);
    const g = num(gst) ?? 18;
    const d = num(discount) ?? 0;
    if (b === null) return "";
    const withGST = b * (1 + g / 100);
    const withDiscount = withGST * (1 - d / 100);
    return (Math.round(withDiscount * 100) / 100).toFixed(2);
  };

  const finalPrices = useMemo(() => ({
    final_6hr: computeFinal(form.price_6hr, form.gst_percentage, form.discount_6hr),
    final_12hr: computeFinal(form.price_12hr, form.gst_percentage, form.discount_12hr),
    final_18hr: computeFinal(form.price_18hr, form.gst_percentage, form.discount_18hr),
    final_24hr: computeFinal(form.price_24hr, form.gst_percentage, form.discount_24hr),
  }), [
    form.price_6hr, form.price_12hr, form.price_18hr, form.price_24hr,
    form.gst_percentage,
    form.discount_6hr, form.discount_12hr, form.discount_18hr, form.discount_24hr
  ]);

  const handleChange = (key) => (e) => {
    const value = e?.target ? e.target.value : e;
    setForm((s) => ({ ...s, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    const payload = {
      ...form,
      daily_prices: form.daily_prices
    };
    await onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-6xl mx-auto p-6 bg-white rounded-xl shadow-lg space-y-6">
      
      <h2 className="text-2xl font-bold text-gray-800">Vehicle Details</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { label: "Vehicle Number", key: "vehicle_number" },
          { label: "Vehicle Model", key: "vehicle_model" },
          { label: "Location", key: "vehicle_location" },
          { label: "Mileage", key: "mileage" },
          { label: "Extra KM Charges", key: "extra_km_charges" },
          { label: "GST %", key: "gst_percentage" },
        ].map((item) => (
          <input
            key={item.key}
            placeholder={item.label}
            value={form[item.key]}
            onChange={handleChange(item.key)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none w-full"
          />
        ))}
      </div>

      <div className="mt-6">
        <h3 className="text-xl font-semibold mb-2">6/12/18/24 hr Pricing</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {["6","12","18","24"].map(h => (
            <div key={h} className="p-4 border rounded-lg shadow-sm space-y-2 hover:shadow-md transition">
              <h4 className="font-semibold text-gray-700">{h} hr</h4>
              <input
                type="number"
                placeholder={`Price ${h}hr`}
                value={form[`price_${h}hr`]}
                onChange={handleChange(`price_${h}hr`)}
                className="w-full border px-2 py-1 rounded focus:ring-1 focus:ring-blue-300"
              />
              <input
                type="number"
                placeholder={`Free KM ${h}hr`}
                value={form[`free_km_${h}hr`]}
                onChange={handleChange(`free_km_${h}hr`)}
                className="w-full border px-2 py-1 rounded focus:ring-1 focus:ring-blue-300"
              />
              <input
                type="number"
                placeholder={`Discount ${h}hr`}
                value={form[`discount_${h}hr`]}
                onChange={handleChange(`discount_${h}hr`)}
                className="w-full border px-2 py-1 rounded focus:ring-1 focus:ring-blue-300"
              />
              <p className="text-sm text-green-700 font-semibold">Final: ₹{finalPrices[`final_${h}hr`]}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6">
        <h3 className="text-xl font-semibold mb-2">1–30 Day Pricing</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-300 rounded-lg overflow-hidden">
            <thead className="bg-gray-100">
              <tr>
                {["Day","Base","Discount %","New Base","Final","Free KM"].map((th, idx) => (
                  <th key={idx} className="px-3 py-2 text-left text-gray-700 font-medium">{th}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {form.daily_prices.map((d,i) => (
                <tr key={i} className="border-b hover:bg-gray-50 transition">
                  <td className="px-2 py-1">{d.day}</td>
                  <td className="px-2 py-1">
                    <input type="number" value={d.base_price} onChange={e => {
                      const upd=[...form.daily_prices]; upd[i].base_price=Number(e.target.value)||0; setForm({...form,daily_prices:upd});
                    }} className="w-full border rounded px-1 py-1 focus:ring-1 focus:ring-blue-300"/>
                  </td>
                  <td className="px-2 py-1">
                    <input type="number" value={d.discount} onChange={e => {
                      const upd=[...form.daily_prices]; upd[i].discount=Number(e.target.value)||0; setForm({...form,daily_prices:upd});
                    }} className="w-full border rounded px-1 py-1 focus:ring-1 focus:ring-blue-300"/>
                  </td>
                  <td className="px-2 py-1">{d.new_base?.toFixed(2)||0}</td>
                  <td className="px-2 py-1">{d.final_price?.toFixed(2)||0}</td>
                  <td className="px-2 py-1">
                    <input type="number" value={d.free_km} onChange={e => {
                      const upd=[...form.daily_prices]; upd[i].free_km=Number(e.target.value)||0; setForm({...form,daily_prices:upd});
                    }} className="w-full border rounded px-1 py-1 focus:ring-1 focus:ring-blue-300"/>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded shadow-md hover:shadow-lg transition"
      >
        {submitLabel}
      </button>
    </form>
  );
}
