"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  useAdjustSupportCountMutation,
  useAddSupporterMutation,
  useAddUnitMutation,
  useEditUnitMutation,
  useGetStatsQuery,
  useGetSupportersQuery,
  useGetUnitsQuery,
  useLogoutMutation,
  useRemoveSupporterMutation,
} from "@/lib/api";
import type { Unit } from "@/lib/campaign-api";
import Skeleton from "@/components/Skeleton";
import CountUp from "@/components/CountUp";

export default function ManageClient() {
  const router = useRouter();
  const [unit, setUnit] = useState("");
  const [unitSearch, setUnitSearch] = useState("");
  const [newUnit, setNewUnit] = useState("");
  const [newIsWingCommittee, setNewIsWingCommittee] = useState(false);
  const [newQuota, setNewQuota] = useState("");
  const [editingUnitName, setEditingUnitName] = useState<string | null>(null);
  const [unitError, setUnitError] = useState("");
  const unitDialog = useRef<HTMLDialogElement>(null);
  const countDialog = useRef<HTMLDialogElement>(null);
  const [selectedUnit, setSelectedUnit] = useState("");
  const [countToAdd, setCountToAdd] = useState("");
  const [countError, setCountError] = useState("");
  const [adjustmentMode, setAdjustmentMode] = useState<"add" | "subtract">("add");
  const [notice, setNotice] = useState("");
  const {
    data: stats,
    isError: statsError,
    isLoading: statsLoading,
  } = useGetStatsQuery();
  const {
    data: supporters = [],
    error: supportersError,
    isLoading: supportersLoading,
  } = useGetSupportersQuery();
  const {
    data: units = [],
    error: unitsError,
    isLoading: unitsLoading,
  } = useGetUnitsQuery();
  const [addUnit, { isLoading: addingUnit }] = useAddUnitMutation();
  const [editUnit, { isLoading: updatingUnit }] = useEditUnitMutation();
  const [adjustSupportCount, { isLoading: savingCount }] =
    useAdjustSupportCountMutation();
  const [addSupporter, { isLoading: adding }] = useAddSupporterMutation();
  const [removeSupporter, { isLoading: removing }] =
    useRemoveSupporterMutation();
  const [logout, { isLoading: loggingOut }] = useLogoutMutation();
  const filteredUnits = units
    .filter((item) => item.name.toLowerCase().includes(unitSearch.trim().toLowerCase()))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  const completedQuotaUnits = units
    .filter((item) => item.quota != null && item.count >= item.quota)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  const selectedUnitData = units.find((item) => item.name === selectedUnit);
  const currentUnitCount = selectedUnitData?.count ?? 0;
  const availableToSubtract = selectedUnitData?.adjustableCount ?? 0;
  const maxAdjustment =
    adjustmentMode === "subtract" ? Math.min(10000, availableToSubtract) : 10000;
  const adjustmentAmount = Number(countToAdd);
  const canPreviewCount =
    /^[1-9]\d*$/.test(countToAdd) &&
    Number.isSafeInteger(adjustmentAmount) &&
    adjustmentAmount <= maxAdjustment;
  const resultingCount = canPreviewCount
    ? currentUnitCount + (adjustmentMode === "subtract" ? -adjustmentAmount : adjustmentAmount)
    : null;
  const unauthorized =
    supportersError &&
    "status" in supportersError &&
    supportersError.status === 401;

  useEffect(() => {
    if (unauthorized) {
      router.replace("/login");
      router.refresh();
    }
  }, [unauthorized, router]);

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!unit.trim() || unit.trim().length > 80) {
      setNotice("Enter a unit name of 1 to 80 characters.");
      return;
    }
    try {
      await addSupporter(unit.trim()).unwrap();
      setUnit("");
      setNotice("Supporter added.");
    } catch {
      setNotice("The supporter could not be added. Please try again.");
    }
  }

  async function saveUnit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newUnit.trim().toUpperCase();
    const quota = newQuota.trim() ? Number(newQuota) : null;
    if (!name || name.length > 80) {
      setUnitError("Enter a unit name of 1 to 80 characters.");
      return;
    }
    if (quota !== null && (!/^[1-9]\d*$/.test(newQuota) || !Number.isSafeInteger(quota))) {
      setUnitError("Enter a positive whole number for the quota, or leave it blank.");
      return;
    }
    try {
      const saved = editingUnitName
        ? await editUnit({ currentName: editingUnitName, name, iswingcommittee: newIsWingCommittee, quota }).unwrap()
        : await addUnit({ name, iswingcommittee: newIsWingCommittee, quota }).unwrap();
      setUnit(saved.name);
      setNotice(editingUnitName ? `${editingUnitName} updated.` : `${saved.name} added.`);
      unitDialog.current?.close();
    } catch (error) {
      setUnitError(
        error &&
          typeof error === "object" &&
          "status" in error &&
          error.status === 409
          ? "This unit already exists."
          : "The unit could not be saved. Please try again.",
      );
    }
  }

  function closeUnitDialog() {
    unitDialog.current?.close();
  }

  function openNewUnitDialog() {
    setEditingUnitName(null);
    setNewUnit("");
    setNewIsWingCommittee(false);
    setNewQuota("");
    setUnitError("");
    unitDialog.current?.showModal();
  }

  function openEditUnitDialog(item: Unit) {
    setEditingUnitName(item.name);
    setNewUnit(item.name);
    setNewIsWingCommittee(item.iswingcommittee);
    setNewQuota(item.quota == null ? "" : String(item.quota));
    setUnitError("");
    unitDialog.current?.showModal();
  }

  function openCountDialog(name: string) {
    setSelectedUnit(name);
    setUnit(name);
    setCountToAdd("1");
    setCountError("");
    setAdjustmentMode("add");
    countDialog.current?.showModal();
  }

  function adjustCount(change: number) {
    const current = Number(countToAdd);
    const next = Math.min(
      maxAdjustment,
      Math.max(1, (Number.isFinite(current) ? current : 0) + change),
    );
    setCountToAdd(String(next));
    setCountError("");
  }

  async function saveSupportCount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^[1-9]\d*$/.test(countToAdd) || Number(countToAdd) > maxAdjustment) {
      setCountError(`Enter a whole number from 1 to ${maxAdjustment}.`);
      return;
    }
    try {
      await adjustSupportCount({
        name: selectedUnit,
        count: Number(countToAdd) * (adjustmentMode === "subtract" ? -1 : 1),
      }).unwrap();
      setNotice(`${countToAdd} ${adjustmentMode === "subtract" ? "subtracted from" : "added to"} ${selectedUnit}.`);
      countDialog.current?.close();
    } catch (error) {
      setCountError(error && typeof error === "object" && "status" in error && error.status === 409
        ? "The count changed. Refresh and check the available correction amount."
        : "The count could not be saved. Please try again.");
    }
  }

  async function remove(id: string) {
    try {
      await removeSupporter(id).unwrap();
      setNotice("Supporter removed.");
    } catch {
      setNotice("The supporter could not be removed. Please try again.");
    }
  }

  async function signOut() {
    try {
      await logout().unwrap();
      window.location.replace("/");
    } catch {
      setNotice("Could not log out. Please try again.");
    }
  }

  const apiError =
    statsError ||
    Boolean(unitsError) ||
    (Boolean(supportersError) && !unauthorized);
  return (
    <main className="min-h-screen bg-[linear-gradient(160deg,#eef3fb,#f8edf3_55%,#fff5f2)] px-4 py-8 font-sans text-[#52263a] md:py-12">
      <div className="mx-auto max-w-4xl">
        <header data-aos="fade-down" className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-[#42aeba]">
              ATTAR CAMPAIGN
            </p>
            <h1 className="mt-2 text-3xl font-bold md:text-4xl">
              Manage campaign
            </h1>
          </div>
          <div className="flex items-center gap-4 text-sm font-semibold">
            <Link href="/" className="text-[#359ca9] hover:underline">
              View campaign
            </Link>
            <button
              onClick={signOut}
              disabled={loggingOut}
              className="rounded-xl border border-[#e8d4dd] bg-white px-4 py-2 hover:bg-[#fff1f5] disabled:opacity-50"
            >
              Log out
            </button>
          </div>
        </header>

        {(apiError || notice) && (
          <div
            role="status"
            className="mt-7 rounded-2xl bg-white px-5 py-4 text-sm shadow-sm"
          >
            {apiError
              ? "Campaign API is unavailable. Check that the backend and MongoDB are running."
              : notice}
          </div>
        )}

         <section
          data-aos="fade-up"
          aria-label="Campaign summary"
          className="mt-7 grid gap-4 md:grid-cols-2"
        >
          <div className="rounded-3xl bg-[linear-gradient(105deg,#e84f73,#f58a7d)] p-6 text-white shadow-[0_13px_26px_rgba(216,70,111,0.2)]">
            <p className="text-sm font-semibold">Total supporters</p>
            <strong className="mt-2 block text-5xl" aria-busy={statsLoading} aria-label={stats ? `${stats.acceptedCount} supporters` : statsLoading ? "Loading supporter count" : "Supporter count unavailable"}>
              {stats || statsLoading ? <CountUp value={stats?.acceptedCount ?? 0} /> : "—"}
            </strong>
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-[0_7px_20px_rgba(98,48,72,0.08)]">
            <h2 className="font-bold">Top units</h2>
            {statsLoading ? (
              <div className="mt-3 grid gap-3" aria-label="Loading top units">
                {[0, 1, 2].map((item) => <Skeleton key={item} className="h-4 w-full" />)}
              </div>
            ) : stats?.topUnits.length ? (
              <ol className="mt-3 grid gap-2">
                {stats.topUnits.map((item) => (
                  <li key={item.name} className="flex justify-between text-sm">
                    <span>{item.name}</span>
                    <strong>{item.count}</strong>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-sm text-[#8a6f7a]">
                No unit counts yet.
              </p>
            )}
          </div>
        </section>

        <section
          data-aos="fade-up"
          className="mt-7 rounded-3xl bg-white p-6 shadow-[0_7px_20px_rgba(98,48,72,0.08)]"
          aria-labelledby="units-title"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 id="units-title" className="text-xl font-bold">
                Units
              </h2>
            </div>
            <button
              type="button"
              onClick={openNewUnitDialog}
              className="min-h-11 rounded-xl bg-[#d84368] px-5 font-bold text-white hover:bg-[#b93054]"
            >
              + Add unit
            </button>
          </div>
          {completedQuotaUnits.length > 0 && (
            <div className="mt-5 rounded-2xl border border-[#b9e4d2] bg-[#effaf4] p-4 text-[#216d55]">
              <strong className="text-sm">Quota completed: {completedQuotaUnits.length}</strong>
              <ul className="mt-2 flex flex-wrap gap-2">
                {completedQuotaUnits.map((item) => (
                  <li key={item.name} className="max-w-full rounded-2xl bg-white px-3 py-1 text-xs font-semibold shadow-sm" style={{ overflowWrap: "anywhere" }}>
                    {item.name} · {item.count}/{item.quota}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-5" role="search">
            <label htmlFor="unit-search" className="sr-only">
              Search units
            </label>
            <input
              id="unit-search"
              type="search"
              value={unitSearch}
              onChange={(event) => setUnitSearch(event.target.value)}
              placeholder="Search units..."
              className="min-h-12 w-full rounded-xl border border-[#e8d4dd] bg-white px-4 outline-none focus:border-[#42aeba]"
            />
          </div>
          {unitsLoading ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2" aria-label="Loading units">
              {[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-[76px] w-full rounded-2xl" />)}
            </div>
          ) : filteredUnits.length ? (
            <ul className="mt-5 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
              {filteredUnits.map((item) => (
                <li key={item.name} className="min-w-0">
                  <div data-aos="fade-up" className={`flex min-h-[76px] w-full min-w-0 overflow-hidden rounded-2xl border transition-colors ${unit === item.name ? "border-[#42aeba] bg-[#edf9fa]" : "border-[#f3dde5] bg-white"}`}>
                    <button
                      type="button"
                      onClick={() => openCountDialog(item.name)}
                      aria-label={`Manage support count for ${item.name}`}
                      className="flex min-w-0 flex-1 flex-col justify-center gap-1 px-3 py-3 text-left hover:bg-[#fff7f9]"
                    >
                      <strong className="block max-w-full text-sm leading-5" style={{ overflowWrap: "anywhere" }}>{item.name}</strong>
                      <span className="text-xs text-[#8a6f7a]">{item.count} supporters{item.quota != null ? ` / ${item.quota} quota` : ""}</span>
                      {item.quota != null && item.count >= item.quota && <span className="text-xs font-bold text-[#216d55]">✓ Quota completed</span>}
                      <span className="text-[11px] text-[#8a6f7a]">Manage support count</span>
                      {item.iswingcommittee && <span className="text-[11px] font-semibold text-[#1f8c9d]">Wing committee</span>}
                    </button>
                    <button type="button" onClick={() => openEditUnitDialog(item)} aria-label={`Edit ${item.name}`} className="shrink-0 border-l border-[#f3dde5] px-3 text-sm font-semibold text-[#b93054] hover:bg-[#fff1f5]">Edit</button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-sm text-[#8a6f7a]">
              {units.length
                  ? "No units match your search."
                  : "No units yet. Add the first unit."}
            </p>
          )}
        </section>

       

        {/* <section className="mt-6 rounded-3xl bg-white p-6 shadow-[0_7px_20px_rgba(98,48,72,0.08)]">
          <h2 className="text-xl font-bold">Add a supporter</h2>
          <p className="mt-1 text-sm text-[#8a6f7a]">
            Each entry adds one supporter to the selected unit.
          </p>
          
        </section> */}
        <dialog
          ref={unitDialog}
          onClose={() => {
            setNewUnit("");
            setNewIsWingCommittee(false);
            setNewQuota("");
            setEditingUnitName(null);
            setUnitError("");
          }}
          aria-labelledby="unit-dialog-title"
          className="m-auto w-[min(92vw,420px)] rounded-3xl border-0 p-0 text-[#52263a] shadow-[0_24px_70px_rgba(53,25,40,0.25)] backdrop:bg-[#190b12]/60"
        >
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-[0.16em] text-[#42aeba]">
                  {editingUnitName ? "EDIT UNIT" : "NEW UNIT"}
                </p>
                <h2 id="unit-dialog-title" className="mt-2 text-2xl font-bold">{editingUnitName ? "Edit unit" : "Add a unit"}</h2>
              </div>
              <button
                type="button"
                onClick={closeUnitDialog}
                aria-label="Close unit dialog"
                className="rounded-lg px-2 py-1 text-xl text-[#8a6f7a] hover:bg-[#fff1f5]"
              >
                ×
              </button>
            </div>
            <form onSubmit={saveUnit} className="mt-6 grid gap-4">
              <label htmlFor="new-unit" className="text-sm font-semibold">
                Unit name
              </label>
              <input
                id="new-unit"
                name="name"
                value={newUnit}
                onChange={(event) => {
                  setNewUnit(event.target.value);
                  setUnitError("");
                }}
                placeholder="e.g. WARD 04"
                required
                maxLength={80}
                className="min-h-12 rounded-xl border border-[#e8d4dd] px-4 outline-none focus:border-[#42aeba]"
              />
              <label className="flex items-center gap-3 rounded-xl border border-[#e8d4dd] bg-[#fffafc] px-4 py-3 text-sm font-semibold">
                <input type="checkbox" name="iswingcommittee" checked={newIsWingCommittee} onChange={(event) => setNewIsWingCommittee(event.target.checked)} className="size-4 accent-[#d84368]" />
                Wing committee
              </label>
              <div>
                <label htmlFor="unit-quota" className="mb-2 block text-sm font-semibold">Quota (optional)</label>
                <input id="unit-quota" name="quota" type="number" min="1" step="1" value={newQuota} onChange={(event) => { setNewQuota(event.target.value); setUnitError(""); }} placeholder="Target supporter count" className="min-h-12 w-full rounded-xl border border-[#e8d4dd] px-4 outline-none focus:border-[#42aeba]" />
                <p className="mt-1 text-xs text-[#8a6f7a]">Leave blank for no quota.</p>
              </div>
              {unitError && (
                <p role="alert" className="text-sm text-[#bf315b]">
                  {unitError}
                </p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeUnitDialog}
                  className="min-h-11 rounded-xl border border-[#e8d4dd] px-4 font-semibold"
                >
                  Cancel
                </button>
                <button
                  disabled={addingUnit || updatingUnit}
                  className="min-h-11 rounded-xl bg-[#d84368] px-5 font-bold text-white disabled:opacity-50"
                >
                  {addingUnit || updatingUnit ? "Saving..." : editingUnitName ? "Save changes" : "Add unit"}
                </button>
              </div>
            </form>
          </div>
        </dialog>
        <dialog
          ref={countDialog}
          onClose={() => {
            setCountToAdd("");
            setCountError("");
            setSelectedUnit("");
          }}
          aria-labelledby="count-dialog-title"
          className="m-auto w-[min(92vw,420px)] rounded-3xl border-0 p-0 text-[#52263a] shadow-[0_24px_70px_rgba(53,25,40,0.25)] backdrop:bg-[#190b12]/60"
        >
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-[0.16em] text-[#42aeba]">
                  {selectedUnit}
                </p>
                <h2 id="count-dialog-title" className="mt-2 text-2xl font-bold">
                  Manage support count
                </h2>
              </div>
              <button
                type="button"
                onClick={() => countDialog.current?.close()}
                aria-label="Close support count dialog"
                className="rounded-lg px-2 py-1 text-xl text-[#8a6f7a] hover:bg-[#fff1f5]"
              >
                ×
              </button>
            </div>
            <p className="mt-3 text-sm text-[#8a6f7a]">
              Current total:{" "}
              {currentUnitCount}
            </p>
            <p className="mt-1 text-sm text-[#8a6f7a]">
              Manually added: {availableToSubtract} available to subtract
            </p>
            <form onSubmit={saveSupportCount} className="mt-6 grid gap-4">
              <div className="grid grid-cols-2 gap-2" aria-label="Adjustment type">
                <button type="button" aria-pressed={adjustmentMode === "add"} onClick={() => { setAdjustmentMode("add"); setCountToAdd("1"); setCountError(""); }} className={`min-h-11 rounded-xl border font-semibold ${adjustmentMode === "add" ? "border-[#d84368] bg-[#fff1f5] text-[#b93054]" : "border-[#e8d4dd]"}`}>Add</button>
                <button type="button" aria-pressed={adjustmentMode === "subtract"} disabled={availableToSubtract === 0} onClick={() => { setAdjustmentMode("subtract"); setCountToAdd("1"); setCountError(""); }} className={`min-h-11 rounded-xl border font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${adjustmentMode === "subtract" ? "border-[#d84368] bg-[#fff1f5] text-[#b93054]" : "border-[#e8d4dd]"}`}>Subtract</button>
              </div>
              <label htmlFor="support-count" className="text-sm font-semibold">
                Supporters to {adjustmentMode === "subtract" ? "subtract" : "add"}
              </label>
              <div className="grid grid-cols-[48px_1fr_48px] gap-2">
                <button
                  type="button"
                  onClick={() => adjustCount(-1)}
                  disabled={
                    savingCount || !countToAdd || Number(countToAdd) <= 1
                  }
                  aria-label="Decrease support count"
                  className="min-h-12 rounded-xl border border-[#e8d4dd] bg-[#fff7f9] text-2xl font-semibold hover:bg-[#fcebf0] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>
                <input
                  id="support-count"
                  name="count"
                  type="number"
                  min="1"
                  max={maxAdjustment}
                  step="1"
                  required
                  value={countToAdd}
                  onChange={(event) => {
                    setCountToAdd(event.target.value);
                    setCountError("");
                  }}
                  className="min-h-12 min-w-0 rounded-xl border border-[#e8d4dd] px-4 text-center outline-none focus:border-[#42aeba]"
                />
                <button
                  type="button"
                  onClick={() => adjustCount(1)}
                  disabled={savingCount || Number(countToAdd) >= maxAdjustment}
                  aria-label="Increase support count"
                  className="min-h-12 rounded-xl border border-[#e8d4dd] bg-[#fff7f9] text-2xl font-semibold hover:bg-[#fcebf0] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>
              </div>
              <output htmlFor="support-count" aria-live="polite" className="rounded-xl border border-[#f0d5df] bg-[#fff7fa] px-4 py-3 text-sm text-[#52263a]">
                {resultingCount === null ? (
                  <span>Enter a valid amount to see the new total.</span>
                ) : (
                  <span>
                    New total: <strong className="text-base text-[#b93054]">{resultingCount}</strong>
                    <span className="ml-2 text-[#8a6f7a]">({currentUnitCount} {adjustmentMode === "subtract" ? "−" : "+"} {adjustmentAmount} = {resultingCount})</span>
                  </span>
                )}
              </output>
              {countError && (
                <p role="alert" className="text-sm text-[#bf315b]">
                  {countError}
                </p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => countDialog.current?.close()}
                  className="min-h-11 rounded-xl border border-[#e8d4dd] px-4 font-semibold"
                >
                  Cancel
                </button>
                <button
                  disabled={savingCount}
                  className="min-h-11 rounded-xl bg-[#d84368] px-5 font-bold text-white disabled:opacity-50"
                >
                  {savingCount ? "Saving..." : adjustmentMode === "subtract" ? "Subtract count" : "Add count"}
                </button>
              </div>
            </form>
          </div>
        </dialog>

        <section data-aos="fade-up" className="mt-6 overflow-hidden rounded-3xl bg-white shadow-[0_7px_20px_rgba(98,48,72,0.08)]">
          <div className="border-b border-[#f3dde5] px-6 py-5">
            <h2 className="text-xl font-bold">Recent supporters</h2>
            <p className="mt-1 text-sm text-[#8a6f7a]">Latest 100 entries</p>
          </div>
          {supportersLoading ? (
            <div className="grid gap-4 px-6 py-6" aria-label="Loading supporters">
              {[0, 1, 2].map((item) => <div key={item} className="flex items-center justify-between gap-4"><div className="grid flex-1 gap-2"><Skeleton className="h-4 w-28" /><Skeleton className="h-3 w-40" /></div><Skeleton className="h-9 w-20" /></div>)}
            </div>
          ) : supporters.length ? (
            <ul className="divide-y divide-[#f3dde5]">
              {supporters.map((supporter) => (
                <li
                  key={supporter.id}
                  className="flex items-center justify-between gap-4 px-6 py-4"
                >
                  <div>
                    <strong className="text-sm">{supporter.unit}</strong>
                    <p className="mt-1 text-xs text-[#8a6f7a]">
                      {new Date(supporter.createdAt).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })}
                    </p>
                  </div>
                  <button
                    onClick={() => remove(supporter.id)}
                    disabled={removing}
                    aria-label={`Remove supporter from ${supporter.unit}`}
                    className="rounded-lg border border-[#e8d4dd] px-3 py-2 text-sm font-semibold text-[#b93054] hover:bg-[#fff1f5] disabled:opacity-50"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-6 py-6 text-sm text-[#8a6f7a]">
              No supporters recorded yet.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
