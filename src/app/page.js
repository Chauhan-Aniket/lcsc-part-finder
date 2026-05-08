"use client";

import { useState } from 'react';

export default function Home() {
    const [search, setSearch] = useState("");
    const [part, setPart] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!search.trim()) return;

        setLoading(true);
        setError("");
        setPart(null);

        try {
            const res = await fetch(`/api/part/${encodeURIComponent(search.trim())}`);
            const data = await res.json();

            if (data.success) {
                setPart(data.data);
            } else {
                setError(data.error || "Failed to find part.");
            }
        } catch (err) {
            setError("An error occurred while fetching the part.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-gradient-to-br from-slate-900 to-indigo-950 text-white flex flex-col items-center justify-center p-6 font-sans">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none"></div>

            <div className="relative z-10 w-full max-w-2xl flex flex-col items-center">
                <h1 className="text-5xl font-extrabold tracking-tight mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 drop-shadow-sm">
                    LCSC Part Finder
                </h1>
                <p className="text-slate-400 mb-10 text-lg">Lightning fast component lookup.</p>

                <form onSubmit={handleSearch} className="w-full relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-2xl blur opacity-25 group-hover:opacity-60 transition duration-1000 group-hover:duration-200"></div>
                    <div className="relative flex bg-slate-800 ring-1 ring-white/10 rounded-2xl shadow-2xl p-2 items-center">
                        <svg className="w-6 h-6 text-slate-400 ml-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Enter LCSC Part Number (e.g. C7433648)"
                            className="w-full bg-transparent border-none outline-none px-4 py-3 text-lg text-white placeholder-slate-500"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-lg disabled:opacity-50 flex items-center gap-2"
                        >
                            {loading ? (
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : "Search"}
                        </button>
                    </div>
                </form>

                {error && (
                    <div className="mt-8 px-6 py-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl w-full text-center animate-in fade-in slide-in-from-bottom-4">
                        {error}
                    </div>
                )}

                {part && (
                    <div className="mt-12 w-full bg-slate-800/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-500">
                        <div className="flex justify-between items-start mb-6 border-b border-white/10 pb-6">
                            <div>
                                <h2 className="text-3xl font-bold text-white mb-1">{part["MFR.Part"]}</h2>
                                <p className="text-blue-400 font-medium text-lg">{part["LCSC Part"]}</p>
                            </div>
                            <div className="text-right">
                                <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold text-sm border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                                    Stock: {part["Stock"]}
                                </span>
                            </div>
                        </div>

                        <p className="text-slate-300 text-lg leading-relaxed mb-8">
                            {part["Description"]}
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-slate-900/50 rounded-2xl p-5 border border-white/5 hover:border-white/10 transition-colors">
                                <p className="text-slate-500 text-sm mb-1 uppercase tracking-wider font-semibold">Category</p>
                                <p className="text-white font-medium">{part["First Category"]} / {part["Second Category"]}</p>
                            </div>
                            <div className="bg-slate-900/50 rounded-2xl p-5 border border-white/5 hover:border-white/10 transition-colors">
                                <p className="text-slate-500 text-sm mb-1 uppercase tracking-wider font-semibold">Manufacturer</p>
                                <p className="text-white font-medium">{part["Manufacturer"]}</p>
                            </div>
                            <div className="bg-slate-900/50 rounded-2xl p-5 border border-white/5 hover:border-white/10 transition-colors">
                                <p className="text-slate-500 text-sm mb-1 uppercase tracking-wider font-semibold">Package</p>
                                <p className="text-white font-medium">{part["Package"]}</p>
                            </div>
                            <div className="bg-slate-900/50 rounded-2xl p-5 border border-white/5 hover:border-white/10 transition-colors">
                                <p className="text-slate-500 text-sm mb-1 uppercase tracking-wider font-semibold">Price (100 Qty)</p>
                                <p className="text-white font-medium text-xl text-emerald-400">${part["Price"]}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}
