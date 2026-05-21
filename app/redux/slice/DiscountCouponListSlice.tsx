import {createSlice} from '@reduxjs/toolkit';
import {DiscountCouponListService} from '../service/DiscountCouponList';

const initialState = {
  terms: [],
};

export const DiscountCouponListSlice = createSlice({
  name: 'DiscountCouponList',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addMatcher(
      DiscountCouponListService.endpoints.DiscountCouponList.matchFulfilled,
      (state, {payload}) => {
        console.log('payload', payload);
        if (payload.Code === 200) {
          console.log(
            'APISUCCESS-------DiscountCouponList---------------->',
            payload.Message,
          );
          state.terms = payload.Message;
        }
      },
    );
  },
});

export const {} = DiscountCouponListSlice.actions;

export default DiscountCouponListSlice.reducer;
