import {createSlice} from '@reduxjs/toolkit';
import {BookingSlotListService} from '../service/BookingSlotListService';

const initialState = {
  terms: [],
};

export const BookingSlotListSlice = createSlice({
  name: 'BookingSlotList',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addMatcher(
      BookingSlotListService.endpoints.BookingSlotList.matchFulfilled,
      (state, {payload}) => {
        console.log('payload', payload);
        if (payload.Code === 200) {
          console.log(
            'APISUCCESS-------BookingSlotList---------------->',
            payload.Message,
          );
          state.terms = payload.Message;
        }
      },
    );
  },
});

export const {} = BookingSlotListSlice.actions;

export default BookingSlotListSlice.reducer;
