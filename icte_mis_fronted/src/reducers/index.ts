import { combineReducers } from "redux";
import { Auth, System, TrainingStore } from "../actions";
import { authReducer } from "./auth.reducer";
import { systemReducer } from "./system.reducer";
import { trainingReducer } from "./training.reducer";

// define the entire state into the entire side
export interface StoreState {
  auth: Auth;
  system: System;
  training: TrainingStore;
}

export const reducers = combineReducers<StoreState>({
  auth: authReducer,
  system: systemReducer,
  training: trainingReducer,
});
