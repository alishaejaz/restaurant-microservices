import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { errorMessage } from "./format";

// const { data, error, reload } = useFetch("/menu");
export function useFetch(path) {
  const [state, setState] = useState({ data: null, error: null });

  const reload = useCallback(async () => {
    try {
      const { data } = await api.get(path);
      setState({ data, error: null });
    } catch (error) {
      setState((old) => ({ ...old, error: errorMessage(error) }));
    }
  }, [path]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...state, reload };
}
