import {createSlice} from '@reduxjs/toolkit';
import { OrganListService } from '../service/OrganListService';

const initialState = {
  terms: [],
};

export const OrganListSlice = createSlice({
  name: 'OrganList',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addMatcher(
      OrganListService.endpoints.Organ.matchFulfilled,
      (state, {payload}) => {
        console.log('payload', payload);
        if (payload.Code === 200) {
          console.log(
            'APISUCCESS-------OrganList---------------->',
            payload.Message,
          );
          state.terms = payload.Message;
        }
      },
    );
  },
});

export const {} = OrganListSlice.actions;

export default OrganListSlice.reducer;


