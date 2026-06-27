import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, MapPin, BedDouble, Building2, X, ChevronDown,
  Check, Wifi, Bath, Snowflake, ShieldCheck, Users, Crosshair,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { parseFacilities } from '@/types';
import type { Property, Room, ApiResponse } from '@/types';

const easeOut = [0.22, 1, 0.36, 1] as const;
const stagger = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.5, ease: easeOut },
};

const cities = [
  'Surabaya', 'Jakarta', 'Bandung', 'Yogyakarta', 'Malang', 'Semarang',
];

const propertyTypes = [
  { value: '', label: 'Semua Tipe' },
  { value: 'putri', label: 'Kos Putri' },
  { value: 'putra', label: 'Kos Putra' },
  { value: 'campur', label: 'Kos Campur' },
];

const roomStatusConfig: Record<string, { label: string; color: string; dot: string }> = {
  AVAILABLE: { label: 'Tersedia', color: 'text-emerald-600 bg-emerald-50 border-emerald-200', dot: 'bg-emerald-500' },
  OCCUPIED: { label: 'Terisi', color: 'text-slate-500 bg-slate-50 border-slate-200', dot: 'bg-slate-400' },
  BOOKED: { label: 'Dipesan', color: 'text-amber-600 bg-amber-50 border-amber-200', dot: 'bg-amber-500' },
  MAINTENANCE: { label: 'Perbaikan', color: 'text-red-600 bg-red-50 border-red-200', dot: 'bg-red-500' },
};

const facilityIcons: Record<string, any> = {
  wifi: Wifi, 'kamar mandi dalam': Bath, ac: Snowflake,
  'air panas': ShieldCheck, dapur: Building2,
};

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const SURABAYA_COORDS = { lat: -7.2575, lng: 112.7521 };

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [type, setType] = useState(searchParams.get('type') || '');
  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState<any[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<any | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'default' | 'distance'>('default');

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocError('Geolokasi tidak didukung browser Anda');
      return;
    }
    setLocating(true);
    setLocError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setSortBy('distance');
        setLocating(false);
      },
      (err) => {
        setLocError('Aktifkan GPS untuk fitur lokasi terdekat');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }, []);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { limit: '50' };
      if (search) params.search = search;
      if (city) params.city = city;
      const res = await api.get<ApiResponse<any[]>>('/properties', { params });
      setProperties((res.data.data || []).map((p) => parseFacilities(p)));
    } catch {
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [search, city]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  useEffect(() => {
    const params: Record<string, string> = {};
    if (search) params.q = search;
    if (city) params.city = city;
    if (type) params.type = type;
    setSearchParams(params, { replace: true });
  }, [search, city, type]);

  const fetchRooms = async (propertyId: string) => {
    setRoomsLoading(true);
    try {
      const res = await api.get<ApiResponse<Room[]>>('/rooms/public', { params: { propertyId } });
      setRooms((res.data.data || []).map((r) => parseFacilities(r)));
    } catch {
      setRooms([]);
    } finally {
      setRoomsLoading(false);
    }
  };

  const handleSelectProperty = async (property: any) => {
    if (selectedProperty?.id === property.id) {
      setSelectedProperty(null);
      setRooms([]);
      return;
    }
    setSelectedProperty(property);
    setExpanded(true);
    await fetchRooms(property.id);
  };

  const clearFilters = () => {
    setSearch('');
    setCity('');
    setType('');
  };

  const hasFilters = search || city || type;

  const bestPrice = (p: any) => {
    if (p.rooms && p.rooms.length > 0) {
      const available = p.rooms.filter((r: any) => r.status === 'AVAILABLE');
      if (available.length > 0) return Math.min(...available.map((r: any) => r.price));
    }
    return null;
  };

  const refCoords = userCoords || SURABAYA_COORDS;

  const sortedProperties = useMemo(() => {
    const list = [...properties];
    if (sortBy === 'distance') {
      list.sort((a, b) => {
        const dA = a.latitude && a.longitude
          ? haversineKm(refCoords.lat, refCoords.lng, Number(a.latitude), Number(a.longitude))
          : Infinity;
        const dB = b.latitude && b.longitude
          ? haversineKm(refCoords.lat, refCoords.lng, Number(b.latitude), Number(b.longitude))
          : Infinity;
        return dA - dB;
      });
    }
    return list;
  }, [properties, sortBy, refCoords]);

  const distanceLabel = (p: any): string | null => {
    if (!p.latitude || !p.longitude) return null;
    const d = haversineKm(refCoords.lat, refCoords.lng, Number(p.latitude), Number(p.longitude));
    if (d < 1) return `${Math.round(d * 1000)} m`;
    return `${d.toFixed(1)} km`;
  };

  return (
    <div>
      {/* ── Hero Search ── */}
      <section className="relative pt-24 pb-12 md:pt-28 md:pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-50/60 via-white to-white dark:from-emerald-950/20 dark:via-background dark:to-background" />
        <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] dark:opacity-[0.06]"
          style={{
            backgroundImage: `radial-gradient(circle at 25px 25px, currentColor 1px, transparent 0)`,
            backgroundSize: '50px 50px',
          }}
        />
        <div className="container relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: easeOut }}
            className="max-w-2xl"
          >
            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-3 tracking-widest uppercase">
              Cari Kos
            </p>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif leading-[1.1] tracking-tight text-balance">
              Temukan kos{' '}
              <span className="text-emerald-600 dark:text-emerald-400 italic">impian</span>{' '}
              Anda.
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15, ease: easeOut }}
            className="mt-8 bg-card border rounded-2xl p-4 md:p-6 shadow-sm"
          >
            <div className="grid sm:grid-cols-[1fr_auto_auto_auto] gap-3">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Cari nama properti atau kota..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
                />
              </div>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-11 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
              >
                <option value="">Semua Kota</option>
                {cities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="h-11 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
              >
                {propertyTypes.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
              <button
                onClick={requestLocation}
                disabled={locating}
                className={`h-11 px-4 rounded-xl border text-sm font-medium transition-all flex items-center gap-2 ${
                  userCoords
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-800 dark:text-emerald-400'
                    : 'bg-background hover:bg-accent border-input'
                }`}
                title="Cari lokasi terdekat"
              >
                <Crosshair className={`h-4 w-4 ${locating ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{userCoords ? 'Terdekat' : 'Lokasi Saya'}</span>
              </button>
            </div>
            {locError && (
              <p className="text-xs text-amber-600 mt-2">{locError}</p>
            )}
            {hasFilters && (
              <div className="flex items-center gap-2 mt-3 text-sm text-muted-foreground">
                <span>Filter aktif:</span>
                {search && <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium">{search}</span>}
                {city && <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium">{city}</span>}
                {type && <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium">{propertyTypes.find(t => t.value === type)?.label}</span>}
                <button onClick={clearFilters} className="text-xs text-muted-foreground hover:text-foreground ml-2 underline underline-offset-2">Hapus semua</button>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* ── Results ── */}
      <section className="pb-20 md:pb-28">
        <div className="container">
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-2xl border bg-card overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-muted" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 bg-muted rounded w-3/4" />
                    <div className="h-4 bg-muted rounded w-1/2" />
                    <div className="flex gap-3">
                      <div className="h-4 bg-muted rounded w-16" />
                      <div className="h-4 bg-muted rounded w-16" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : properties.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Building2 className="h-16 w-16 text-muted-foreground/30 mb-4" />
              <h3 className="text-xl font-serif mb-2">Tidak ditemukan</h3>
              <p className="text-sm text-muted-foreground mb-6">
                {hasFilters ? 'Coba ubah filter pencarian Anda.' : 'Belum ada properti terdaftar.'}
              </p>
              {hasFilters && (
                <button onClick={clearFilters} className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-all">
                  <X className="h-4 w-4" /> Hapus Filter
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-6">
                <p className="text-sm text-muted-foreground">
                  Menampilkan <span className="font-medium text-foreground">{properties.length}</span> properti
                  {userCoords && <span className="text-xs ml-2">— diurutkan berdasarkan jarak</span>}
                </p>
                {userCoords && (
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'default' | 'distance')}
                    className="h-9 rounded-xl border border-input bg-background px-3 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  >
                    <option value="default">Urutan Default</option>
                    <option value="distance">Terdekat</option>
                  </select>
                )}
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sortedProperties.map((property, idx) => {
                  const totalRooms = property._count?.rooms || 0;
                  const availableRooms = property._count?.availableRooms ?? totalRooms;
                  const primaryImage = property.images?.[0]?.url;
                  const price = bestPrice(property);
                  const isSelected = selectedProperty?.id === property.id;

                  return (
                    <motion.div
                      key={property.id}
                      {...stagger}
                      transition={{ duration: 0.4, delay: idx * 0.04, ease: easeOut }}
                      className={`rounded-2xl border bg-card overflow-hidden group cursor-pointer transition-all hover:shadow-md ${
                        isSelected ? 'ring-2 ring-emerald-500 shadow-md' : ''
                      }`}
                      onClick={() => handleSelectProperty(property)}
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-muted relative">
                        {primaryImage ? (
                          <img
                            src={primaryImage}
                            alt={property.name}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Building2 className="h-12 w-12 text-muted-foreground/20" />
                          </div>
                        )}
                        <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 dark:bg-background/90 text-xs font-medium shadow-sm backdrop-blur-sm">
                            <MapPin className="h-3 w-3 text-emerald-500" />
                            {property.city}
                          </span>
                          {distanceLabel(property) && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 dark:bg-background/90 text-xs font-medium shadow-sm backdrop-blur-sm">
                              <Crosshair className="h-3 w-3 text-amber-500" />
                              {distanceLabel(property)}
                            </span>
                          )}
                        </div>
                        {availableRooms > 0 && (
                          <div className="absolute bottom-3 left-3">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/90 text-white text-xs font-medium shadow-sm backdrop-blur-sm">
                              <Check className="h-3 w-3" />
                              {availableRooms} tersedia
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="p-5">
                        <h3 className="text-lg font-serif font-medium mb-1 group-hover:text-emerald-600 transition-colors">
                          {property.name}
                        </h3>
                        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                          {property.address}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <BedDouble className="h-3.5 w-3.5" />
                            {totalRooms} kamar
                          </span>
                          {price && (
                            <span className="font-medium text-emerald-600 dark:text-emerald-400">
                              {formatCurrency(price)}/bln
                            </span>
                          )}
                        </div>
                        {property.facilities && property.facilities.length > 0 && (
                          <div className="flex gap-1.5 mt-3 flex-wrap">
                            {property.facilities.slice(0, 3).map((f: string) => (
                              <span key={f} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                                {f}
                              </span>
                            ))}
                            {property.facilities.length > 3 && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                                +{property.facilities.length - 3}
                              </span>
                            )}
                          </div>
                        )}
                        <div className="flex items-center justify-between mt-4 pt-3 border-t">
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isSelected ? 'rotate-180' : ''}`} />
                            {isSelected ? 'Tutup' : 'Lihat Kamar'}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {availableRooms > 0
                              ? `${Math.round((availableRooms / totalRooms) * 100)}% tersedia`
                              : 'Penuh'}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </>
          )}

          {/* ── Property Detail / Rooms ── */}
          <AnimatePresence>
            {expanded && selectedProperty && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4, ease: easeOut }}
                className="mt-8 overflow-hidden"
              >
                <div className="rounded-2xl border bg-card p-6 md:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-2xl font-serif mb-1">{selectedProperty.name}</h2>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {selectedProperty.address}, {selectedProperty.city}
                      </p>
                    </div>
                    <button
                      onClick={() => { setExpanded(false); setSelectedProperty(null); setRooms([]); }}
                      className="inline-flex items-center gap-1 h-9 px-4 rounded-xl border text-sm hover:bg-accent transition-all"
                    >
                      <X className="h-3.5 w-3.5" /> Tutup
                    </button>
                  </div>

                  {roomsLoading ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="rounded-xl border p-4 animate-pulse space-y-2">
                          <div className="h-4 bg-muted rounded w-16" />
                          <div className="h-8 bg-muted rounded w-24" />
                          <div className="h-4 bg-muted rounded w-20" />
                        </div>
                      ))}
                    </div>
                  ) : rooms.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12">
                      <BedDouble className="h-12 w-12 text-muted-foreground/30 mb-3" />
                      <p className="text-sm font-medium">Belum ada kamar tersedia</p>
                      <p className="text-xs text-muted-foreground mt-1">Tidak ada kamar di properti ini.</p>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {rooms.map((room) => {
                        const cfg = roomStatusConfig[room.status];
                        const activeResidents = (room as any)._count?.residents || 0;
                        return (
                          <div
                            key={room.id}
                            className={`rounded-xl border p-4 transition-all ${
                              room.status === 'AVAILABLE'
                                ? 'border-emerald-200 bg-emerald-50/40 dark:bg-emerald-950/10 dark:border-emerald-800'
                                : 'bg-card'
                            }`}
                          >
                            <div className="flex items-start justify-between mb-3">
                              <span className="text-sm font-medium">Kamar {room.roomNumber}</span>
                              <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${cfg?.color || ''}`}>
                                <span className={`h-1.5 w-1.5 rounded-full ${cfg?.dot || 'bg-gray-400'}`} />
                                {cfg?.label || room.status}
                              </span>
                            </div>
                            <p className="text-lg font-serif font-medium text-emerald-600 dark:text-emerald-400">
                              {formatCurrency(room.price)}<span className="text-xs text-muted-foreground font-sans">/bln</span>
                            </p>
                            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                              {room.size && <span>{room.size}m²</span>}
                              {room.floor && <span>Lt.{room.floor}</span>}
                              {room.deposit > 0 && <span>DP {formatCurrency(room.deposit)}</span>}
                            </div>
                            {room.facilities && room.facilities.length > 0 && (
                              <div className="flex gap-1.5 mt-2 flex-wrap">
                                {room.facilities.slice(0, 4).map((f: string) => {
                                  const key = f.toLowerCase();
                                  const Icon = facilityIcons[key] || null;
                                  return (
                                    <span key={f} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground inline-flex items-center gap-1">
                                      {Icon && <Icon className="h-2.5 w-2.5" />}
                                      {f}
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                            <div className="mt-4 pt-3 border-t flex items-center justify-between">
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                {activeResidents > 0 ? `${activeResidents} penghuni` : 'Kosong'}
                              </span>
                              <Link
                                to={`/register`}
                                className="text-xs font-medium text-emerald-600 hover:text-emerald-700 underline underline-offset-2"
                              >
                                Booking
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
