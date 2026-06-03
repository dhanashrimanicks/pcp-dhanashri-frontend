import React, { createContext, useContext, useReducer, useEffect } from "react";

// ─── Initial State ─────────────────────────────────────────────────────────────
const initialState = {
  user: null,
  token: null,
  students: [],
  companies: [],
  drives: [],
  applications: [],
  interviews: [],
  analytics: null,
  filters: {
    studentDept: "",
    studentStatus: "",
    driveStatus: "",
    appStatus: "",
    search: "",
  },
  loading: false,
  error: null,
};

// ─── Action Types ──────────────────────────────────────────────────────────────
export const ACTIONS = {
  SET_AUTH: "SET_AUTH",
  LOGOUT: "LOGOUT",
  SET_STUDENTS: "SET_STUDENTS",
  SET_COMPANIES: "SET_COMPANIES",
  ADD_COMPANY: "ADD_COMPANY",
  UPDATE_COMPANY: "UPDATE_COMPANY",
  DELETE_COMPANY: "DELETE_COMPANY",
  SET_DRIVES: "SET_DRIVES",
  ADD_DRIVE: "ADD_DRIVE",
  UPDATE_DRIVE: "UPDATE_DRIVE",
  DELETE_DRIVE: "DELETE_DRIVE",
  SET_APPLICATIONS: "SET_APPLICATIONS",
  ADD_APPLICATION: "ADD_APPLICATION",
  UPDATE_APPLICATION: "UPDATE_APPLICATION",
  DELETE_APPLICATION: "DELETE_APPLICATION",
  SET_INTERVIEWS: "SET_INTERVIEWS",
  ADD_INTERVIEW: "ADD_INTERVIEW",
  UPDATE_INTERVIEW: "UPDATE_INTERVIEW",
  SET_ANALYTICS: "SET_ANALYTICS",
  SET_FILTERS: "SET_FILTERS",
  SET_LOADING: "SET_LOADING",
  SET_ERROR: "SET_ERROR",
};

// ─── Reducer ───────────────────────────────────────────────────────────────────
export const appReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.SET_AUTH:
      return { ...state, user: action.payload.user, token: action.payload.token };
    case ACTIONS.LOGOUT:
      return { ...initialState };
    case ACTIONS.SET_STUDENTS:
      return { ...state, students: action.payload };
    case ACTIONS.SET_COMPANIES:
      return { ...state, companies: action.payload };
    case ACTIONS.ADD_COMPANY:
      return { ...state, companies: [...state.companies, action.payload] };
    case ACTIONS.UPDATE_COMPANY:
      return {
        ...state,
        companies: state.companies.map((c) =>
          c._id === action.payload._id ? action.payload : c
        ),
      };
    case ACTIONS.DELETE_COMPANY:
      return { ...state, companies: state.companies.filter((c) => c._id !== action.payload) };
    case ACTIONS.SET_DRIVES:
      return { ...state, drives: action.payload };
    case ACTIONS.ADD_DRIVE:
      return { ...state, drives: [...state.drives, action.payload] };
    case ACTIONS.UPDATE_DRIVE:
      return {
        ...state,
        drives: state.drives.map((d) => (d._id === action.payload._id ? action.payload : d)),
      };
    case ACTIONS.DELETE_DRIVE:
      return { ...state, drives: state.drives.filter((d) => d._id !== action.payload) };
    case ACTIONS.SET_APPLICATIONS:
      return { ...state, applications: action.payload };
    case ACTIONS.ADD_APPLICATION:
      return { ...state, applications: [...state.applications, action.payload] };
    case ACTIONS.UPDATE_APPLICATION:
      return {
        ...state,
        applications: state.applications.map((a) =>
          a._id === action.payload._id ? action.payload : a
        ),
      };
    case ACTIONS.DELETE_APPLICATION:
      return {
        ...state,
        applications: state.applications.filter((a) => a._id !== action.payload),
      };
    case ACTIONS.SET_INTERVIEWS:
      return { ...state, interviews: action.payload };
    case ACTIONS.ADD_INTERVIEW:
      return { ...state, interviews: [...state.interviews, action.payload] };
    case ACTIONS.UPDATE_INTERVIEW:
      return {
        ...state,
        interviews: state.interviews.map((i) =>
          i._id === action.payload._id ? action.payload : i
        ),
      };
    case ACTIONS.SET_ANALYTICS:
      return { ...state, analytics: action.payload };
    case ACTIONS.SET_FILTERS:
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload };
    case ACTIONS.SET_ERROR:
      return { ...state, error: action.payload };
    default:
      return state;
  }
};

// ─── Context ───────────────────────────────────────────────────────────────────
export const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Rehydrate auth from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    if (token && user) {
      dispatch({
        type: ACTIONS.SET_AUTH,
        payload: { token, user: JSON.parse(user) },
      });
    }
  }, []);

  // Expose global window.appState for Playwright evaluator
  useEffect(() => {
    window.appState = {
      students: state.students,
      companies: state.companies,
      drives: state.drives,
      applications: state.applications,
      interviews: state.interviews,
      analytics: state.analytics,
      filters: state.filters,
      user: state.user,
    };
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used inside AppProvider");
  return ctx;
};
