"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Category, Report } from "../../../../lib/types";
import { fetchCategories, fetchReports } from "../../../../lib/client/api";
import { SectionHeader } from "../../../../components/SectionHeader";
import { StatCard } from "../../../../components/StatCard";

export default function AdminAnalyticsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const load = async () => {
      const data = await fetchReports();
      setReports(data);
      const cats = await fetchCategories();
      setCategories(cats);
    };
    void load();
  }, []);

  const total = reports.length;

  const categoryStats = useMemo(() => {
    const counts = categories.map((category) => ({
      name: category.name,
      count: reports.filter((report) => report.categoryId === category.id).length
    }));
    const sorted = [...counts].sort((a, b) => b.count - a.count);
    const max = Math.max(1, ...counts.map((item) => item.count));
    return { counts: sorted, max };
  }, [reports]);

  const monthlyStats = useMemo(() => {
    const map = new Map<string, number>();
    reports.forEach((report: Report) => {
      const key = new Date(report.createdAt).toLocaleDateString("id-ID", {
        month: "short",
        year: "numeric"
      });
      map.set(key, (map.get(key) ?? 0) + 1);
    });
    return Array.from(map.entries()).map(([label, value]) => ({ label, value }));
  }, [reports]);

  return (
    <div className="space-y-8">
      <SectionHeader
        title="Analitik Laporan"
        subtitle="Ringkasan statistik untuk pengambilan keputusan."
        action={
          <Link href="/admin" className="button-secondary">
            Kembali ke Dashboard
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Laporan" value={total} />
        <StatCard label="Kategori Terbanyak" value={categoryStats.counts[0]?.name ?? "-"} />
        <StatCard label="Rata-rata/bulan" value={monthlyStats.length ? (total / monthlyStats.length).toFixed(1) : 0} />
        <StatCard
          label="Laporan Aktif"
          value={reports.filter((report: Report) => report.status !== "resolved").length}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="text-sm font-semibold text-slate-500">Laporan per Kategori</h3>
          <div className="mt-4 space-y-3">
            {categoryStats.counts.map((item: { name: string; count: number }) => (
              <div key={item.name} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{item.name}</span>
                  <span>{item.count}</span>
                </div>
                <progress
                  className="h-2 w-full overflow-hidden rounded-full accent-secondary"
                  value={item.count}
                  max={categoryStats.max}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-sm font-semibold text-slate-500">Tren Bulanan</h3>
          <div className="mt-4 space-y-3">
            {monthlyStats.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada data.</p>
            ) : (
              monthlyStats.map((item: { label: string; value: number }) => (
                <div key={item.label} className="flex items-center justify-between text-sm">
                  <span>{item.label}</span>
                  <span className="font-semibold text-text">{item.value}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
