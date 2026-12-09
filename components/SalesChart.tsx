"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
export default function SalesChart({ data }: { data: { day: string; revenue: number }[] }) {
  return <div className="card h-72"><ResponsiveContainer><BarChart data={data}>
    <XAxis dataKey="day" /><YAxis /><Tooltip /><Bar dataKey="revenue" fill="#D9A21B" /></BarChart></ResponsiveContainer></div>;
}
