"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/infrastructure/supabase/client";

// Devolve o id do espaço do casal do usuário logado.
export function useHousehold() {
  const [householdId, setHouseholdId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      setUserId(auth.user?.id ?? null);
      const { data } = await supabase
        .from("household_members")
        .select("household_id")
        .limit(1)
        .maybeSingle();
      setHouseholdId(data?.household_id ?? null);
    })();
  }, []);

  return { householdId, userId };
}
