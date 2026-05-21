import {createSlice} from '@reduxjs/toolkit';
import {OrderBookingService} from '../service/OrderBookingService';

const initialState = {
  terms: [],
};

export const OrderBookingSlice = createSlice({
  name: 'OrderBooking',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addMatcher(
      OrderBookingService.endpoints.OrderBooking.matchFulfilled,
      (state, {payload}) => {
        console.log('payload', payload);
        if (payload.Code === 200) {
          console.log(
            'APISUCCESS-------OrderBookingSlice---------------->',
            payload.Message,
          );
          state.terms = payload.Message;
        }
      },
    );
  },
});

export const {} = OrderBookingSlice.actions;

export default OrderBookingSlice.reducer;
