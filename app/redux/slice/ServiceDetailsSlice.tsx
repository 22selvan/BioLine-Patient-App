import {createSlice} from '@reduxjs/toolkit';
import { ServiceDetailsService } from '../service/ServiceDetailsService';

const initialState = {
  terms: [],
};

export const ServiceDetailsSlice = createSlice({
  name: 'ServiceDetails',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addMatcher(
      ServiceDetailsService.endpoints.ServiceDetails.matchFulfilled,
      (state, {payload}) => {
        console.log('payload', payload,ServiceDetailsService);
        if (payload.Code === 200) {
          console.log(
            'APISUCCESS-------ServiceDetails---------------->',
            payload.Message,
          );
          state.terms = payload.Message;
        }
      },
    );
  },
});

export const {} = ServiceDetailsSlice.actions;

export default ServiceDetailsSlice.reducer;


