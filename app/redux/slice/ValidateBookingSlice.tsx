import {createSlice} from '@reduxjs/toolkit';
import {ValidateBookingService} from '../service/ValidateBookingService';

const initialState = {
  terms: [],
};

export const ValidateBookingSlice = createSlice({
  name: 'ValidateBooking',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addMatcher(
      ValidateBookingService.endpoints.ValidateBooking.matchFulfilled,
      (state, {payload}) => {
        console.log('payload', payload);
        if (payload.Code === 200) {
          console.log(
            'APISUCCESS-------ValidateBooking---------------->',
            payload.Message,
          );
          state.terms = payload.Message;
        }
      },
    );
  },
});

export const {} = ValidateBookingSlice.actions;

export default ValidateBookingSlice.reducer;
