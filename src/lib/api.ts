import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { PublicUnit, Stats, Supporter, Unit } from "./campaign-api";

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: "/api/", credentials: "same-origin" }),
  tagTypes: ["Stats", "Supporters", "Units"],
  endpoints: (builder) => ({
    getStats: builder.query<Stats, void>({
      query: () => "campaign/stats",
      providesTags: ["Stats"],
    }),
    getPublicUnits: builder.query<PublicUnit[], void>({
      query: () => "campaign/units",
      transformResponse: (response: { units: PublicUnit[] }) => response.units,
      providesTags: ["Units"],
    }),
    getSupporters: builder.query<Supporter[], void>({
      query: () => "admin/supporters",
      transformResponse: (response: { supporters: Supporter[] }) => response.supporters,
      providesTags: ["Supporters"],
    }),
    getUnits: builder.query<Unit[], void>({
      query: () => "admin/units",
      transformResponse: (response: { units: Unit[] }) => response.units,
      providesTags: ["Units"],
    }),
    addUnit: builder.mutation<Unit, { name: string; iswingcommittee: boolean; quota: number | null }>({
      query: (body) => ({ url: "admin/units", method: "POST", body }),
      invalidatesTags: ["Units"],
    }),
    editUnit: builder.mutation<Unit, { currentName: string; name: string; iswingcommittee: boolean; quota: number | null }>({
      query: ({ currentName, name, iswingcommittee, quota }) => ({
        url: `admin/units/${encodeURIComponent(currentName)}`,
        method: "PATCH",
        body: { name, iswingcommittee, quota },
      }),
      invalidatesTags: ["Stats", "Supporters", "Units"],
    }),
    adjustSupportCount: builder.mutation<Unit, { name: string; count: number }>({
      query: (body) => ({ url: "admin/units/support-count", method: "POST", body }),
      invalidatesTags: ["Stats", "Units"],
    }),
    addSupporter: builder.mutation<void, string>({
      query: (unit) => ({ url: "admin/supporters", method: "POST", body: { unit } }),
      invalidatesTags: ["Stats", "Supporters", "Units"],
    }),
    removeSupporter: builder.mutation<void, string>({
      query: (id) => ({ url: `admin/supporters/${id}`, method: "DELETE" }),
      invalidatesTags: ["Stats", "Supporters", "Units"],
    }),
    login: builder.mutation<void, string>({
      query: (password) => ({ url: "admin/login", method: "POST", body: { password } }),
    }),
    logout: builder.mutation<void, void>({
      query: () => ({ url: "admin/logout", method: "POST" }),
    }),
  }),
});

export const {
  useGetStatsQuery,
  useGetPublicUnitsQuery,
  useGetSupportersQuery,
  useGetUnitsQuery,
  useAddUnitMutation,
  useEditUnitMutation,
  useAdjustSupportCountMutation,
  useAddSupporterMutation,
  useRemoveSupporterMutation,
  useLoginMutation,
  useLogoutMutation,
} = api;
