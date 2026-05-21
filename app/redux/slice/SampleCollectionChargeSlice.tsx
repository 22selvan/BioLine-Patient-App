import {createSlice} from '@reduxjs/toolkit';
import {SampleCollectionChargeService} from '../service/SampleCollectionCharge';

const initialState = {
  terms: [],
};

export const SampleCollectionChargeSlice = createSlice({
  name: 'SampleCollectionCharge',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addMatcher(
      SampleCollectionChargeService.endpoints.SampleCollectionCharge
        .matchFulfilled,
      (state, {payload}) => {
        console.log('payload', payload);
        if (payload.Code === 200) {
          console.log(
            'APISUCCESS-------SampleCollectionCharge---------------->',
            payload.Message,
          );
          state.terms = payload.Message;
        }
      },
    );
  },
});

export const {} = SampleCollectionChargeSlice.actions;

export default SampleCollectionChargeSlice.reducer;
