import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { initialStore, storeSchema, validEmbed, type Store } from "./data";
const Context = createContext<{
  data: Store;
  update: (fn: (old: Store) => Store) => void;
  admin: boolean;
  setAdmin: (v: boolean) => void;
  notice: string;
  setNotice: (v: string) => void;
  ready: boolean;
} | null>(null);
export function QhseProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Store>(initialStore);
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    try {
      const raw = localStorage.getItem("smart-qhse-enpa-v1");
      if (raw) {
        const parsed = storeSchema.parse(JSON.parse(raw));
        if (!validEmbed(parsed.embed)) throw new Error();
        setData(parsed);
      }
    } catch {
      setNotice(
        "Les données sauvegardées sont illisibles. La version de démonstration est affichée.",
      );
    }
    setReady(true);
  }, []);
  function update(fn: (old: Store) => Store) {
    setData((old) => {
      const next = fn(old);
      try {
        localStorage.setItem("smart-qhse-enpa-v1", JSON.stringify(next));
      } catch {
        setNotice(
          "Sauvegarde impossible : espace du navigateur insuffisant. Exportez vos données avant de fermer cette page.",
        );
      }
      return next;
    });
  }
  return (
    <Context.Provider value={{ data, update, admin, setAdmin, notice, setNotice, ready }}>
      {children}
    </Context.Provider>
  );
}
export function useQhse() {
  const value = useContext(Context);
  if (!value) throw new Error("QHSE context missing");
  return value;
}
