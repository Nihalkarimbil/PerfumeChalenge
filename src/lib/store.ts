import { configureStore } from "@reduxjs/toolkit";
import { api } from "./api";

export function makeStore() {
  return configureStore({
    reducer: { [api.reducerPath]: api.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
    devTools: false,
  });
}

export type AppStore = ReturnType<typeof makeStore>;
