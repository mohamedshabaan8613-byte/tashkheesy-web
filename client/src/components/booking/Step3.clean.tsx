import React, { useState } from "react";
import type { AvailableSlotRecord } from "@/integrations/supabase/bookingSchemaTypes";
import { RIYADH_NOTE, riyadhDateKey, riyadhDateLabel, riyadhTimeLabel } from "@/lib/riyadhTime";

interface Props {
  booking: any;
  setBooking: React.Dispatch<React.SetStateAction<any>>;
  availableSlots: AvailableSlotRecord[];
  onContinue: () => void;
}

export default function Step3Clean({
  booking,
  setBooking,
  availableSlots,
  onContinue,
}: Props) {
  const [showForm, setShowForm] = useState(false);

  // ─────────────────────────────────────────────
  // CLEAN GROUPING (ONLY SOURCE OF TRUTH)
  // ─────────────────────────────────────────────
   const groupedSlots = (availableSlots || [])
  .filter((s) => s.status === "AVAILABLE")
  .sort(
    (a, b) =>
      new Date(a.start_time).getTime() -
      new Date(b.start_time).getTime()
  )
  .reduce((acc: Record<string, any[]>, slot) => {
    const start = new Date(slot.start_time);
        

    const dateKey = riyadhDateKey(slot.start_time);

   if (!acc[dateKey]) {
  acc[dateKey] = [];
}   

    const timeLabel = riyadhTimeLabel(slot.start_time);
    const exists = acc[dateKey].some(
      (s) => s.time === timeLabel
    );

    if (!exists) {
      acc[dateKey].push({
        id: slot.id,
        time: timeLabel,
      });
    }

    return acc;
  }, {});    

  const dates = Object.keys(groupedSlots).slice(0, 14);
  const slots = groupedSlots[booking.date] || [];

  const canProceed =
    booking.date &&
    booking.time &&
    booking.name &&
    booking.email &&
    booking.phone;

  return (
    <div className="space-y-6">

      {/* DATE */}
      <div>
        <h3 className="font-bold mb-2">اختر التاريخ</h3>

        <div className="grid grid-cols-2 gap-2">
          {dates.map((d) => (
            <button
              key={d}
              onClick={() =>
                setBooking((b: any) => ({
                  ...b,
                  date: d,
                  time: null,
                }))
              }
              className="p-3 border rounded"
              style={{
                background: booking.date === d ? "#DFF3F1" : "white",
              }}
            >
              {riyadhDateLabel(d)}
            </button>
          ))}
        </div>
      </div>

      {/* TIME */}
      <div>
        <h3 className="font-bold mb-2">اختر الوقت</h3>
        <p className="text-sm text-slate-500 mb-2">جميع المواعيد {RIYADH_NOTE}</p>

        <div className="grid grid-cols-2 gap-2">
          {slots.map((s) => (
            <button
              key={s.id}
              onClick={() =>
                setBooking((b: any) => ({
                  ...b,
                  time: s.id,
                }))
              }
              className="p-3 border rounded"
              style={{
                background: booking.time === s.id ? "#DFF3F1" : "white",
              }}
            >
              {s.time}
            </button>
          ))}
        </div>
      </div>

      {/* USER INFO */}
      <div className="space-y-2">
        <input
          placeholder="الاسم"
          value={booking.name || ""}
          onChange={(e) =>
            setBooking((b: any) => ({
              ...b,
              name: e.target.value,
            }))
          }
          className="border p-2 w-full"
        />

        <input
          placeholder="الإيميل"
          value={booking.email || ""}
          onChange={(e) =>
            setBooking((b: any) => ({
              ...b,
              email: e.target.value,
            }))
          }
          className="border p-2 w-full"
        />

        <input
          placeholder="الجوال"
          value={booking.phone || ""}
          onChange={(e) =>
            setBooking((b: any) => ({
              ...b,
              phone: e.target.value,
            }))
          }
          className="border p-2 w-full"
        />
      </div>

      {/* CONTINUE */}
      <button
        onClick={onContinue}
        disabled={!canProceed}
        className="w-full p-3 text-white rounded"
        style={{
          background: canProceed ? "#1E4E8C" : "#ccc",
        }}
      >
        متابعة الحجز
      </button>
    </div>
  );
}
