import { useState, useEffect } from "react";

const BASE_URL = "https://www.emsifa.com/api-wilayah-indonesia/api";

interface Region {
  id: string;
  name: string;
}

export function useProvinces() {
  const [data, setData] = useState<Region[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE_URL}/provinces.json`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return { provinces: data, loading };
}

export function useRegencies(provinceId: string) {
  const [data, setData] = useState<Region[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!provinceId) { setData([]); return; }
    setLoading(true);
    fetch(`${BASE_URL}/regencies/${provinceId}.json`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [provinceId]);

  return { regencies: data, loading };
}

export function useDistricts(regencyId: string) {
  const [data, setData] = useState<Region[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!regencyId) { setData([]); return; }
    setLoading(true);
    fetch(`${BASE_URL}/districts/${regencyId}.json`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [regencyId]);

  return { districts: data, loading };
}

export function useVillages(districtId: string) {
  const [data, setData] = useState<Region[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!districtId) { setData([]); return; }
    setLoading(true);
    fetch(`${BASE_URL}/villages/${districtId}.json`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [districtId]);

  return { villages: data, loading };
}
